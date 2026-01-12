"""
Agent decision system: API calls to get agent decisions based on their perception.
"""

import os
import json
from typing import Dict, List, Optional
from anthropic import Anthropic


def build_perception(agent: Dict, state: Dict, agents: List[Dict]) -> Dict:
    """
    Build what this agent can perceive from their position.

    Args:
        agent: The agent whose perception we're building
        state: Current simulation state
        agents: List of all agents

    Returns:
        Dict of perception information
    """
    from combat import get_distance_between, describe_wound_visible

    agent_name = agent["name"]

    perception = {
        "self": {
            "position": state["positions"].get(agent_name, "unknown"),
            "health": agent["stats"]["health_current"],
            "max_health": agent["stats"]["health_max"],
            "wounds": state["wounds"].get(agent_name, []),
            "equipment": agent["equipment"]
        },
        "visible_fighters": [],
        "terrain": state.get("arena", {}).get("terrain", [])
    }

    # Add ammo if agent has ranged weapons
    if agent_name in state.get("ammo", {}):
        perception["self"]["ammo"] = state["ammo"][agent_name]

    # Build list of visible fighters
    for other in agents:
        if other["name"] == agent_name:
            continue

        # Check if other fighter is alive
        if state["health"].get(other["name"], 0) <= 0:
            # Fighter is dead, might still be visible
            perception["visible_fighters"].append({
                "name": other["name"],
                "status": "dead",
                "position": state["positions"].get(other["name"], "unknown")
            })
            continue

        # Build perception of living fighter
        distance = get_distance_between(
            state["positions"].get(agent_name, "center"),
            state["positions"].get(other["name"], "center")
        )

        wounds = state["wounds"].get(other["name"], [])
        visible_wounds = [describe_wound_visible(w) for w in wounds]

        fighter_perception = {
            "name": other["name"],
            "distance": distance,
            "visible_wounds": visible_wounds,
            "weapon_in_hand": state["equipped"].get(other["name"], "unknown"),
            "last_action": state["last_actions"].get(other["name"], "Unknown")
        }

        perception["visible_fighters"].append(fighter_perception)

    return perception


def format_perception_for_prompt(perception: Dict) -> str:
    """
    Format perception dict into readable text for the prompt.

    Args:
        perception: Perception dict from build_perception

    Returns:
        Formatted string
    """
    lines = []

    # Self status
    self_data = perception["self"]
    lines.append(f"YOUR STATUS:")
    lines.append(f"  Position: {self_data['position']}")
    lines.append(f"  Health: {self_data['health']}/{self_data['max_health']}")

    if self_data.get("wounds"):
        lines.append(f"  Wounds:")
        for wound in self_data["wounds"]:
            lines.append(f"    - {wound.get('description', 'wound')}")
    else:
        lines.append(f"  Wounds: None")

    if "ammo" in self_data:
        lines.append(f"  Ammunition: {self_data['ammo']}")

    # Visible fighters
    lines.append(f"\nVISIBLE FIGHTERS:")
    if not perception["visible_fighters"]:
        lines.append("  None")
    else:
        for fighter in perception["visible_fighters"]:
            if fighter.get("status") == "dead":
                lines.append(f"  - {fighter['name']}: DEAD at {fighter['position']}")
            else:
                lines.append(f"  - {fighter['name']}:")
                lines.append(f"      Distance: {fighter['distance']}")
                lines.append(f"      Weapon: {fighter['weapon_in_hand']}")
                lines.append(f"      Last action: {fighter['last_action']}")
                if fighter.get("visible_wounds"):
                    lines.append(f"      Visible wounds: {', '.join(fighter['visible_wounds'])}")
                else:
                    lines.append(f"      Visible wounds: None apparent")

    # Terrain
    if perception.get("terrain"):
        lines.append(f"\nTERRAIN:")
        for item in perception["terrain"]:
            lines.append(f"  - {item}")

    return "\n".join(lines)


def format_recent_events(state: Dict, agent_name: str, num_rounds: int = 2) -> str:
    """
    Format recent events from this agent's perspective.

    Args:
        state: Current simulation state
        agent_name: Name of the agent
        num_rounds: Number of recent rounds to include

    Returns:
        Formatted string of recent events
    """
    history = state.get("history", [])

    if not history:
        return "No previous events."

    # Get last N rounds
    recent = history[-num_rounds:] if len(history) > num_rounds else history

    lines = []
    for round_data in recent:
        round_num = round_data["round"]
        lines.append(f"Round {round_num}:")

        # Show what this agent observed
        events = round_data.get("events", [])
        agent_events = [e for e in events if agent_name in e.get("observers", [])]

        if agent_events:
            for event in agent_events:
                lines.append(f"  - {event['description']}")
        else:
            lines.append(f"  - You observed no significant events")

    return "\n".join(lines)


def build_agent_prompt(agent: Dict, perception: Dict, recent_events: str) -> str:
    """
    Build the full prompt for querying the agent.

    Args:
        agent: Agent configuration dict
        perception: Perception dict
        recent_events: Formatted recent events string

    Returns:
        Complete prompt string
    """
    perception_text = format_perception_for_prompt(perception)

    prompt = f"""You are {agent['name']}. You are in arena combat. You must decide your action for this turn.

{perception_text}

YOUR CHARACTER:
Type: {agent.get('type', 'unknown')}
Voice/Personality: {agent.get('voice', 'neutral')}

YOUR MOTIVATION:
{agent['motivation']['visible']}

YOUR INSTINCTS (hidden agenda):
{agent['motivation']['hidden']}

YOUR BEHAVIOR RULES:
"""

    for rule in agent.get('behavior_rules', []):
        prompt += f"  - {rule}\n"

    prompt += f"""
RECENT EVENTS:
{recent_events}

---

Respond with ONLY a JSON object in this exact format:
{{
  "action": "move|attack|defend|use_item|wait",
  "target": "name of target or destination",
  "detail": "specific description of what you're doing",
  "internal_thought": "one sentence, in character, what you're thinking"
}}

Do not include any other text. Just the JSON object.
"""

    return prompt


def query_agent(agent: Dict, perception: Dict, state: Dict,
                api_key: Optional[str] = None, verbose: bool = False) -> Dict:
    """
    Query the agent (via API) to get their decision.

    Args:
        agent: Agent configuration dict
        perception: What the agent can perceive
        state: Current simulation state
        api_key: Optional API key (will use env var if not provided)
        verbose: If True, print the prompt and response

    Returns:
        Dict with action, target, detail, internal_thought
    """
    # Build recent events from this agent's perspective
    recent_events = format_recent_events(state, agent["name"])

    # Build full prompt
    prompt = build_agent_prompt(agent, perception, recent_events)

    if verbose:
        print(f"\n{'='*60}")
        print(f"QUERYING AGENT: {agent['name']}")
        print(f"{'='*60}")
        print(prompt)
        print(f"{'='*60}\n")

    # Make API call
    try:
        client = Anthropic(api_key=api_key or os.environ.get("ANTHROPIC_API_KEY"))

        response = client.messages.create(
            model="claude-sonnet-4-5-20250929",
            max_tokens=300,
            messages=[{
                "role": "user",
                "content": prompt
            }]
        )

        response_text = response.content[0].text.strip()

        if verbose:
            print(f"RESPONSE from {agent['name']}:")
            print(response_text)
            print()

        # Parse JSON response
        decision = json.loads(response_text)

        # Validate required fields
        required_fields = ["action", "target", "detail", "internal_thought"]
        for field in required_fields:
            if field not in decision:
                decision[field] = "unknown"

        return decision

    except json.JSONDecodeError as e:
        print(f"ERROR: Failed to parse JSON from {agent['name']}: {e}")
        print(f"Response was: {response_text}")

        # Return default action
        return {
            "action": "wait",
            "target": "none",
            "detail": "confused, hesitating",
            "internal_thought": "What's happening?"
        }

    except Exception as e:
        print(f"ERROR querying agent {agent['name']}: {e}")

        # Return default action
        return {
            "action": "wait",
            "target": "none",
            "detail": "momentarily stunned",
            "internal_thought": "Need to gather myself."
        }


def mock_query_agent(agent: Dict, perception: Dict, state: Dict) -> Dict:
    """
    Mock agent query for testing without API calls.
    Uses simple heuristics based on agent type.

    Args:
        agent: Agent configuration dict
        perception: What the agent can perceive
        state: Current simulation state

    Returns:
        Dict with action, target, detail, internal_thought
    """
    agent_type = agent.get("type", "human")
    visible_fighters = perception["visible_fighters"]
    alive_fighters = [f for f in visible_fighters if f.get("status") != "dead"]

    if not alive_fighters:
        return {
            "action": "wait",
            "target": "none",
            "detail": "surveying the aftermath",
            "internal_thought": "It's over."
        }

    # Simple AI: attack closest living enemy
    closest = alive_fighters[0]
    distance = closest["distance"]

    if agent_type == "monster":
        # Monsters charge and attack
        if distance == "engaged":
            return {
                "action": "attack",
                "target": closest["name"],
                "detail": "savage attack",
                "internal_thought": "KILL. EAT."
            }
        else:
            return {
                "action": "move",
                "target": closest["name"],
                "detail": f"charging toward {closest['name']}",
                "internal_thought": "PREY. CLOSE."
            }

    else:
        # Humans and others use weapons tactically
        has_ranged = any(w.get("type") == "ranged"
                        for w in agent["equipment"].get("weapons", []))

        if has_ranged and distance != "engaged":
            return {
                "action": "attack",
                "target": closest["name"],
                "detail": f"firing at {closest['name']}",
                "internal_thought": "Taking the shot."
            }
        elif distance == "engaged":
            return {
                "action": "attack",
                "target": closest["name"],
                "detail": f"melee attack on {closest['name']}",
                "internal_thought": "Close quarters."
            }
        else:
            return {
                "action": "move",
                "target": "cover",
                "detail": "moving to better position",
                "internal_thought": "Need better positioning."
            }
