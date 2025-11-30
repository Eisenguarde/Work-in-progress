import React, { useState, useEffect } from 'react';
import { useGameState } from '../hooks/useGameState';
import { scenes } from '../gameData';
import { SceneVisual } from './SceneVisual';
import type { Choice } from '../gameTypes';

export const NeonShadowsGame: React.FC = () => {
  const { gameState, makeChoice, canMakeChoice, resetGame } = useGameState();
  const [displayedText, setDisplayedText] = useState<string[]>([]);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(false);

  const currentScene = scenes[gameState.currentScene];

  // Typing animation effect
  useEffect(() => {
    if (!currentScene) return;

    setDisplayedText([]);
    setCurrentLineIndex(0);
    setIsTyping(true);
  }, [gameState.currentScene]);

  useEffect(() => {
    if (!currentScene || currentLineIndex >= currentScene.narrative.length) {
      setIsTyping(false);
      return;
    }

    const timer = setTimeout(() => {
      setDisplayedText(prev => [...prev, currentScene.narrative[currentLineIndex]]);
      setCurrentLineIndex(prev => prev + 1);
    }, 800);

    return () => clearTimeout(timer);
  }, [currentLineIndex, currentScene]);

  const handleChoice = (choice: Choice) => {
    if (!canMakeChoice(choice, gameState.playerStats)) return;
    makeChoice(choice);
  };

  const handleSkipTyping = () => {
    if (isTyping && currentScene) {
      setDisplayedText(currentScene.narrative);
      setCurrentLineIndex(currentScene.narrative.length);
      setIsTyping(false);
    }
  };

  if (!currentScene) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Error: Scene not found</h1>
          <button
            onClick={resetGame}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg font-semibold"
          >
            Restart Game
          </button>
        </div>
      </div>
    );
  }

  const stats = gameState.playerStats;

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-white">
      {/* Header */}
      <header className="bg-black/80 backdrop-blur-sm border-b border-cyan-500/30 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
                NEON SHADOWS
              </h1>
              <p className="text-xs text-gray-400">A Cyberpunk Noir Adventure</p>
            </div>
            <button
              onClick={resetGame}
              className="px-3 py-1.5 text-sm bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded transition-colors"
            >
              New Game
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Stats */}
          <div className="lg:col-span-1 space-y-4">
            {/* Player Stats */}
            <div className="bg-gray-900/50 backdrop-blur border border-cyan-500/30 rounded-lg p-4">
              <h2 className="text-lg font-bold mb-3 text-cyan-400">Detective Stats</h2>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-gray-400">Intuition</span>
                    <span className="text-sm font-bold text-cyan-400">{stats.intuition}</span>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 transition-all duration-500"
                      style={{ width: `${Math.min((stats.intuition / 5) * 100, 100)}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-gray-400">Tech Skill</span>
                    <span className="text-sm font-bold text-purple-400">{stats.techSkill}</span>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-purple-400 transition-all duration-500"
                      style={{ width: `${Math.min((stats.techSkill / 5) * 100, 100)}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-gray-400">Reputation</span>
                    <span className="text-sm font-bold text-pink-400">{stats.reputation}</span>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-pink-500 to-pink-400 transition-all duration-500"
                      style={{ width: `${Math.min((stats.reputation / 5) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Evidence */}
            {stats.evidence.length > 0 && (
              <div className="bg-gray-900/50 backdrop-blur border border-purple-500/30 rounded-lg p-4">
                <h2 className="text-lg font-bold mb-3 text-purple-400">Evidence</h2>
                <div className="space-y-2">
                  {stats.evidence.map((item, index) => (
                    <div
                      key={index}
                      className="bg-gray-800/50 border border-purple-500/20 rounded px-3 py-2 text-sm"
                    >
                      <span className="text-purple-300">▸</span> {item.replace(/_/g, ' ').toUpperCase()}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Progress */}
            <div className="bg-gray-900/50 backdrop-blur border border-gray-600/30 rounded-lg p-4">
              <h2 className="text-lg font-bold mb-2 text-gray-400">Progress</h2>
              <p className="text-sm text-gray-500">
                Scenes visited: {gameState.visitedScenes.length}
              </p>
            </div>
          </div>

          {/* Right Column - Story */}
          <div className="lg:col-span-2 space-y-6">
            {/* Scene Visual */}
            {currentScene.visual && (
              <SceneVisual type={currentScene.visual.type} mood={currentScene.visual.mood} />
            )}

            {/* Scene Info */}
            <div className="bg-gray-900/70 backdrop-blur border border-cyan-500/30 rounded-lg p-6">
              <div className="mb-4">
                <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-cyan-400 to-white bg-clip-text text-transparent">
                  {currentScene.title}
                </h2>
                <p className="text-sm text-cyan-400/70">
                  <span className="text-gray-500">Location:</span> {currentScene.location}
                </p>
              </div>

              {/* Narrative Text */}
              <div
                className="space-y-4 mb-6 min-h-[200px] cursor-pointer"
                onClick={handleSkipTyping}
                title={isTyping ? "Click to skip typing animation" : ""}
              >
                {displayedText.map((line, index) => (
                  <p
                    key={index}
                    className="text-gray-300 leading-relaxed animate-fade-in"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {line}
                  </p>
                ))}
                {isTyping && (
                  <span className="inline-block w-2 h-4 bg-cyan-400 animate-pulse ml-1" />
                )}
              </div>

              {/* Choices */}
              {!isTyping && (
                <div className="space-y-3">
                  <div className="border-t border-gray-700 pt-4">
                    <p className="text-sm text-gray-500 mb-3">What will you do?</p>
                  </div>
                  {currentScene.choices.map((choice, index) => {
                    const isAvailable = canMakeChoice(choice, stats);
                    const requirementText = choice.requires
                      ? choice.requires.stat
                        ? `Requires ${choice.requires.stat}: ${choice.requires.minValue}`
                        : choice.requires.evidence
                        ? `Requires evidence: ${choice.requires.evidence}`
                        : ''
                      : '';

                    return (
                      <button
                        key={choice.id}
                        onClick={() => handleChoice(choice)}
                        disabled={!isAvailable}
                        className={`
                          w-full text-left px-4 py-3 rounded-lg border-2 transition-all duration-200
                          ${
                            isAvailable
                              ? 'bg-gradient-to-r from-gray-800 to-gray-900 border-cyan-500/50 hover:border-cyan-400 hover:shadow-lg hover:shadow-cyan-500/20'
                              : 'bg-gray-900/30 border-gray-700/30 opacity-50 cursor-not-allowed'
                          }
                        `}
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-cyan-400 font-bold flex-shrink-0">
                            {String.fromCharCode(65 + index)}.
                          </span>
                          <div className="flex-1">
                            <p className={isAvailable ? 'text-white' : 'text-gray-600'}>
                              {choice.text}
                            </p>
                            {!isAvailable && requirementText && (
                              <p className="text-xs text-red-400 mt-1">🔒 {requirementText}</p>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t border-gray-800 text-center text-gray-600 text-sm">
        <p>Your choices shape the story. Choose wisely, Detective.</p>
      </footer>
    </div>
  );
};
