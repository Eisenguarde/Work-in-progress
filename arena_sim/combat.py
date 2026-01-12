"""
Combat resolution system: dice rolls, damage calculation, distance management.
"""

import random
import re
from typing import Dict, List, Tuple, Optional


# Distance bands
DISTANCE_ENGAGED = "engaged"
DISTANCE_CLOSE = "close"
DISTANCE_MEDIUM = "medium"
DISTANCE_FAR = "far"

DISTANCE_ORDER = [DISTANCE_ENGAGED, DISTANCE_CLOSE, DISTANCE_MEDIUM, DISTANCE_FAR]

# Body locations for wound descriptions
BODY_LOCATIONS = ["head", "chest", "arm", "leg", "torso", "shoulder", "abdomen"]


def roll_dice(dice_notation: str) -> int:
    """
    Roll dice based on notation like "2d10", "1d8+2", "3d6-1".

    Args:
        dice_notation: String like "2d10+5" or "1d6"

    Returns:
        Total rolled value
    """
    dice_notation = dice_notation.strip().lower()

    # Parse dice notation: XdY+Z or XdY-Z or XdY
    match = re.match(r'(\d+)d(\d+)(([+-])(\d+))?', dice_notation)
    if not match:
        raise ValueError(f"Invalid dice notation: {dice_notation}")

    num_dice = int(match.group(1))
    die_size = int(match.group(2))
    modifier = 0

    if match.group(3):
        sign = match.group(4)
        value = int(match.group(5))
        modifier = value if sign == '+' else -value

    # Roll the dice
    total = sum(random.randint(1, die_size) for _ in range(num_dice))
    return total + modifier


def resolve_attack(attacker: Dict, defender: Dict, weapon: Dict,
                   distance: str, state: Dict) -> Dict:
    """
    Resolve an attack attempt.

    Args:
        attacker: Attacker's full state dict
        defender: Defender's full state dict
        weapon: Weapon dict with type, damage, etc.
        distance: Distance band between attacker and defender
        state: Current simulation state (for wound penalties)

    Returns:
        Dict with hit, damage, location, roll, and description
    """
    # Base skill
    if weapon.get("type") == "ranged":
        skill = attacker["stats"]["ranged_skill"]
        if distance == DISTANCE_FAR:
            skill -= 20  # Range penalty
    else:
        skill = attacker["stats"]["melee_skill"]

    # Apply wound penalties
    wounds = state.get("wounds", {}).get(attacker["name"], [])
    skill = apply_wound_penalties(skill, wounds)

    # Roll d100, under skill = hit
    roll = random.randint(1, 100)

    result = {
        "attacker": attacker["name"],
        "defender": defender["name"],
        "weapon": weapon["name"],
        "roll": roll,
        "skill_target": skill,
        "hit": False,
        "damage": 0,
        "location": None,
        "critical": False
    }

    if roll <= skill:
        # Hit!
        result["hit"] = True

        # Critical hit on roll of 5 or less
        if roll <= 5:
            result["critical"] = True

        # Roll damage
        base_damage = roll_dice(weapon["damage"])
        if result["critical"]:
            base_damage = int(base_damage * 1.5)

        # Subtract armor
        damage = base_damage - defender["stats"]["armor"]
        damage = max(1, damage)  # Minimum 1 damage on hit

        result["damage"] = damage
        result["location"] = random.choice(BODY_LOCATIONS)

    return result


def apply_wound_penalties(base_value: int, wounds: List[Dict]) -> int:
    """
    Apply wound penalties to a skill or stat.

    Args:
        base_value: Starting value
        wounds: List of wound dicts with penalties

    Returns:
        Modified value after penalties
    """
    total_penalty = 0
    for wound in wounds:
        total_penalty += wound.get("penalty", 0)

    return max(0, base_value - total_penalty)


def calculate_wound_effects(location: str, damage: int) -> Dict:
    """
    Determine wound effects based on location and damage.

    Args:
        location: Body location hit
        damage: Amount of damage dealt

    Returns:
        Dict with description and penalty
    """
    severity = "minor" if damage < 15 else "serious" if damage < 30 else "severe"

    wound = {
        "location": location,
        "damage": damage,
        "severity": severity,
        "penalty": 0,
        "speed_penalty": 0
    }

    # Location-specific effects
    if location == "head":
        wound["penalty"] = 20 if severity == "severe" else 10
        wound["description"] = f"{severity} head wound"
    elif location in ["arm", "shoulder"]:
        wound["penalty"] = 15 if severity == "severe" else 10 if severity == "serious" else 5
        wound["description"] = f"{severity} {location} wound"
    elif location == "leg":
        wound["speed_penalty"] = 10 if severity == "severe" else 5
        wound["penalty"] = 5
        wound["description"] = f"{severity} leg wound"
    elif location in ["chest", "torso", "abdomen"]:
        wound["penalty"] = 15 if severity == "severe" else 10 if severity == "serious" else 5
        wound["description"] = f"{severity} {location} wound"

    return wound


def describe_wound_visible(wound: Dict) -> str:
    """
    Generate visible description of a wound (what other fighters can see).

    Args:
        wound: Wound dict

    Returns:
        Description string
    """
    location = wound["location"]
    severity = wound["severity"]

    descriptions = {
        "minor": {
            "head": "cut on head, bleeding",
            "chest": "slash across chest",
            "arm": "gash on arm",
            "leg": "bleeding leg wound",
            "torso": "bleeding torso wound",
            "shoulder": "shoulder wound",
            "abdomen": "abdominal cut"
        },
        "serious": {
            "head": "deep head wound, blood streaming",
            "chest": "deep chest gashes, blood soaking clothing",
            "arm": "severe arm wound, difficulty moving it",
            "leg": "deep leg wound, limping badly",
            "torso": "serious torso wound, hunched posture",
            "shoulder": "shoulder gashed deeply",
            "abdomen": "serious abdominal wound, clutching it"
        },
        "severe": {
            "head": "grievous head wound, staggering",
            "chest": "chest torn open, labored breathing",
            "arm": "arm nearly useless, hanging limp",
            "leg": "leg mangled, barely standing",
            "torso": "torso shredded, barely upright",
            "shoulder": "shoulder destroyed, arm dangling",
            "abdomen": "abdomen torn open, gut wound"
        }
    }

    return descriptions.get(severity, {}).get(location, f"{severity} wound to {location}")


def get_distance_between(pos1: str, pos2: str) -> str:
    """
    Calculate distance band between two positions.

    Args:
        pos1: First position
        pos2: Second position

    Returns:
        Distance band string
    """
    # Simplified position system
    # In a real implementation, this would use coordinates
    # For now, use position names to infer distance

    if pos1 == pos2:
        return DISTANCE_ENGAGED

    # Simple heuristic based on position names
    close_pairs = [
        ("center", "right_flank"), ("center", "left_flank"),
        ("right_flank", "right_far"), ("left_flank", "left_far"),
        ("center", "north"), ("center", "south"),
        ("center", "east"), ("center", "west")
    ]

    medium_pairs = [
        ("right_flank", "left_flank"),
        ("right_far", "left_far"),
        ("north", "south"), ("east", "west")
    ]

    pair = tuple(sorted([pos1.lower(), pos2.lower()]))

    for cp in close_pairs:
        if pair == tuple(sorted(cp)):
            return DISTANCE_CLOSE

    for mp in medium_pairs:
        if pair == tuple(sorted(mp)):
            return DISTANCE_MEDIUM

    # Default to far if no match
    return DISTANCE_FAR


def move_between_positions(from_pos: str, to_pos: str, speed: int) -> Tuple[str, bool]:
    """
    Calculate if movement is possible and where fighter ends up.

    Args:
        from_pos: Starting position
        to_pos: Desired position
        speed: Movement speed (determines how many bands can cross)

    Returns:
        Tuple of (final_position, reached_destination)
    """
    # Simplified: if speed >= 5, can move anywhere in one turn
    # If speed < 5, might take multiple turns

    if speed >= 5:
        return to_pos, True
    else:
        # Would need multiple turns for far movements
        distance = get_distance_between(from_pos, to_pos)
        if distance in [DISTANCE_ENGAGED, DISTANCE_CLOSE]:
            return to_pos, True
        else:
            # Partial movement - would need coordinate system for this
            return to_pos, False


def check_range_validity(weapon: Dict, distance: str) -> bool:
    """
    Check if weapon can attack at given distance.

    Args:
        weapon: Weapon dict
        distance: Distance band

    Returns:
        True if attack is possible
    """
    weapon_type = weapon.get("type", "melee")
    weapon_range = weapon.get("range", "engaged")

    if weapon_type == "melee":
        return distance == DISTANCE_ENGAGED

    if weapon_type == "ranged":
        if weapon_range == "close":
            return distance in [DISTANCE_CLOSE, DISTANCE_ENGAGED]
        elif weapon_range == "medium":
            return distance in [DISTANCE_CLOSE, DISTANCE_MEDIUM, DISTANCE_ENGAGED]
        else:  # far range
            return True  # Can shoot at any distance

    return False
