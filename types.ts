// Path: src/types.ts

export type Waveform = 'sine' | 'square' | 'triangle' | 'sawtooth';
export type NoiseType = 'white' | 'pink';
export type LfoTarget = 'off' | 'pitch' | 'cutoff';

// [MODIFICATION: New Track & Transport Interfaces]
export interface TrackState {
  id: number;
  hasAudio: boolean;
  isArmed: boolean; // Ready to record?
  isMuted: boolean;
  isSolo: boolean;
  volume: number; // 0-1
  pan: number;    // -1 to 1
}

export interface TransportState {
  isPlaying: boolean;
  isRecording: boolean;
  tapeTime: number; // Current playhead position in seconds
}

export interface EnvelopeParams {
  attack: number;
  decay: number;
  sustain: number;
  release: number;
}

// [MODIFICATION: Added SourceMix, Noise, and Lfo interfaces]
export interface SourceMixParams {
  oscVolume: number;   // 0-1
  noiseVolume: number; // 0-1
}

export interface NoiseParams {
  type: NoiseType;
}

export interface LfoParams {
  waveform: Waveform;
  frequency: number;
  depth: number;
  target: LfoTarget;
}

export interface FilterParams {
  cutoff: number; // Hz
  resonance: number; // Q
}

export interface DelayParams {
  time: number; // seconds
  feedback: number; // 0-1
  mix: number; // 0-1
}

export interface SynthState {
  waveform: Waveform;
  sourceMix: SourceMixParams;
  noise: NoiseParams;
  lfo: LfoParams;
  
  // [MODIFICATION: Added 4-Track State]
  transport: TransportState;
  tracks: TrackState[];

  tuning: {
    coarse: number; // semitones
    fine: number; // cents
  };
  filter: FilterParams;
  envelope: EnvelopeParams;
  delay: DelayParams;
  masterVolume: number;
  isVintageMode: boolean;
  isDroneMode: boolean;
}

export const INITIAL_SYNTH_STATE: SynthState = {
  waveform: 'sawtooth',
  sourceMix: { oscVolume: 1.0, noiseVolume: 0.0 },
  noise: { type: 'white' },
  lfo: { waveform: 'triangle', frequency: 2, depth: 0.0, target: 'off' },
  
  // [MODIFICATION: Initializing Tape Machine]
  transport: { isPlaying: false, isRecording: false, tapeTime: 0 },
  tracks: [0, 1, 2, 3].map(id => ({
    id,
    hasAudio: false,
    isArmed: id === 0, // Default Track 1 armed
    isMuted: false,
    isSolo: false,
    volume: 0.8,
    pan: 0, // Center
  })),

  isDroneMode: false,
  tuning: { coarse: 0, fine: 0 },
  filter: { cutoff: 2000, resonance: 1 },
  envelope: { attack: 0.01, decay: 0.2, sustain: 0.5, release: 0.5 },
  delay: { time: 0.3, feedback: 0.3, mix: 0.2 },
  masterVolume: 0.7,
  isVintageMode: false,
};