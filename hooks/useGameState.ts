import { useState, useEffect, useCallback } from 'react';
import type { GameState, PlayerStats, Choice } from '../gameTypes';
import { initialPlayerStats } from '../gameData';

const SAVE_KEY = 'neon-shadows-save';

export const useGameState = () => {
  const [gameState, setGameState] = useState<GameState>(() => {
    // Try to load saved game
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Invalid save, use defaults
      }
    }

    return {
      currentScene: 'start',
      playerStats: { ...initialPlayerStats },
      visitedScenes: [],
      gameStarted: false,
      gameEnded: false
    };
  });

  // Auto-save on state change
  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
  }, [gameState]);

  const startGame = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      gameStarted: true,
      currentScene: 'start'
    }));
  }, []);

  const resetGame = useCallback(() => {
    const newState: GameState = {
      currentScene: 'start',
      playerStats: { ...initialPlayerStats },
      visitedScenes: [],
      gameStarted: false,
      gameEnded: false
    };
    setGameState(newState);
    localStorage.removeItem(SAVE_KEY);
  }, []);

  const makeChoice = useCallback((choice: Choice) => {
    setGameState(prev => {
      const newStats = { ...prev.playerStats };

      // Apply stat changes
      if (choice.effects?.stat && choice.effects?.change !== undefined) {
        const currentValue = newStats[choice.effects.stat] as number;
        newStats[choice.effects.stat] = currentValue + choice.effects.change as any;
      }

      // Add evidence
      if (choice.effects?.addEvidence) {
        newStats.evidence = [...newStats.evidence, choice.effects.addEvidence];
      }

      // Track visited scenes
      const visitedScenes = [...prev.visitedScenes];
      if (!visitedScenes.includes(prev.currentScene)) {
        visitedScenes.push(prev.currentScene);
      }

      // Check if going to an ending scene
      const isEnding = choice.nextScene.startsWith('ending_');

      return {
        ...prev,
        currentScene: choice.nextScene,
        playerStats: newStats,
        visitedScenes,
        gameEnded: isEnding,
        ending: isEnding ? choice.nextScene : prev.ending
      };
    });
  }, []);

  const canMakeChoice = useCallback((choice: Choice, playerStats: PlayerStats): boolean => {
    if (!choice.requires) return true;

    // Check stat requirement
    if (choice.requires.stat && choice.requires.minValue !== undefined) {
      const statValue = playerStats[choice.requires.stat] as number;
      if (statValue < choice.requires.minValue) {
        return false;
      }
    }

    // Check evidence requirement
    if (choice.requires.evidence) {
      if (!playerStats.evidence.includes(choice.requires.evidence)) {
        return false;
      }
    }

    return true;
  }, []);

  return {
    gameState,
    startGame,
    resetGame,
    makeChoice,
    canMakeChoice
  };
};
