export interface PlayerStats {
  intuition: number; // Detective skills
  techSkill: number; // Hacking/tech abilities
  reputation: number; // How NPCs perceive you
  evidence: string[]; // Collected evidence
}

export interface Choice {
  id: string;
  text: string;
  requires?: {
    stat?: keyof Omit<PlayerStats, 'evidence'>;
    minValue?: number;
    evidence?: string;
  };
  effects?: {
    stat?: keyof Omit<PlayerStats, 'evidence'>;
    change?: number;
    addEvidence?: string;
  };
  nextScene: string;
  disabled?: boolean;
  disabledText?: string;
}

export interface Scene {
  id: string;
  title: string;
  location: string;
  description: string;
  narrative: string[];
  visual?: {
    type: 'city' | 'office' | 'lab' | 'alley' | 'server' | 'apartment' | 'ending';
    mood: 'dark' | 'tense' | 'mysterious' | 'action' | 'calm';
  };
  choices: Choice[];
  autoProgress?: string; // Auto-progress to next scene after delay
}

export interface GameState {
  currentScene: string;
  playerStats: PlayerStats;
  visitedScenes: string[];
  gameStarted: boolean;
  gameEnded: boolean;
  ending?: string;
}

export type SaveData = GameState;
