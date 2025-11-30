import React from 'react';

interface SceneVisualProps {
  type: 'city' | 'office' | 'lab' | 'alley' | 'server' | 'apartment' | 'ending';
  mood: 'dark' | 'tense' | 'mysterious' | 'action' | 'calm';
}

export const SceneVisual: React.FC<SceneVisualProps> = ({ type, mood }) => {
  const getMoodColors = () => {
    switch (mood) {
      case 'dark':
        return 'from-black via-gray-900 to-black';
      case 'tense':
        return 'from-red-950 via-black to-red-950';
      case 'mysterious':
        return 'from-purple-950 via-black to-blue-950';
      case 'action':
        return 'from-orange-900 via-red-900 to-black';
      case 'calm':
        return 'from-blue-900 via-cyan-900 to-teal-900';
      default:
        return 'from-black via-gray-900 to-black';
    }
  };

  const renderScene = () => {
    switch (type) {
      case 'city':
        return (
          <div className="relative w-full h-full overflow-hidden">
            {/* Skyline */}
            <div className="absolute bottom-0 left-0 right-0 h-1/2 flex items-end justify-around gap-2 px-4">
              {[120, 180, 140, 200, 160, 190, 130].map((height, i) => (
                <div
                  key={i}
                  className="relative bg-gradient-to-t from-gray-900 to-gray-800 border-t-2 border-cyan-500/50"
                  style={{ height: `${height}px`, width: '60px' }}
                >
                  {/* Windows */}
                  <div className="absolute inset-0 grid grid-cols-3 gap-1 p-1">
                    {Array.from({ length: 12 }).map((_, j) => (
                      <div
                        key={j}
                        className={`${
                          Math.random() > 0.3 ? 'bg-yellow-400/60' : 'bg-gray-700'
                        } animate-pulse`}
                        style={{ animationDelay: `${Math.random() * 2}s` }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {/* Rain effect */}
            <div className="absolute inset-0 opacity-30">
              {Array.from({ length: 50 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute w-0.5 bg-cyan-300/40 animate-rain"
                  style={{
                    left: `${Math.random() * 100}%`,
                    height: `${20 + Math.random() * 30}px`,
                    animationDelay: `${Math.random() * 2}s`,
                    animationDuration: `${0.5 + Math.random()}s`
                  }}
                />
              ))}
            </div>
            {/* Neon glow */}
            <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-cyan-500/10 to-transparent" />
          </div>
        );

      case 'office':
        return (
          <div className="relative w-full h-full overflow-hidden">
            {/* Desk */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-800 to-gray-700 border-t-4 border-gray-600" />
            {/* Holographic displays */}
            <div className="absolute top-1/4 left-1/4 w-32 h-24 bg-cyan-500/20 border-2 border-cyan-400 rounded animate-pulse">
              <div className="p-2 space-y-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-2 bg-cyan-400/60 rounded" />
                ))}
              </div>
            </div>
            {/* Window with city view */}
            <div className="absolute top-4 right-4 w-40 h-32 bg-gradient-to-b from-purple-900/30 to-black border-2 border-gray-700">
              <div className="absolute inset-0 grid grid-cols-2 gap-px bg-gray-700/50" />
            </div>
            {/* Ambient lighting */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full" />
          </div>
        );

      case 'lab':
        return (
          <div className="relative w-full h-full overflow-hidden">
            {/* Equipment */}
            <div className="absolute bottom-8 left-4 right-4 flex justify-around">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="relative">
                  {/* Cylinder/Beaker */}
                  <div className="w-16 h-24 bg-gradient-to-b from-cyan-900/40 to-cyan-500/30 border-2 border-cyan-400/50 rounded-sm">
                    <div className="absolute bottom-0 left-0 right-0 h-16 bg-cyan-400/20 animate-pulse" />
                  </div>
                  {/* Base */}
                  <div className="w-20 h-4 bg-gray-700 mx-auto rounded" />
                </div>
              ))}
            </div>
            {/* Screens with code */}
            <div className="absolute top-8 left-8 w-48 h-32 bg-black border-2 border-green-500">
              <div className="p-2 space-y-1 font-mono text-xs text-green-400">
                {['> ANALYZING...', '> NEURAL_NET.STATUS', '> [ACTIVE]', '> CONSCIOUSNESS: 47%'].map(
                  (line, i) => (
                    <div key={i} className="animate-pulse" style={{ animationDelay: `${i * 0.2}s` }}>
                      {line}
                    </div>
                  )
                )}
              </div>
            </div>
            {/* Warning light */}
            <div className="absolute top-4 right-4 w-8 h-8 bg-red-500 rounded-full animate-pulse" />
          </div>
        );

      case 'server':
        return (
          <div className="relative w-full h-full overflow-hidden">
            {/* Server racks */}
            <div className="absolute inset-0 grid grid-cols-4 gap-2 p-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-gray-900 border-2 border-blue-500/30 rounded p-1 space-y-1"
                >
                  {Array.from({ length: 4 }).map((_, j) => (
                    <div key={j} className="flex gap-0.5">
                      {Array.from({ length: 8 }).map((_, k) => (
                        <div
                          key={k}
                          className={`w-2 h-2 rounded-full ${
                            Math.random() > 0.5 ? 'bg-green-400' : 'bg-red-400'
                          } animate-pulse`}
                          style={{ animationDelay: `${Math.random() * 2}s` }}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            {/* Data streams */}
            <div className="absolute inset-0 opacity-20">
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute w-px bg-blue-400 animate-dataflow"
                  style={{
                    left: `${(i * 5) % 100}%`,
                    height: '100%',
                    animationDelay: `${i * 0.1}s`
                  }}
                />
              ))}
            </div>
          </div>
        );

      case 'alley':
        return (
          <div className="relative w-full h-full overflow-hidden">
            {/* Walls */}
            <div className="absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-black via-gray-900 to-transparent" />
            <div className="absolute inset-y-0 right-0 w-1/4 bg-gradient-to-l from-black via-gray-900 to-transparent" />
            {/* Ground */}
            <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-gray-800 to-transparent" />
            {/* Neon signs */}
            <div className="absolute top-8 right-1/4 w-24 h-16 bg-pink-500/20 border-2 border-pink-500 flex items-center justify-center animate-flicker">
              <span className="text-pink-500 font-bold text-xs">BAR</span>
            </div>
            <div className="absolute top-24 left-1/4 w-20 h-12 bg-cyan-500/20 border-2 border-cyan-500 animate-pulse" />
            {/* Steam/fog */}
            <div className="absolute bottom-20 left-1/3 w-32 h-32 bg-white/5 blur-xl rounded-full animate-pulse" />
          </div>
        );

      case 'ending':
        return (
          <div className="relative w-full h-full overflow-hidden flex items-center justify-center">
            {/* Radial gradient */}
            <div className="absolute inset-0 bg-gradient-radial from-purple-900/30 via-black to-black" />
            {/* Particles */}
            {Array.from({ length: 30 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-white rounded-full animate-float"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${3 + Math.random() * 2}s`
                }}
              />
            ))}
            {/* Center glow */}
            <div className="w-48 h-48 bg-cyan-500/10 blur-3xl rounded-full animate-pulse" />
          </div>
        );

      default:
        return <div className="w-full h-full bg-black" />;
    }
  };

  return (
    <div className={`w-full h-64 bg-gradient-to-br ${getMoodColors()} relative rounded-lg overflow-hidden`}>
      {renderScene()}
    </div>
  );
};
