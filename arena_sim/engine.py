"""
Simulation engine: turn loop, resolution logic, state management.
"""

import random
from typing import Dict, List, Tuple, Optional
from copy import deepcopy

from combat import (
    resolve_attack, calculate_wound_effects, get_distance_between,
    check_range_validity, move_between_positions, DISTANCE_ENGAGED
)
from agent import build_perception, query_agent, mock_query_agent


def initialize_state(agents: List[Dict], arena: Dict) -> Dict:
    """
    Initialize the simulation state.

    Args:
        agents: List of agent configuration dicts
        arena: Arena configuration dict

    Returns:
        Initial state dict
    """
    state = {
        "round": 0,
        "agents": agents,
        "arena": arena,
        "positions": {},
        "health": {},
        "wounds": {},
        "ammo": {},
        "equipped": {},
        "last_actions": {},
        "history": [],
        "active_agents": set()
    }

    # Set starting positions
    start_positions = arena.get("start_positions", {})
    for i, agent in enumerate(agents):
        agent_name = agent["name"]

        # Use configured position or default
        if agent_name in start_positions:
            state["positions"][agent_name] = start_positions[agent_name]
        else:
            # Default positions
            default_positions = ["center", "north", "south", "east", "west"]
            state["positions"][agent_name] = default_positions[i % len(default_positions)]

        # Set initial health
        state["health"][agent_name] = agent["stats"]["health_current"]

        # Initialize wounds list
        state["wounds"][agent_name] = []

        # Initialize ammo for ranged weapons
        for weapon in agent["equipment"].get("weapons", []):
            if weapon.get("type") == "ranged" and "ammo" in weapon:
                if agent_name not in state["ammo"]:
                    state["ammo"][agent_name] = {}
                state["ammo"][agent_name][weapon["name"]] = weapon["ammo"]

        # Set equipped weapon (first weapon in list)
        weapons = agent["equipment"].get("weapons", [])
        if weapons:
            state["equipped"][agent_name] = weapons[0]["name"]
        else:
            state["equipped"][agent_name] = "unarmed"

        # Mark as active
        state["active_agents"].add(agent_name)

    return state


def collect_intentions(agents: List[Dict], state: Dict,
                       use_mock: bool = False, verbose: bool = False) -> Dict[str, Dict]:
    """
    Collect action intentions from all agents (blind - they don't see each other's choices).

    Args:
        agents: List of agent dicts
        state: Current state
        use_mock: If True, use mock agents instead of API
        verbose: If True, print detailed info

    Returns:
        Dict mapping agent_name -> intention dict
    """
    intentions = {}

    for agent in agents:
        agent_name = agent["name"]

        # Skip dead agents
        if state["health"].get(agent_name, 0) <= 0:
            continue

        # Build perception for this agent
        perception = build_perception(agent, state, agents)

        # Query agent for decision
        if use_mock:
            intention = mock_query_agent(agent, perception, state)
        else:
            intention = query_agent(agent, perception, state, verbose=verbose)

        intentions[agent_name] = intention

        if verbose:
            print(f"{agent_name} intends to: {intention['action']} - {intention['detail']}")
            print(f"  Internal thought: \"{intention['internal_thought']}\"")

    return intentions


def resolve_turn(intentions: Dict[str, Dict], state: Dict,
                 agents: List[Dict], verbose: bool = False) -> List[Dict]:
    """
    Resolve all actions for this turn.

    Args:
        intentions: Dict of agent intentions
        state: Current state
        agents: List of agent dicts
        verbose: If True, print detailed resolution info

    Returns:
        List of result events
    """
    results = []

    # Create agent lookup
    agent_lookup = {a["name"]: a for a in agents}

    # Separate actions by type for resolution order
    attacks = []
    movements = []
    other_actions = []

    for agent_name, intention in intentions.items():
        action_type = intention["action"].lower()

        if action_type == "attack":
            attacks.append((agent_name, intention))
        elif action_type == "move":
            movements.append((agent_name, intention))
        else:
            other_actions.append((agent_name, intention))

    # Resolve movements first
    for agent_name, intention in movements:
        result = resolve_movement(agent_name, intention, state, agent_lookup, verbose)
        if result:
            results.append(result)

    # Resolve attacks
    for agent_name, intention in attacks:
        result = resolve_attack_action(agent_name, intention, state, agent_lookup, verbose)
        if result:
            results.append(result)

    # Resolve other actions
    for agent_name, intention in other_actions:
        result = resolve_other_action(agent_name, intention, state, agent_lookup, verbose)
        if result:
            results.append(result)

    return results


def resolve_movement(agent_name: str, intention: Dict, state: Dict,
                     agent_lookup: Dict, verbose: bool = False) -> Optional[Dict]:
    """
    Resolve a movement action.

    Args:
        agent_name: Name of moving agent
        intention: Intention dict
        state: Current state
        agent_lookup: Dict mapping agent names to agent dicts
        verbose: If True, print details

    Returns:
        Result dict or None
    """
    agent = agent_lookup[agent_name]
    current_pos = state["positions"][agent_name]
    target = intention["target"]

    # Determine destination
    destination = target

    # Check if target is another agent (move toward them)
    if target in agent_lookup:
        # Move toward the target agent
        target_pos = state["positions"].get(target, current_pos)
        destination = target_pos

    # Calculate if movement succeeds
    speed = agent["stats"]["speed"]
    # Apply wound penalties to speed
    wounds = state["wounds"].get(agent_name, [])
    for wound in wounds:
        speed -= wound.get("speed_penalty", 0)
    speed = max(1, speed)

    final_pos, reached = move_between_positions(current_pos, destination, speed)

    # Update position
    old_pos = state["positions"][agent_name]
    state["positions"][agent_name] = final_pos

    # Update last action
    state["last_actions"][agent_name] = f"moved from {old_pos} to {final_pos}"

    result = {
        "type": "movement",
        "agent": agent_name,
        "from": old_pos,
        "to": final_pos,
        "detail": intention["detail"],
        "observers": list(state["active_agents"])  # Everyone can see movement
    }

    if verbose:
        print(f"  {agent_name} moves from {old_pos} to {final_pos}")

    return result


def resolve_attack_action(agent_name: str, intention: Dict, state: Dict,
                          agent_lookup: Dict, verbose: bool = False) -> Optional[Dict]:
    """
    Resolve an attack action.

    Args:
        agent_name: Name of attacking agent
        intention: Intention dict
        state: Current state
        agent_lookup: Dict mapping agent names to agent dicts
        verbose: If True, print details

    Returns:
        Result dict or None
    """
    agent = agent_lookup[agent_name]
    target_name = intention["target"]

    # Validate target exists and is alive
    if target_name not in agent_lookup:
        return {
            "type": "attack_failed",
            "agent": agent_name,
            "reason": "invalid target",
            "detail": intention["detail"],
            "observers": [agent_name]
        }

    target_agent = agent_lookup[target_name]

    if state["health"].get(target_name, 0) <= 0:
        return {
            "type": "attack_failed",
            "agent": agent_name,
            "reason": "target already dead",
            "detail": intention["detail"],
            "observers": [agent_name]
        }

    # Get equipped weapon
    equipped_weapon_name = state["equipped"].get(agent_name, "unarmed")
    weapon = None

    for w in agent["equipment"].get("weapons", []):
        if w["name"] == equipped_weapon_name:
            weapon = w
            break

    if not weapon:
        # Unarmed attack
        weapon = {
            "name": "unarmed",
            "type": "melee",
            "damage": "1d4",
            "range": "engaged"
        }

    # Check range
    distance = get_distance_between(
        state["positions"][agent_name],
        state["positions"][target_name]
    )

    if not check_range_validity(weapon, distance):
        return {
            "type": "attack_failed",
            "agent": agent_name,
            "target": target_name,
            "reason": f"out of range (distance: {distance}, weapon: {weapon['name']})",
            "detail": intention["detail"],
            "observers": list(state["active_agents"])
        }

    # Check ammo for ranged weapons
    if weapon.get("type") == "ranged" and "ammo" in weapon:
        current_ammo = state["ammo"].get(agent_name, {}).get(weapon["name"], 0)
        if current_ammo <= 0:
            return {
                "type": "attack_failed",
                "agent": agent_name,
                "target": target_name,
                "reason": "out of ammunition",
                "detail": intention["detail"],
                "observers": list(state["active_agents"])
            }

        # Consume ammo
        state["ammo"][agent_name][weapon["name"]] -= 1

    # Resolve attack
    attack_result = resolve_attack(agent, target_agent, weapon, distance, state)

    # Update last action
    state["last_actions"][agent_name] = f"attacked {target_name} with {weapon['name']}"

    result = {
        "type": "attack",
        "agent": agent_name,
        "target": target_name,
        "weapon": weapon["name"],
        "distance": distance,
        "detail": intention["detail"],
        "attack_result": attack_result,
        "observers": list(state["active_agents"])
    }

    if verbose:
        if attack_result["hit"]:
            print(f"  {agent_name} attacks {target_name} with {weapon['name']}: HIT! (roll {attack_result['roll']} vs {attack_result['skill_target']})")
            print(f"    Damage: {attack_result['damage']} to {attack_result['location']}")
        else:
            print(f"  {agent_name} attacks {target_name} with {weapon['name']}: MISS (roll {attack_result['roll']} vs {attack_result['skill_target']})")

    # Apply damage if hit
    if attack_result["hit"]:
        damage = attack_result["damage"]
        location = attack_result["location"]

        # Reduce health
        state["health"][target_name] -= damage

        # Add wound
        wound = calculate_wound_effects(location, damage)
        state["wounds"][target_name].append(wound)

        # Check if target died
        if state["health"][target_name] <= 0:
            state["active_agents"].discard(target_name)
            result["target_killed"] = True

            if verbose:
                print(f"    {target_name} is KILLED!")

    return result


def resolve_other_action(agent_name: str, intention: Dict, state: Dict,
                         agent_lookup: Dict, verbose: bool = False) -> Optional[Dict]:
    """
    Resolve other actions (defend, use_item, wait, etc.).

    Args:
        agent_name: Name of agent
        intention: Intention dict
        state: Current state
        agent_lookup: Dict mapping agent names to agent dicts
        verbose: If True, print details

    Returns:
        Result dict or None
    """
    action_type = intention["action"].lower()

    state["last_actions"][agent_name] = f"{action_type}: {intention['detail']}"

    result = {
        "type": action_type,
        "agent": agent_name,
        "detail": intention["detail"],
        "observers": list(state["active_agents"])
    }

    if verbose:
        print(f"  {agent_name} {action_type}: {intention['detail']}")

    return result


def apply_results(results: List[Dict], state: Dict) -> Dict:
    """
    Apply results to state (already done inline, but can add post-processing here).

    Args:
        results: List of result dicts
        state: Current state

    Returns:
        Updated state
    """
    # Results are already applied inline during resolution
    # This function is for any post-processing

    return state


def format_turn_log(round_num: int, intentions: Dict, results: List[Dict],
                    state: Dict) -> str:
    """
    Format a turn into readable log text.

    Args:
        round_num: Round number
        intentions: Dict of intentions
        results: List of results
        state: Current state

    Returns:
        Formatted log string
    """
    lines = []
    lines.append(f"\n{'='*80}")
    lines.append(f"ROUND {round_num}")
    lines.append(f"{'='*80}\n")

    # Show intentions
    lines.append("INTENTIONS (blind):")
    for agent_name, intention in intentions.items():
        lines.append(f"  {agent_name}: {intention}")

    lines.append("\nRESOLUTION:")

    # Show results
    for result in results:
        result_type = result["type"]

        if result_type == "movement":
            lines.append(f"  - {result['agent']} moves from {result['from']} to {result['to']}")
            lines.append(f"      Detail: {result['detail']}")

        elif result_type == "attack":
            attack_res = result["attack_result"]
            if attack_res["hit"]:
                lines.append(f"  - {result['agent']} attacks {result['target']} with {result['weapon']}: HIT!")
                lines.append(f"      Roll: {attack_res['roll']} vs skill {attack_res['skill_target']}")
                lines.append(f"      Damage: {attack_res['damage']} to {attack_res['location']}")
                if result.get("target_killed"):
                    lines.append(f"      >>> {result['target']} is KILLED! <<<")
            else:
                lines.append(f"  - {result['agent']} attacks {result['target']} with {result['weapon']}: MISS")
                lines.append(f"      Roll: {attack_res['roll']} vs skill {attack_res['skill_target']}")

        elif result_type == "attack_failed":
            lines.append(f"  - {result['agent']} attempted attack but FAILED: {result['reason']}")

        else:
            lines.append(f"  - {result['agent']} {result_type}: {result['detail']}")

    # Show state
    lines.append("\nSTATE AFTER ROUND:")
    for agent_name in state["positions"].keys():
        health = state["health"].get(agent_name, 0)
        if health <= 0:
            lines.append(f"  {agent_name}: DEAD")
        else:
            wounds = state["wounds"].get(agent_name, [])
            wound_summary = f"{len(wounds)} wounds" if wounds else "no wounds"

            ammo_str = ""
            if agent_name in state.get("ammo", {}):
                ammo_dict = state["ammo"][agent_name]
                ammo_parts = [f"{weapon}: {count}" for weapon, count in ammo_dict.items()]
                ammo_str = f", Ammo: {', '.join(ammo_parts)}"

            lines.append(f"  {agent_name}: {state['positions'][agent_name]}, "
                        f"Health {health}, {wound_summary}{ammo_str}")

    return "\n".join(lines)


def check_end_condition(state: Dict) -> Tuple[bool, Optional[str]]:
    """
    Check if simulation should end.

    Args:
        state: Current state

    Returns:
        Tuple of (should_end, reason)
    """
    alive_count = len(state["active_agents"])

    if alive_count == 0:
        return True, "All fighters dead"
    elif alive_count == 1:
        survivor = list(state["active_agents"])[0]
        return True, f"Only {survivor} remains"

    return False, None


def run_simulation(num_rounds: int, agents: List[Dict], arena: Dict,
                   use_mock: bool = False, verbose: bool = False,
                   seed: Optional[int] = None) -> Tuple[List[str], Dict]:
    """
    Run the full simulation.

    Args:
        num_rounds: Maximum number of rounds to run
        agents: List of agent configuration dicts
        arena: Arena configuration dict
        use_mock: If True, use mock agents instead of API
        verbose: If True, print detailed information
        seed: Optional random seed for reproducibility

    Returns:
        Tuple of (log_lines, final_state)
    """
    if seed is not None:
        random.seed(seed)

    state = initialize_state(agents, arena)
    log_lines = []

    # Add header
    agent_names = ", ".join([a["name"] for a in agents])
    log_lines.append("=" * 80)
    log_lines.append(f"ARENA SIMULATION")
    log_lines.append(f"Agents: {agent_names}")
    log_lines.append(f"Arena: {arena.get('name', 'Unknown')}")
    log_lines.append(f"Max Rounds: {num_rounds}")
    if seed is not None:
        log_lines.append(f"Random Seed: {seed}")
    log_lines.append("=" * 80)

    for round_num in range(1, num_rounds + 1):
        state["round"] = round_num

        if verbose:
            print(f"\n{'='*60}")
            print(f"ROUND {round_num}")
            print(f"{'='*60}")

        # Phase 1: Collect intentions
        intentions = collect_intentions(agents, state, use_mock, verbose)

        if not intentions:
            # No living agents left
            break

        # Phase 2: Resolve actions
        results = resolve_turn(intentions, state, agents, verbose)

        # Phase 3: Apply results (already done inline)
        state = apply_results(results, state)

        # Phase 4: Record history
        state["history"].append({
            "round": round_num,
            "intentions": deepcopy(intentions),
            "results": deepcopy(results),
            "events": [
                {
                    "description": format_event_description(r),
                    "observers": r.get("observers", [])
                }
                for r in results
            ]
        })

        # Phase 5: Log
        turn_log = format_turn_log(round_num, intentions, results, state)
        log_lines.append(turn_log)

        # Phase 6: Check end conditions
        should_end, reason = check_end_condition(state)
        if should_end:
            log_lines.append(f"\n{'='*80}")
            log_lines.append(f"SIMULATION END - {reason}")
            log_lines.append(f"{'='*80}")
            break

    # Add summary
    log_lines.append("\n" + "=" * 80)
    log_lines.append("FINAL STATE:")
    log_lines.append("=" * 80)

    for agent in agents:
        agent_name = agent["name"]
        health = state["health"].get(agent_name, 0)
        wounds = state["wounds"].get(agent_name, [])

        if health <= 0:
            log_lines.append(f"  {agent_name}: DEAD")
        else:
            wound_descs = [w.get("description", "wound") for w in wounds]
            wound_str = f"Wounds: [{', '.join(wound_descs)}]" if wounds else "No wounds"
            log_lines.append(f"  {agent_name}: ALIVE, Health {health}, {wound_str}")

    return log_lines, state


def format_event_description(result: Dict) -> str:
    """
    Format a result into a short event description for history.

    Args:
        result: Result dict

    Returns:
        Short description string
    """
    result_type = result["type"]

    if result_type == "movement":
        return f"{result['agent']} moved to {result['to']}"

    elif result_type == "attack":
        if result["attack_result"]["hit"]:
            damage = result["attack_result"]["damage"]
            location = result["attack_result"]["location"]
            killed = " (KILLED)" if result.get("target_killed") else ""
            return f"{result['agent']} hit {result['target']} for {damage} damage to {location}{killed}"
        else:
            return f"{result['agent']} missed {result['target']}"

    elif result_type == "attack_failed":
        return f"{result['agent']} attack failed: {result['reason']}"

    else:
        return f"{result['agent']} {result_type}: {result.get('detail', '')}"
