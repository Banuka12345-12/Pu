import React from 'react';

interface AudioVisualizerProps {
  isPlaying: boolean;
}

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ isPlaying }) => {
  return (
    <div className="h-16 flex items-center justify-center gap-1 w-full overflow-hidden">
      {[...Array(20)].map((_, i) => (
        <div
          key={i}
          className={`w-1.5 md:w-2 rounded-full transition-all duration-300 ${
            isPlaying ? 'bg-indigo-400 animate-pulse' : 'bg-slate-700 h-2'
          }`}
          style={{
            height: isPlaying ? `${Math.random() * 100}%` : '4px',
            animationDuration: `${0.5 + Math.random() * 0.5}s`,
            animationDelay: `${i * 0.05}s`
          }}
        />
      ))}
    </div>
  );
};

export default AudioVisualizer;