// Path: src/types.ts

export type Waveform = 'sine' | 'square' | 'triangle' | 'sawtooth';
export type NoiseType = 'white' | 'pink'; // Pink noise added for organic textures
export type LfoTarget = 'off' | 'pitch' | 'cutoff';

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
  frequency: number; // 0.1 - 20 Hz
  depth: number;     // 0-1 (Intensity)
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
  // [MODIFICATION: Inserted new modules]
  sourceMix: SourceMixParams;
  noise: NoiseParams;
  lfo: LfoParams;
  
  tuning: {
    coarse: number; // semitones
    fine: number; // cents
  };
  filter: FilterParams;
  envelope: EnvelopeParams;
  delay: DelayParams;
  masterVolume: number;
  isVintageMode: boolean;
  isDroneMode: boolean; // New Trigger Logic
}

export const INITIAL_SYNTH_STATE: SynthState = {
  waveform: 'sawtooth',
  // [MODIFICATION: Initializing new modules]
  sourceMix: { oscVolume: 1.0, noiseVolume: 0.0 },
  noise: { type: 'white' },
  lfo: { waveform: 'triangle', frequency: 2, depth: 0.0, target: 'off' },
  isDroneMode: false,

  tuning: { coarse: 0, fine: 0 },
  filter: { cutoff: 2000, resonance: 1 },
  envelope: { attack: 0.01, decay: 0.2, sustain: 0.5, release: 0.5 },
  delay: { time: 0.3, feedback: 0.3, mix: 0.2 },
  masterVolume: 0.7,
  isVintageMode: false,
};