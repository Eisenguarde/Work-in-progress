#!/usr/bin/env python3
"""
Arena Combat Simulation - Main CLI Entry Point
"""

import argparse
import json
import os
import sys
from datetime import datetime
from pathlib import Path
from typing import List, Dict, Optional

from engine import run_simulation


def load_json_file(filepath: str) -> Dict:
    """
    Load a JSON configuration file.

    Args:
        filepath: Path to JSON file

    Returns:
        Parsed JSON dict
    """
    try:
        with open(filepath, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        print(f"ERROR: File not found: {filepath}")
        sys.exit(1)
    except json.JSONDecodeError as e:
        print(f"ERROR: Invalid JSON in {filepath}: {e}")
        sys.exit(1)


def load_agent(agent_name: str, config_dir: str = "config/agents") -> Dict:
    """
    Load an agent configuration file.

    Args:
        agent_name: Name of agent (filename without .json)
        config_dir: Directory containing agent configs

    Returns:
        Agent configuration dict
    """
    filepath = os.path.join(config_dir, f"{agent_name}.json")
    return load_json_file(filepath)


def load_arena(arena_name: str, config_dir: str = "config") -> Dict:
    """
    Load an arena configuration file.

    Args:
        arena_name: Name of arena (filename without .json)
        config_dir: Directory containing arena config

    Returns:
        Arena configuration dict
    """
    filepath = os.path.join(config_dir, f"{arena_name}.json")
    return load_json_file(filepath)


def override_agent_motivation(agent: Dict, new_motivation: str) -> Dict:
    """
    Override an agent's visible motivation.

    Args:
        agent: Agent configuration dict
        new_motivation: New motivation string

    Returns:
        Modified agent dict
    """
    agent["motivation"]["visible"] = new_motivation
    return agent


def save_log(log_lines: List[str], output_dir: str = "output") -> str:
    """
    Save simulation log to timestamped file.

    Args:
        log_lines: List of log strings
        output_dir: Output directory

    Returns:
        Path to saved log file
    """
    # Create output directory if it doesn't exist
    Path(output_dir).mkdir(parents=True, exist_ok=True)

    # Generate timestamp
    timestamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    filename = f"arena_sim_{timestamp}.log"
    filepath = os.path.join(output_dir, filename)

    # Write log
    with open(filepath, 'w') as f:
        f.write("\n".join(log_lines))

    return filepath


def print_summary(log_lines: List[str]):
    """
    Print a brief summary of the simulation.

    Args:
        log_lines: Full log lines
    """
    print("\n" + "="*60)
    print("SIMULATION COMPLETE")
    print("="*60)

    # Find and print final state section
    in_final_state = False
    for line in log_lines:
        if "FINAL STATE:" in line:
            in_final_state = True
        if in_final_state:
            print(line)


def main():
    """Main CLI entry point."""
    parser = argparse.ArgumentParser(
        description="Arena Combat Simulation - Turn-based AI agent combat",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python main.py --rounds 10
  python main.py --rounds 8 --agents bob vrath owlbear
  python main.py --rounds 10 --mock
  python main.py --rounds 10 --override-motivation bob "Kill everyone. Take no prisoners."
  python main.py --rounds 10 --verbose --seed 42
  python main.py --rounds 10 --runs 3
        """
    )

    parser.add_argument("--rounds", type=int, default=10,
                       help="Maximum number of rounds to simulate (default: 10)")

    parser.add_argument("--agents", nargs="+", default=["bob", "vrath", "owlbear"],
                       help="Agent names to load (default: bob vrath owlbear)")

    parser.add_argument("--arena", type=str, default="arena",
                       help="Arena configuration to use (default: arena)")

    parser.add_argument("--mock", action="store_true",
                       help="Use mock agents instead of API calls (for testing)")

    parser.add_argument("--verbose", action="store_true",
                       help="Print detailed output during simulation")

    parser.add_argument("--seed", type=int, default=None,
                       help="Random seed for reproducibility")

    parser.add_argument("--override-motivation", nargs=2, metavar=("AGENT", "MOTIVATION"),
                       action="append", dest="overrides",
                       help="Override agent motivation (can be used multiple times)")

    parser.add_argument("--runs", type=int, default=1,
                       help="Number of simulations to run (default: 1)")

    parser.add_argument("--output-dir", type=str, default="output",
                       help="Output directory for log files (default: output)")

    parser.add_argument("--config-dir", type=str, default="config",
                       help="Configuration directory (default: config)")

    args = parser.parse_args()

    # Load arena
    try:
        arena = load_arena(args.arena, args.config_dir)
    except SystemExit:
        print(f"Using default arena configuration")
        arena = {
            "name": "Default Arena",
            "description": "A circular pit with scattered boulders",
            "terrain": ["boulder (center)", "boulder (north)", "open ground"],
            "start_positions": {}
        }

    # Load agents
    agents = []
    for agent_name in args.agents:
        try:
            agent = load_agent(agent_name, os.path.join(args.config_dir, "agents"))
            agents.append(agent)
        except SystemExit:
            print(f"Failed to load agent: {agent_name}")
            sys.exit(1)

    # Apply motivation overrides
    if args.overrides:
        for agent_name, new_motivation in args.overrides:
            for agent in agents:
                if agent["name"].lower() == agent_name.lower():
                    override_agent_motivation(agent, new_motivation)
                    print(f"Overriding {agent['name']}'s motivation: {new_motivation}")
                    break

    # Check for API key if not using mock
    if not args.mock:
        api_key = os.environ.get("ANTHROPIC_API_KEY")
        if not api_key:
            print("ERROR: ANTHROPIC_API_KEY environment variable not set")
            print("Either set the API key or use --mock flag for testing")
            sys.exit(1)

    # Run simulation(s)
    for run_num in range(1, args.runs + 1):
        if args.runs > 1:
            print(f"\n{'='*60}")
            print(f"RUN {run_num} of {args.runs}")
            print(f"{'='*60}\n")

        # Adjust seed for multiple runs
        seed = args.seed + run_num - 1 if args.seed is not None else None

        # Run simulation
        log_lines, final_state = run_simulation(
            num_rounds=args.rounds,
            agents=agents,
            arena=arena,
            use_mock=args.mock,
            verbose=args.verbose,
            seed=seed
        )

        # Save log
        log_path = save_log(log_lines, args.output_dir)
        print(f"\nLog saved to: {log_path}")

        # Print summary
        if not args.verbose:
            print_summary(log_lines)


if __name__ == "__main__":
    main()
