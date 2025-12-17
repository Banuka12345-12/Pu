import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Square, Loader2, RotateCcw, Trash2, Globe } from 'lucide-react';
import Header from './components/Header';
import VoiceSelector from './components/VoiceSelector';
import AudioVisualizer from './components/AudioVisualizer';
import { VOICE_OPTIONS, SAMPLE_TEXTS } from './constants';
import { generateSpeech } from './services/geminiService';
import { decode, decodeAudioData } from './utils/audioUtils';
import { TTSStatus } from './types';

function App() {
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState(VOICE_OPTIONS[2].id); // Default to Kore (Female)
  const [status, setStatus] = useState<TTSStatus>(TTSStatus.IDLE);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);

  // Initialize Audio Context lazily
  const getAudioContext = () => {
    if (!audioContextRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContextClass({ sampleRate: 24000 });
    }
    return audioContextRef.current;
  };

  const stopAudio = useCallback(() => {
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
        sourceRef.current.disconnect();
      } catch (e) {
        // Ignore errors if already stopped
      }
      sourceRef.current = null;
    }
    if (status === TTSStatus.PLAYING) {
      setStatus(TTSStatus.IDLE);
    }
  }, [status]);

  const playAudio = async (buffer: AudioBuffer) => {
    const ctx = getAudioContext();
    
    // Resume context if suspended (browser policy)
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    stopAudio(); // Stop any currently playing audio

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    
    source.onended = () => {
      setStatus(TTSStatus.IDLE);
      sourceRef.current = null;
    };

    sourceRef.current = source;
    source.start();
    setStatus(TTSStatus.PLAYING);
  };

  const handleGenerate = async () => {
    if (!text.trim()) return;
    
    stopAudio();
    setStatus(TTSStatus.GENERATING);
    setErrorMsg(null);
    audioBufferRef.current = null;

    try {
      // 1. Fetch Base64 PCM from API
      const base64Audio = await generateSpeech(text, selectedVoice);
      
      // 2. Decode Base64 to Uint8Array
      const rawBytes = decode(base64Audio);

      // 3. Decode PCM to AudioBuffer
      const ctx = getAudioContext();
      const buffer = await decodeAudioData(rawBytes, ctx);
      
      audioBufferRef.current = buffer;
      
      // 4. Play automatically
      await playAudio(buffer);

    } catch (err: any) {
      setStatus(TTSStatus.ERROR);
      setErrorMsg(err.message || "Failed to generate audio. Please try again.");
    }
  };

  const handleReplay = async () => {
    if (audioBufferRef.current) {
      await playAudio(audioBufferRef.current);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 selection:bg-indigo-500 selection:text-white font-sans">
      <div className="max-w-3xl mx-auto p-4 md:p-8 flex flex-col min-h-screen">
        <Header />

        <main className="flex-grow flex flex-col gap-6 mt-4">
          {/* Main Input Card */}
          <div className="bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl rounded-3xl p-6 shadow-2xl">
            
            {/* Voice Selection */}
            <div className="mb-6">
              <VoiceSelector 
                selectedVoice={selectedVoice} 
                onSelect={setSelectedVoice} 
                disabled={status === TTSStatus.GENERATING || status === TTSStatus.PLAYING}
              />
            </div>

            {/* Text Input Area */}
            <div className="relative group">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type your text here in Sinhala or English..."
                className="w-full h-48 bg-slate-900/50 border border-slate-700 rounded-2xl p-4 text-lg resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all placeholder:text-slate-600 font-sans leading-relaxed"
                spellCheck={false}
                disabled={status === TTSStatus.GENERATING}
              />
              <div className="absolute bottom-3 right-3 flex gap-2">
                 {text.length > 0 && (
                  <button 
                    onClick={() => setText('')}
                    className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-red-400 rounded-lg transition-colors text-xs font-medium flex items-center gap-1 border border-slate-700"
                    title="Clear text"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Clear</span>
                  </button>
                 )}
              </div>
            </div>

            {/* Quick Prompts */}
            <div className="mt-4 flex flex-wrap gap-2">
               {SAMPLE_TEXTS.map((sample, idx) => (
                 <button
                   key={idx}
                   onClick={() => setText(sample.text)}
                   className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-xs text-slate-400 hover:bg-slate-700 hover:border-slate-600 transition-all"
                 >
                   <Globe className="w-3 h-3" />
                   {sample.label} Sample
                 </button>
               ))}
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="mt-4 p-3 bg-red-900/20 border border-red-900/50 rounded-lg text-red-200 text-sm">
                ⚠️ {errorMsg}
              </div>
            )}

            {/* Action Bar */}
            <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="w-full md:w-1/2 order-2 md:order-1">
                 <AudioVisualizer isPlaying={status === TTSStatus.PLAYING} />
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto justify-end order-1 md:order-2">
                {status === TTSStatus.PLAYING ? (
                   <button
                   onClick={stopAudio}
                   className="flex-1 md:flex-none px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-semibold shadow-lg shadow-red-500/30 transition-all flex items-center justify-center gap-2 min-w-[140px]"
                 >
                   <Square className="w-5 h-5 fill-current" />
                   Stop
                 </button>
                ) : (
                  <>
                     {audioBufferRef.current && status !== TTSStatus.GENERATING && (
                        <button
                          onClick={handleReplay}
                          className="px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2"
                          title="Replay last generation"
                        >
                          <RotateCcw className="w-5 h-5" />
                        </button>
                     )}
                    <button
                      onClick={handleGenerate}
                      disabled={!text.trim() || status === TTSStatus.GENERATING}
                      className={`
                        flex-1 md:flex-none px-8 py-3 rounded-xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 min-w-[160px]
                        ${!text.trim() || status === TTSStatus.GENERATING
                          ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/30 hover:scale-105 active:scale-95'}
                      `}
                    >
                      {status === TTSStatus.GENERATING ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Play className="w-5 h-5 fill-current" />
                          Speak
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </main>
        
        <footer className="mt-8 text-center text-slate-600 text-sm">
          <p>&copy; {new Date().getFullYear()} Katha AI. Optimized for Sinhala & English.</p>
        </footer>
      </div>
    </div>
  );
}

export default App;