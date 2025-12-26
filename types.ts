export type Waveform = 'sine' | 'square' | 'triangle' | 'sawtooth';

export interface EnvelopeParams {
  attack: number;
  decay: number;
  sustain: number;
  release: number;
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
  tuning: {
    coarse: number; // semitones
    fine: number; // cents
  };
  filter: FilterParams;
  envelope: EnvelopeParams;
  delay: DelayParams;
  masterVolume: number;
  isVintageMode: boolean;
}

export const INITIAL_SYNTH_STATE: SynthState = {
  waveform: 'sawtooth',
  tuning: { coarse: 0, fine: 0 },
  filter: { cutoff: 2000, resonance: 1 },
  envelope: { attack: 0.01, decay: 0.2, sustain: 0.5, release: 0.5 },
  delay: { time: 0.3, feedback: 0.3, mix: 0.2 },
  masterVolume: 0.7,
  isVintageMode: false,
};