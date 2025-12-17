import React from 'react';
import { VOICE_OPTIONS } from '../constants';

interface VoiceSelectorProps {
  selectedVoice: string;
  onSelect: (voice: string) => void;
  disabled: boolean;
}

const VoiceSelector: React.FC<VoiceSelectorProps> = ({ selectedVoice, onSelect, disabled }) => {
  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-slate-400 mb-2">Select Voice</label>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        {VOICE_OPTIONS.map((voice) => (
          <button
            key={voice.id}
            onClick={() => onSelect(voice.id)}
            disabled={disabled}
            className={`
              relative flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200
              ${selectedVoice === voice.id 
                ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-900/20' 
                : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600 hover:bg-slate-800'}
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <span className="font-semibold">{voice.name}</span>
            <span className="text-xs opacity-70">{voice.gender}</span>
            {selectedVoice === voice.id && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default VoiceSelector;