export interface VoiceOption {
  id: string;
  name: string;
  gender: 'Male' | 'Female';
}

export interface HistoryItem {
  id: string;
  text: string;
  timestamp: number;
  audioData: string; // Base64 encoded raw PCM
  voice: string;
}

export enum TTSStatus {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  PLAYING = 'PLAYING',
  ERROR = 'ERROR'
}