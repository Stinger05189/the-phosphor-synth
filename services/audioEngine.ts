// Path: src/services/audioEngine.ts

import { SynthState, Waveform } from '../types';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delayMix: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  
  // [MODIFICATION: New Modules]
  private lfoOsc: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private pitchModNode: GainNode | null = null; // Bus for LFO -> Voice Pitch

  private noiseBuffer: AudioBuffer | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null; // Volume Mix
  private noiseGate: GainNode | null = null; // Envelope/Gate for noise

  // Active oscillators
  private activeVoices: Map<string, { osc: OscillatorNode; gain: GainNode }> = new Map();
  private recordStreamDest: MediaStreamAudioDestinationNode | null = null;

  public init() {
    if (this.ctx) return;
    
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioContextClass();
    
    // Create Nodes
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-24, this.ctx.currentTime);
    this.compressor.knee.setValueAtTime(30, this.ctx.currentTime);
    this.compressor.ratio.setValueAtTime(12, this.ctx.currentTime);
    this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
    this.compressor.release.setValueAtTime(0.25, this.ctx.currentTime);

    this.masterGain = this.ctx.createGain();
    this.analyser = this.ctx.createAnalyser();
    this.filterNode = this.ctx.createBiquadFilter();
    
    // [MODIFICATION: Initialize LFO and Noise Graph]
    this.lfoOsc = this.ctx.createOscillator();
    this.lfoGain = this.ctx.createGain();
    this.pitchModNode = this.ctx.createGain();
    this.lfoOsc.start(); // LFO runs forever
    this.lfoOsc.connect(this.lfoGain);

    // Noise Graph (Source -> Gain(Vol) -> Gate -> Filter)
    this.noiseGain = this.ctx.createGain();
    this.noiseGate = this.ctx.createGain();
    this.noiseGate.gain.value = 0; // Start silent
    this.noiseGain.connect(this.noiseGate);
    this.noiseGate.connect(this.filterNode);

    // Generate White Noise Buffer (5 seconds loop)
    const bufferSize = this.ctx.sampleRate * 5;
    this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    this.startNoiseSource();

    // Delay Loop
    this.delayNode = this.ctx.createDelay(2.0);
    this.delayFeedback = this.ctx.createGain();
    this.delayMix = this.ctx.createGain();
    this.dryGain = this.ctx.createGain();

    // Node Configuration
    this.analyser.fftSize = 2048;
    this.filterNode.type = 'lowpass';
    
    // Recording
    this.recordStreamDest = this.ctx.createMediaStreamDestination();

    // Graph Connections
    // Voices -> Filter
    // Filter -> DryGain -> Master
    // Filter -> Delay -> Feedback -> Delay
    // Delay -> DelayMix -> Master
    
    // Connect Filter to Mix Split
    this.filterNode.connect(this.dryGain);
    this.filterNode.connect(this.delayNode);

    // Delay Loop
    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    this.delayNode.connect(this.delayMix);

    // Summing to Master
    this.dryGain.connect(this.masterGain);
    this.delayMix.connect(this.masterGain);

    // Master Chain
    this.masterGain.connect(this.compressor);
    this.compressor.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
    
    // Connect for recording
    this.analyser.connect(this.recordStreamDest);
  }

  // [MODIFICATION: Helper to restart noise loop if it stops]
  private startNoiseSource() {
    if (!this.ctx || !this.noiseBuffer) return;
    // Stop old if exists
    try { this.noiseSource?.stop(); } catch(e) {}
    
    this.noiseSource = this.ctx.createBufferSource();
    this.noiseSource.buffer = this.noiseBuffer;
    this.noiseSource.loop = true;
    // Only connect if we have the gain ready
    if (this.noiseGain) {
        this.noiseSource.connect(this.noiseGain);
    }
    this.noiseSource.start();
  }

  public getContext() {
    return this.ctx;
  }

  public getAnalyser() {
    return this.analyser;
  }

  public getRecordStream() {
    return this.recordStreamDest?.stream;
  }

  public setParams(params: SynthState) {
    if (!this.ctx || !this.filterNode || !this.lfoOsc || !this.lfoGain || !this.pitchModNode) return;

    const now = this.ctx.currentTime;
    const rampTime = 0.05;

    // [MODIFICATION: LFO Logic]
    this.lfoOsc.type = params.lfo.waveform;
    this.lfoOsc.frequency.setTargetAtTime(params.lfo.frequency, now, rampTime);
    
    // Scale LFO Depth based on target
    const depth = params.lfo.depth;
    let gainValue = 0;

    // Disconnect LFO from Filter (Pitch is handled via pitchModNode bus)
    try { this.lfoGain.disconnect(this.filterNode.frequency); } catch (e) {}

    if (params.lfo.target === 'pitch') {
        // Pitch modulation depth (in cents). Max ~1200 cents (1 octave)
        gainValue = depth * 1200; 
    } else if (params.lfo.target === 'cutoff') {
        // Filter modulation depth (in Hz). Max ~5000Hz
        gainValue = depth * 5000;
        this.lfoGain.connect(this.filterNode.frequency);
    }

    this.lfoGain.gain.setTargetAtTime(gainValue, now, rampTime);

    // [MODIFICATION: Mixer Logic]
    if (this.noiseGain) {
        // Simple "Pink" noise approximation by lowering gain? 
        // Real pink noise needs a filter, for Phase 1 we just adjust level.
        const noiseLevel = params.sourceMix.noiseVolume * 0.5; // Tame the noise a bit
        this.noiseGain.gain.setTargetAtTime(noiseLevel, now, rampTime);
    }
    
    // Note: oscVolume is applied per-voice in triggerAttack, but we should update active voices?
    // For simplicity, we only apply oscVolume on attack, or we'd need a global OscBus.
    // Let's stick to per-voice for now.

    // Filter
    // Apply some random drift if vintage mode is on
    const drift = params.isVintageMode ? (Math.random() * 20 - 10) : 0;
    this.filterNode.frequency.setTargetAtTime(Math.max(20, Math.min(22000, params.filter.cutoff + drift)), now, rampTime);
    this.filterNode.Q.setTargetAtTime(params.filter.resonance * 10, now, rampTime);

    // Delay
    this.delayNode!.delayTime.setTargetAtTime(params.delay.time, now, rampTime);
    this.delayFeedback!.gain.setTargetAtTime(params.delay.feedback * 0.9, now, rampTime); 
    this.delayMix!.gain.setTargetAtTime(params.delay.mix, now, rampTime);
    this.dryGain!.gain.setTargetAtTime(1 - params.delay.mix, now, rampTime);

    // Master
    this.masterGain!.gain.setTargetAtTime(params.masterVolume, now, rampTime);

    // [MODIFICATION: Drone Logic]
    // If we switch TO drone mode, we need to open the Noise Gate if it's closed
    if (params.isDroneMode && this.noiseGate) {
        this.noiseGate.gain.setTargetAtTime(1, now, 0.1);
    } else if (!params.isDroneMode && this.activeVoices.size === 0 && this.noiseGate) {
        // If switching OFF drone and no keys pressed, silence noise
        this.noiseGate.gain.setTargetAtTime(0, now, 0.5);
    }
  }

  public triggerAttack(note: string, frequency: number, params: SynthState) {
    if (!this.ctx || !this.filterNode || !this.pitchModNode) return;

    // Resume if suspended
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    // [MODIFICATION: Open Noise Gate (Paraphonic)]
    if (this.noiseGate) {
        this.noiseGate.gain.cancelScheduledValues(this.ctx.currentTime);
        this.noiseGate.gain.setTargetAtTime(1, this.ctx.currentTime, params.envelope.attack);
    }

    // Stop existing voice for this note to prevent buildup
    this.triggerRelease(note);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = params.waveform;

    // Pitch
    const detune = params.tuning.coarse * 100 + params.tuning.fine;
    const vintageDrift = params.isVintageMode ? (Math.random() * 10 - 5) : 0;
    osc.frequency.value = frequency;
    osc.detune.value = detune + vintageDrift;

    // [MODIFICATION: Connect LFO Pitch Bus]
    // This allows the global LFO to modulate this specific voice
    this.pitchModNode.connect(osc.detune);

    // Routing
    osc.connect(gain);
    gain.connect(this.filterNode);

    // Envelope Attack
    const now = this.ctx.currentTime;
    const { attack, decay, sustain } = params.envelope;
    
    // [MODIFICATION: Apply Source Mixer Volume to Oscillator]
    const peakGain = params.sourceMix.oscVolume;

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + Math.max(0.005, attack)); 
    
    // [MODIFICATION: Drone Sustain Logic]
    // If Drone Mode is ON, we ignore the decay/sustain setting and hold at Peak
    if (params.isDroneMode) {
        gain.gain.setTargetAtTime(peakGain, now + attack, 0.1);
    } else {
        gain.gain.exponentialRampToValueAtTime(Math.max(0.001, sustain * peakGain), now + attack + decay);
    }

    osc.start(now);

    this.activeVoices.set(note, { osc, gain });
  }

  public triggerRelease(note: string, params?: SynthState) {
    if (!this.ctx) return;
    
    // [MODIFICATION: Drone Logic]
    // If Drone Mode is ON, we IGNORE release commands. The sound plays forever.
    if (params && params.isDroneMode) return;

    const voice = this.activeVoices.get(note);
    if (voice) {
      const now = this.ctx.currentTime;
      const release = params ? params.envelope.release : 0.1;
      
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
      voice.gain.gain.exponentialRampToValueAtTime(0.001, now + Math.max(0.01, release));
      
      voice.osc.stop(now + release + 0.1);
      // Clean up LFO connection
      if (this.pitchModNode) {
        try { this.pitchModNode.disconnect(voice.osc.detune); } catch(e) {}
      }
      
      this.activeVoices.delete(note);
    }

    // [MODIFICATION: Close Noise Gate if no voices left]
    if (this.activeVoices.size === 0 && this.noiseGate && (!params || !params.isDroneMode)) {
        const release = params ? params.envelope.release : 0.5;
        this.noiseGate.gain.setTargetAtTime(0, this.ctx.currentTime, release);
    }
  }

  public playPowerOnSound() {
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.frequency.setValueAtTime(50, now);
    osc.frequency.exponentialRampToValueAtTime(15000, now + 2);
    
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(now);
    osc.stop(now + 2);
  }

  public playClickSound() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = 100;
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }
}

export const audioEngine = new AudioEngine();