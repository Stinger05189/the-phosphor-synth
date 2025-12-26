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
    if (!this.ctx || !this.filterNode || !this.delayNode || !this.delayFeedback || !this.delayMix || !this.dryGain || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const rampTime = 0.05;

    // Filter
    // Apply some random drift if vintage mode is on
    const drift = params.isVintageMode ? (Math.random() * 20 - 10) : 0;
    this.filterNode.frequency.setTargetAtTime(Math.max(20, Math.min(22000, params.filter.cutoff + drift)), now, rampTime);
    this.filterNode.Q.setTargetAtTime(params.filter.resonance * 10, now, rampTime);

    // Delay
    this.delayNode.delayTime.setTargetAtTime(params.delay.time, now, rampTime);
    this.delayFeedback.gain.setTargetAtTime(params.delay.feedback * 0.9, now, rampTime); // Cap feedback < 1
    this.delayMix.gain.setTargetAtTime(params.delay.mix, now, rampTime);
    this.dryGain.gain.setTargetAtTime(1 - params.delay.mix, now, rampTime);

    // Master
    this.masterGain.gain.setTargetAtTime(params.masterVolume, now, rampTime);
  }

  public triggerAttack(note: string, frequency: number, params: SynthState) {
    if (!this.ctx || !this.filterNode) return;

    // Resume if suspended
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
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

    // Routing
    osc.connect(gain);
    gain.connect(this.filterNode);

    // Envelope Attack
    const now = this.ctx.currentTime;
    const { attack, decay, sustain } = params.envelope;
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + Math.max(0.005, attack)); // Min attack to avoid clicks
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, sustain), now + attack + decay);

    osc.start(now);

    this.activeVoices.set(note, { osc, gain });
  }

  public triggerRelease(note: string, params?: SynthState) {
    if (!this.ctx) return;
    
    const voice = this.activeVoices.get(note);
    if (voice) {
      const now = this.ctx.currentTime;
      const release = params ? params.envelope.release : 0.1;
      
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
      voice.gain.gain.exponentialRampToValueAtTime(0.001, now + Math.max(0.01, release));
      
      voice.osc.stop(now + release + 0.1);
      this.activeVoices.delete(note);
    }
  }

  // System Sounds (Diegetic)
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