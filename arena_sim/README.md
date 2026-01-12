# Arena Combat Simulation Engine

A turn-based combat simulation where each fighter is a separate autonomous AI agent with limited information and independent decision-making. The goal is emergent narrative through collision of independent decision-makers.

## Core Concept

**This is a tool, not a story.** Each fighter:
- Is queried via separate API call each turn
- Only knows what their character can perceive (fog of war)
- Makes decisions based on incomplete information
- Has their own motivations, hidden agendas, and behavior rules

Combat resolution uses dice rolls and deterministic rules, not LLM judgment.

## Installation

### Prerequisites

- Python 3.8+
- Anthropic API key

### Setup

1. Clone or download this project

2. Install dependencies:
```bash
pip install anthropic
```

3. Set your Anthropic API key:
```bash
export ANTHROPIC_API_KEY="your-api-key-here"
```

## Quick Start

### Basic Simulation

```bash
cd arena_sim
python main.py --rounds 10
```

This runs a 10-round simulation with Bob, Vrath, and the Owlbear.

### Testing Without API (Mock Mode)

```bash
python main.py --rounds 10 --mock
```

Uses simple heuristic AI instead of Claude API calls. Useful for testing.

### Verbose Output

```bash
python main.py --rounds 10 --verbose
```

Shows detailed turn-by-turn resolution including dice rolls and agent prompts.

## Command Line Options

```
python main.py [OPTIONS]

Options:
  --rounds N              Maximum number of rounds (default: 10)
  --agents NAME [NAME...] Agent names to load (default: bob vrath owlbear)
  --arena NAME            Arena configuration (default: arena)
  --mock                  Use mock agents instead of API calls
  --verbose               Print detailed output during simulation
  --seed N                Random seed for reproducibility
  --override-motivation AGENT "MOTIVATION"
                          Override an agent's motivation
  --runs N                Run multiple simulations (default: 1)
  --output-dir DIR        Output directory (default: output)
  --config-dir DIR        Config directory (default: config)
```

## Examples

### Override Motivation

Make Bob more aggressive:
```bash
python main.py --rounds 10 --override-motivation bob "Kill everyone. Trust no one."
```

### Multiple Runs for Comparison

```bash
python main.py --rounds 10 --runs 3
```

### Reproducible Results

```bash
python main.py --rounds 10 --seed 42
```

### Two-Fighter Duel

```bash
python main.py --rounds 10 --agents bob vrath
```

## Project Structure

```
arena_sim/
├── main.py              # CLI entry point
├── engine.py            # Turn loop, state management, resolution
├── agent.py             # API calls for agent decisions
├── combat.py            # Dice rolls, damage calculation
├── config/
│   ├── settings.json    # Simulation parameters
│   ├── arena.json       # Arena configuration
│   └── agents/
│       ├── bob.json     # Bob's character sheet
│       ├── vrath.json   # Vrath's character sheet
│       └── owlbear.json # Owlbear's behavior config
├── output/              # Timestamped simulation logs
└── README.md
```

## How It Works

### Turn Structure

Each turn follows this sequence:

1. **Collect Intentions (Blind)**
   - Each living agent is queried separately
   - Agents only see their own perception
   - Decisions are made simultaneously without knowledge of others' choices

2. **Resolve Actions**
   - Movements resolve first
   - Attacks resolve with dice rolls
   - Other actions resolve last

3. **Update State**
   - Health, wounds, positions updated
   - Dead agents removed from active pool

4. **Log Results**
   - Turn logged with intentions, dice rolls, and outcomes

5. **Check End Conditions**
   - Simulation ends when 0-1 fighters remain

### Information Isolation

**Critical principle:** Each agent only perceives:
- Their own stats, wounds, and equipment
- Visible fighters' positions and distance
- Visible wounds on other fighters (descriptive, not HP numbers)
- Other fighters' last actions
- Terrain features

Agents do NOT see:
- Other agents' health numbers
- Other agents' ammunition counts
- Other agents' internal thoughts or plans
- What's happening behind them

### Combat Resolution

#### Attack Resolution

1. Base skill (melee_skill or ranged_skill)
2. Apply wound penalties
3. Apply range penalties (for ranged attacks at far distance)
4. Roll d100: if roll ≤ skill, hit
5. Roll damage dice (e.g., "2d10+5")
6. Subtract armor
7. Minimum 1 damage on hit

#### Wounds

Wounds are both mechanical and narrative:
- **Location:** head, chest, arm, leg, torso, shoulder, abdomen
- **Severity:** minor (< 15 dmg), serious (15-29 dmg), severe (30+ dmg)
- **Effects:** Penalties to actions, speed reduction
- **Visibility:** Other agents see descriptive wounds, not numbers

#### Distance Bands

- **Engaged:** Melee range (0-2m)
- **Close:** 5-10 meters
- **Medium:** 10-20 meters
- **Far:** 20+ meters (ranged penalty: -20 skill)

## Creating Custom Agents

Create a JSON file in `config/agents/`:

```json
{
  "name": "Your Fighter",
  "type": "human|ogre|monster|other",
  "voice": "Personality and speech style",

  "stats": {
    "health_max": 100,
    "health_current": 100,
    "speed": 10,
    "melee_skill": 70,
    "ranged_skill": 60,
    "dodge": 50,
    "armor": 5
  },

  "equipment": {
    "weapons": [
      {
        "name": "Sword",
        "type": "melee",
        "damage": "2d8+3",
        "range": "engaged"
      }
    ],
    "armor": {"name": "Leather Armor", "value": 5}
  },

  "motivation": {
    "visible": "What they openly want",
    "hidden": "Secret agenda or priorities"
  },

  "behavior_rules": [
    "Rule 1: Prefer defense when wounded",
    "Rule 2: Never flee from combat"
  ],

  "speech_pattern": "How they think and speak"
}
```

## Creating Custom Arenas

Create a JSON file in `config/`:

```json
{
  "name": "Arena Name",
  "description": "Description of the arena",
  "terrain": [
    "Feature 1",
    "Feature 2"
  ],
  "start_positions": {
    "Agent Name": "position_name"
  },
  "available_positions": ["center", "north", "south", "east", "west"]
}
```

## Output Format

Simulations produce timestamped log files in `output/`:

```
================================================================================
ARENA SIMULATION
Agents: Bob Placeholder, Vrath, Owlbear
Arena: Circular Pit
Max Rounds: 10
================================================================================

=== ROUND 1 ===

INTENTIONS (blind):
  Bob Placeholder: {"action": "move", "target": "north", ...}
  Vrath: {"action": "move", "target": "south", ...}
  Owlbear: {"action": "attack", "target": "Bob Placeholder", ...}

RESOLUTION:
  - Bob Placeholder moves from east to north
  - Vrath moves from west to south
  - Owlbear attacks Bob Placeholder with Beak: MISS
      Roll: 67 vs skill 70

STATE AFTER ROUND:
  Bob Placeholder: north, Health 100, no wounds, Ammo: 10mm Pistol: 30
  Vrath: south, Health 150, no wounds
  Owlbear: center, Health 120, no wounds

[... more rounds ...]

================================================================================
FINAL STATE:
================================================================================
  Bob Placeholder: ALIVE, Health 62, Wounds: [serious arm wound]
  Vrath: ALIVE, Health 87, Wounds: [minor chest wound, serious leg wound]
  Owlbear: DEAD
```

## Design Philosophy

### Emergent Narrative

The simulation doesn't write a story—it creates conditions for stories to emerge:
- Independent agents with conflicting goals
- Incomplete information forcing decisions under uncertainty
- Dice introducing chaos and unpredictability
- Behavioral rules creating character consistency

### Tool, Not Storyteller

This is designed for:
- Testing agent decision-making under pressure
- Exploring emergent behavior from simple rules
- Generating combat scenarios for analysis
- Experimenting with different agent configurations

Not designed for:
- Polished narrative output
- Character development arcs
- Plot coherence

### Replayability

Same agents can produce wildly different outcomes:
- Different dice rolls
- Different agent decisions based on perception
- Cascading consequences of early turns

Use `--seed` for exact reproducibility when debugging.

## Troubleshooting

### "ANTHROPIC_API_KEY not set"

Set your API key:
```bash
export ANTHROPIC_API_KEY="your-key-here"
```

Or use mock mode:
```bash
python main.py --mock
```

### "File not found: config/agents/xyz.json"

Make sure agent files exist in `config/agents/` and names match exactly.

### Agent Decisions Seem Random

This can happen with:
- Unclear motivation/behavior rules
- Conflicting instructions in agent config
- Poor perception (agent can't see what they need)

Try `--verbose` to see exactly what agents perceive and decide.

### Simulation Ends Too Quickly

- Increase agent health
- Reduce weapon damage
- Add more agents
- Check if agents are using optimal tactics (they might not be!)

## Advanced Usage

### Analyzing Agent Behavior

Run multiple simulations and compare:
```bash
python main.py --rounds 10 --runs 5 --seed 100
```

### Testing Motivation Changes

```bash
# Baseline
python main.py --rounds 10 --seed 42

# Modified
python main.py --rounds 10 --seed 42 --override-motivation vrath "Protect Bob at all costs"
```

### Creating Tournaments

Run different agent combinations:
```bash
python main.py --agents bob vrath --rounds 10
python main.py --agents bob owlbear --rounds 10
python main.py --agents vrath owlbear --rounds 10
```

## Contributing

This is a tool for experimentation. Modify freely:
- Add new agent types with special abilities
- Implement cover mechanics
- Add environmental hazards
- Create team-based combat
- Implement morale/psychology systems

## License

MIT License - Use freely, modify as needed.

## Credits

Built as a demonstration of:
- Autonomous AI agent simulation
- Information-asymmetric decision-making
- Emergent narrative from simple rules
- Turn-based combat resolution systems
