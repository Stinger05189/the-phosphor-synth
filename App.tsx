// Path: src/App.tsx

import React, { useState, useEffect } from 'react';
import { INITIAL_SYNTH_STATE, SynthState, LfoTarget, NoiseType, TrackState, TransportState } from './types';
import { audioEngine } from './services/audioEngine';
import Knob from './components/Knob';
import Slider from './components/Slider';
import Switch from './components/Switch';
import Oscilloscope from './components/Oscilloscope';
import Keyboard from './components/Keyboard';
import MultitrackConsole from './components/MultitrackConsole';

const App: React.FC = () => {
  const [params, setParams] = useState<SynthState>(INITIAL_SYNTH_STATE);
  const [power, setPower] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [scopeMode, setScopeMode] = useState<'time' | 'xy'>('time');

  useEffect(() => {
    if (power) {
        audioEngine.setParams(params);
    }
  }, [params, power]);

  const togglePower = () => {
    if (!power) {
        audioEngine.init();
        audioEngine.playPowerOnSound();
        setPower(true);
    } else {
        setPower(false);
    }
  };

  const updateParam = <K extends keyof SynthState>(section: K, value: SynthState[K]) => {
    setParams(prev => ({ ...prev, [section]: value }));
  };

  const updateNestedParam = (section: any, key: string, value: any) => {
    setParams(prev => ({
        ...prev,
        [section]: {
            ...prev[section as keyof SynthState] as any,
            [key]: value
        }
    }));
  };

  // [MODIFICATION: Handlers for Multitrack]
  const handleTrackChange = (id: number, key: keyof TrackState, value: any) => {
    setParams(prev => ({
        ...prev,
        tracks: prev.tracks.map(t => {
            if (t.id !== id) return t;
            
            // Logic: Only one track armed at a time?
            if (key === 'isArmed' && value === true) {
                 // Disarm others if we want strict behavior, or allow multi-arm?
                 // Let's force single arm for simplicity in Phase 1
            }
            return { ...t, [key]: value };
        }).map(t => {
            // If we armed 'id', disarm others
            if (key === 'isArmed' && value === true && t.id !== id) {
                return { ...t, isArmed: false };
            }
            return t;
        })
    }));
  };

  const handleTransportChange = (key: keyof TransportState, value: any) => {
    setParams(prev => ({
        ...prev,
        transport: { ...prev.transport, [key]: value }
    }));
  };

  const handleTrig = (on: boolean) => {
    if (on) audioEngine.triggerAttack('C3', 261.63, params);
    else audioEngine.triggerRelease('C3', params);
  };

  return (
    <div className="w-screen h-screen bg-[#1a1a1a] flex flex-col items-center justify-center metal-texture font-sans overflow-hidden">
      
      {/* Main Chassis */}
      <div className="relative w-full max-w-7xl h-auto max-h-[98vh] bg-[#222] rounded-lg shadow-[0_0_50px_rgba(0,0,0,0.8)] border-t border-white/10 border-b-8 border-black flex flex-col">
        
        {/* Screw heads */}
        <div className="absolute top-2 left-2 w-3 h-3 rounded-full bg-neutral-400 shadow-inner flex items-center justify-center"><div className="w-full h-px bg-neutral-600 rotate-45"></div></div>
        <div className="absolute top-2 right-2 w-3 h-3 rounded-full bg-neutral-400 shadow-inner flex items-center justify-center"><div className="w-full h-px bg-neutral-600 rotate-12"></div></div>
        <div className="absolute bottom-2 left-2 w-3 h-3 rounded-full bg-neutral-400 shadow-inner flex items-center justify-center"><div className="w-full h-px bg-neutral-600 -rotate-45"></div></div>
        <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full bg-neutral-400 shadow-inner flex items-center justify-center"><div className="w-full h-px bg-neutral-600 rotate-90"></div></div>

        {/* --- ZONE A: TOP BAR --- */}
        {/* ... [Top Bar] ... */}
        <div className="h-16 flex-none flex items-center justify-between px-8 bg-black/20 border-b border-black/50">
           <div className="flex items-center gap-4">
              <h1 className="text-neutral-300 font-panel text-2xl tracking-[0.2em] uppercase drop-shadow-md">
                 Phosphor <span className="text-green-500">Lab</span> <span className="text-xs align-top opacity-50">MK-2</span>
              </h1>
           </div>
           
           <div className="flex items-center gap-8">
              <Switch label="Help" isOn={showHelp} onToggle={() => setShowHelp(!showHelp)} vertical={false} variant="push" />
              <div className="h-8 w-px bg-neutral-600"></div>
              <Switch label="Power" isOn={power} onToggle={togglePower} vertical={false} variant="toggle" />
           </div>
        </div>

        {/* --- ZONE B: MAIN RACK --- */}
        <div className="flex-1 flex p-4 gap-4 min-h-0">
            
            {/* Left Col */}
            <div className="w-1/4 bg-neutral-800/50 rounded border border-neutral-700 p-4 flex flex-col gap-4 shadow-inner relative overflow-y-auto custom-scrollbar">
                {/* ... Content ... */}
                {/* 1. OSCILLATOR SOURCE */}
                <div className="border-b border-neutral-600 pb-4">
                    <h2 className="text-neutral-500 text-xs font-panel mb-2">Signal Source</h2>
                    
                    <div className="grid grid-cols-4 gap-1 mb-4">
                        {['sine', 'triangle', 'square', 'sawtooth'].map((w) => (
                            <button
                                key={w}
                                onClick={() => updateParam('waveform', w as any)}
                                className={`h-8 rounded border border-neutral-600 flex items-center justify-center shadow-sm transition-all
                                    ${params.waveform === w ? 'bg-green-900/50 border-green-500 shadow-[0_0_8px_rgba(34,197,94,0.3)]' : 'bg-neutral-700'}
                                `}
                            >
                                {w === 'sine' && <svg width="12" height="8" className="stroke-current text-white"><path d="M0,4 Q3,0 6,4 T12,4" fill="none" strokeWidth="1.5"/></svg>}
                                {w === 'square' && <svg width="12" height="8" className="stroke-current text-white"><path d="M0,8 L0,0 L6,0 L6,8 L12,8" fill="none" strokeWidth="1.5"/></svg>}
                                {w === 'triangle' && <svg width="12" height="8" className="stroke-current text-white"><path d="M0,8 L6,0 L12,8" fill="none" strokeWidth="1.5"/></svg>}
                                {w === 'sawtooth' && <svg width="12" height="8" className="stroke-current text-white"><path d="M0,8 L12,0 L12,8" fill="none" strokeWidth="1.5"/></svg>}
                            </button>
                        ))}
                    </div>

                    <div className="flex justify-around mb-4">
                        <Knob label="Coarse" value={params.tuning.coarse} min={-24} max={24} step={1} onChange={(v) => updateNestedParam('tuning', 'coarse', v)} showHelp={showHelp} size="sm" />
                        <Knob label="Fine" value={params.tuning.fine} min={-50} max={50} step={1} size="sm" onChange={(v) => updateNestedParam('tuning', 'fine', v)} showHelp={showHelp} />
                    </div>
                </div>

                {/* 2. MIXER (VCO + NOISE) */}
                <div className="border-b border-neutral-600 pb-4">
                    <h2 className="text-neutral-500 text-xs font-panel mb-2">Mixer</h2>
                    <div className="flex justify-between items-end">
                        <Slider label="VCO" value={params.sourceMix.oscVolume} onChange={(v) => updateNestedParam('sourceMix', 'oscVolume', v)} showHelp={showHelp} overlayNote="Oscillator Level" />
                        <Slider label="NOISE" value={params.sourceMix.noiseVolume} onChange={(v) => updateNestedParam('sourceMix', 'noiseVolume', v)} showHelp={showHelp} overlayNote="Noise Generator Level" />
                        
                        <div className="flex flex-col gap-2 items-center pb-2">
                             <span className="text-[8px] text-neutral-500 font-panel">COLOR</span>
                             <button onClick={() => updateNestedParam('noise', 'type', 'white')} className={`text-[9px] w-10 ${params.noise.type === 'white' ? 'text-green-400 font-bold' : 'text-neutral-600'}`}>WHITE</button>
                             <button onClick={() => updateNestedParam('noise', 'type', 'pink')} className={`text-[9px] w-10 ${params.noise.type === 'pink' ? 'text-green-400 font-bold' : 'text-neutral-600'}`}>PINK</button>
                        </div>
                    </div>
                </div>

                {/* 3. LFO MODULATOR */}
                <div className="flex-1">
                    <h2 className="text-neutral-500 text-xs font-panel mb-2 flex justify-between">
                        <span>L.F.O.</span>
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" style={{ animationDuration: `${1/params.lfo.frequency}s` }}></div>
                    </h2>
                    
                    <div className="flex flex-wrap gap-4 justify-center">
                        <Knob label="Rate" value={params.lfo.frequency} min={0.1} max={20} step={0.1} onChange={(v) => updateNestedParam('lfo', 'frequency', v)} showHelp={showHelp} size="sm" unit="Hz" />
                        <Knob label="Depth" value={params.lfo.depth} min={0} max={1} onChange={(v) => updateNestedParam('lfo', 'depth', v)} showHelp={showHelp} size="sm" />
                    </div>

                    <div className="mt-4 flex flex-col gap-2">
                         <span className="text-[8px] text-neutral-500 font-panel text-center">TARGET</span>
                         <div className="flex justify-center gap-1">
                            {['off', 'pitch', 'cutoff'].map((t) => (
                                <button
                                    key={t}
                                    onClick={() => updateNestedParam('lfo', 'target', t)}
                                    className={`px-2 py-1 text-[9px] border border-neutral-600 rounded uppercase
                                        ${params.lfo.target === t ? 'bg-green-900 text-green-400 border-green-500' : 'bg-neutral-800 text-neutral-500'}
                                    `}
                                >
                                    {t}
                                </button>
                            ))}
                         </div>
                    </div>
                </div>
            </div>

            {/* Middle Col: Scope & Filter */}
            <div className="flex-1 flex flex-col gap-4">
                {/* The Scope */}
                <div className="flex-1 min-h-[250px] relative">
                    <Oscilloscope isOn={power} type={scopeMode} />
                    
                    <div className="absolute bottom-4 right-4 flex gap-2 z-30">
                        <button 
                            onClick={() => setScopeMode(scopeMode === 'time' ? 'xy' : 'time')} 
                            className="bg-neutral-800 text-green-500 text-[10px] px-2 py-1 border border-green-900 rounded font-lcd hover:bg-neutral-700"
                        >
                            MODE: {scopeMode.toUpperCase()}
                        </button>
                    </div>
                </div>

                {/* Filter & Envelope Rack */}
                <div className="h-48 flex-none bg-neutral-800/50 rounded border border-neutral-700 p-3 flex gap-4 shadow-inner">
                    
                    {/* Filter */}
                    <div className="w-1/3 border-r border-neutral-700 pr-4 flex flex-col items-center justify-center gap-2 relative">
                         <h2 className="text-neutral-500 text-xs font-panel absolute top-0 left-0">V.C.F.</h2>
                         <div className="flex gap-4 items-end">
                            <Knob 
                                label="Cutoff" 
                                value={params.filter.cutoff} 
                                min={20} max={10000} 
                                size="lg"
                                onChange={(v) => updateNestedParam('filter', 'cutoff', v)}
                                showHelp={showHelp}
                                overlayNote="Big Knob. Removes high frequencies."
                                unit="Hz"
                            />
                            <Knob 
                                label="Res" 
                                value={params.filter.resonance} 
                                min={0} max={20} 
                                size="sm"
                                onChange={(v) => updateNestedParam('filter', 'resonance', v)}
                                showHelp={showHelp}
                                overlayNote="Makes it scream."
                            />
                         </div>
                    </div>

                    {/* ADSR */}
                    <div className="flex-1 flex flex-col relative pl-2">
                        <h2 className="text-neutral-500 text-xs font-panel absolute top-0 left-0">Envelope</h2>
                        <div className="flex justify-between items-end h-full px-4 pb-2">
                            <Slider label="A" value={params.envelope.attack} onChange={(v) => updateNestedParam('envelope', 'attack', v)} showHelp={showHelp} overlayNote="Fade in speed"/>
                            <Slider label="D" value={params.envelope.decay} onChange={(v) => updateNestedParam('envelope', 'decay', v)} showHelp={showHelp} />
                            <Slider label="S" value={params.envelope.sustain} onChange={(v) => updateNestedParam('envelope', 'sustain', v)} showHelp={showHelp} />
                            <Slider label="R" value={params.envelope.release} onChange={(v) => updateNestedParam('envelope', 'release', v)} showHelp={showHelp} overlayNote="Fade out time"/>
                        </div>
                    </div>

                </div>
            </div>

            {/* Right Col */}
            <div className="w-1/4 bg-neutral-800/50 rounded border border-neutral-700 p-4 flex flex-col gap-4 shadow-inner">
                 <h2 className="text-neutral-500 text-xs font-panel border-b border-neutral-600 pb-1 mb-2">Effects & Record</h2>
                 
                 <div className="flex flex-wrap justify-between gap-y-2 mb-2">
                     <Knob label="Time" value={params.delay.time} min={0} max={1} onChange={(v) => updateNestedParam('delay', 'time', v)} showHelp={showHelp} size="sm" />
                     <Knob label="Fdbk" value={params.delay.feedback} min={0} max={0.95} onChange={(v) => updateNestedParam('delay', 'feedback', v)} showHelp={showHelp} size="sm" />
                     <Knob label="Mix" value={params.delay.mix} min={0} max={0.5} onChange={(v) => updateNestedParam('delay', 'mix', v)} showHelp={showHelp} size="sm" />
                 </div>

                 <MultitrackConsole 
                    tracks={params.tracks}
                    transport={params.transport}
                    onTrackChange={handleTrackChange}
                    onTransportChange={handleTransportChange}
                 />

                 <div className="mt-auto pt-4 border-t border-neutral-600 flex justify-center flex-col gap-4 items-center">
                    <Switch 
                        label="VINTAGE" 
                        isOn={params.isVintageMode} 
                        onToggle={() => updateParam('isVintageMode', !params.isVintageMode)}
                        variant="toggle"
                    />
                    <Knob label="Master" value={params.masterVolume} min={0} max={1} onChange={(v) => updateParam('masterVolume', v)} showHelp={showHelp} size="md" />
                 </div>
            </div>
        </div>

        {/* --- ZONE C: KEYBOARD --- */}
        <div className="relative flex-none">
             <Keyboard params={params} />
             <div className="absolute top-0 right-0 h-full w-48 bg-neutral-800 border-l border-neutral-600 p-2 flex items-center justify-around shadow-[-10px_0_20px_rgba(0,0,0,0.5)] z-20">
                <Switch 
                    label="DRONE" 
                    isOn={params.isDroneMode} 
                    onToggle={() => updateParam('isDroneMode', !params.isDroneMode)} 
                    variant="toggle" 
                />
                
                <div className="flex flex-col items-center gap-2">
                     <span className="text-neutral-500 font-panel text-[9px]">TRIG</span>
                     <button 
                        onMouseDown={() => handleTrig(true)}
                        onMouseUp={() => handleTrig(false)}
                        onMouseLeave={() => handleTrig(false)}
                        className="w-12 h-12 bg-red-800 rounded-full border-4 border-red-950 shadow-lg active:scale-95 active:shadow-inner active:bg-red-700 flex items-center justify-center"
                     >
                        <div className="w-8 h-8 rounded-full border border-red-500/20 bg-gradient-to-br from-red-600 to-red-900"></div>
                     </button>
                </div>
             </div>
        </div>

      </div>
      
      {/* Footer */}
      <div className="w-full max-w-6xl h-4 bg-gradient-to-b from-black/50 to-transparent"></div>
    </div>
  );
};

export default App;