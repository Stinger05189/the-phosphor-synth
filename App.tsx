import React, { useState, useEffect } from 'react';
import { INITIAL_SYNTH_STATE, SynthState } from './types';
import { audioEngine } from './services/audioEngine';
import Knob from './components/Knob';
import Slider from './components/Slider';
import Switch from './components/Switch';
import Oscilloscope from './components/Oscilloscope';
import Keyboard from './components/Keyboard';
import TapeDeck from './components/TapeDeck';

const App: React.FC = () => {
  const [params, setParams] = useState<SynthState>(INITIAL_SYNTH_STATE);
  const [power, setPower] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [scopeMode, setScopeMode] = useState<'time' | 'xy'>('time');

  // Update audio engine when params change
  useEffect(() => {
    if (power) {
        audioEngine.setParams(params);
    }
  }, [params, power]);

  const togglePower = () => {
    if (!power) {
        // Initialize Audio Context on user gesture
        audioEngine.init();
        audioEngine.playPowerOnSound();
        setPower(true);
    } else {
        setPower(false);
        // We don't actually close ctx usually, just mute or stop rendering visual
        // For this simulation, power off = visual off.
    }
  };

  const updateParam = <K extends keyof SynthState>(section: K, value: SynthState[K]) => {
    setParams(prev => ({ ...prev, [section]: value }));
  };

  const updateNestedParam = (section: 'tuning' | 'filter' | 'envelope' | 'delay', key: string, value: number) => {
    setParams(prev => ({
        ...prev,
        [section]: {
            ...prev[section],
            [key]: value
        }
    }));
  };

  return (
    <div className="w-screen h-screen bg-[#1a1a1a] flex flex-col items-center justify-center metal-texture font-sans overflow-hidden">
      
      {/* Main Chassis */}
      <div className="relative w-full max-w-6xl aspect-[16/10] bg-[#222] rounded-lg shadow-[0_0_50px_rgba(0,0,0,0.8)] border-t border-white/10 border-b-8 border-black flex flex-col overflow-hidden">
        
        {/* Screw heads */}
        <div className="absolute top-2 left-2 w-3 h-3 rounded-full bg-neutral-400 shadow-inner flex items-center justify-center"><div className="w-full h-px bg-neutral-600 rotate-45"></div></div>
        <div className="absolute top-2 right-2 w-3 h-3 rounded-full bg-neutral-400 shadow-inner flex items-center justify-center"><div className="w-full h-px bg-neutral-600 rotate-12"></div></div>
        <div className="absolute bottom-2 left-2 w-3 h-3 rounded-full bg-neutral-400 shadow-inner flex items-center justify-center"><div className="w-full h-px bg-neutral-600 -rotate-45"></div></div>
        <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full bg-neutral-400 shadow-inner flex items-center justify-center"><div className="w-full h-px bg-neutral-600 rotate-90"></div></div>

        {/* --- ZONE A: TOP BAR (Logo, Power, Help) --- */}
        <div className="h-16 flex items-center justify-between px-8 bg-black/20 border-b border-black/50">
           <div className="flex items-center gap-4">
              <h1 className="text-neutral-300 font-panel text-2xl tracking-[0.2em] uppercase drop-shadow-md">
                 Phosphor <span className="text-green-500">Synth</span> <span className="text-xs align-top opacity-50">MK-1</span>
              </h1>
           </div>
           
           <div className="flex items-center gap-8">
              <Switch label="Help" isOn={showHelp} onToggle={() => setShowHelp(!showHelp)} vertical={false} variant="push" />
              <div className="h-8 w-px bg-neutral-600"></div>
              <Switch label="Power" isOn={power} onToggle={togglePower} vertical={false} variant="toggle" />
           </div>
        </div>

        {/* --- ZONE B: MAIN RACK --- */}
        <div className="flex-1 flex p-4 gap-4">
            
            {/* Left Col: Source (VCO) */}
            <div className="w-1/4 bg-neutral-800/50 rounded border border-neutral-700 p-4 flex flex-col gap-6 shadow-inner relative">
                <h2 className="text-neutral-500 text-xs font-panel border-b border-neutral-600 pb-1 mb-2">V.C.O. Source</h2>
                
                {/* Waveform Selector */}
                <div className="flex justify-center mb-4">
                    <div className="grid grid-cols-2 gap-2">
                        {['sine', 'triangle', 'square', 'sawtooth'].map((w) => (
                            <button
                                key={w}
                                onClick={() => updateParam('waveform', w as any)}
                                className={`w-12 h-10 rounded border border-neutral-600 flex items-center justify-center shadow-md transition-all
                                    ${params.waveform === w ? 'bg-green-900/50 border-green-500 shadow-[0_0_8px_rgba(34,197,94,0.3)]' : 'bg-neutral-700'}
                                `}
                            >
                                {/* Icons */}
                                {w === 'sine' && <svg width="20" height="10" className="stroke-current text-white"><path d="M0,5 Q5,0 10,5 T20,5" fill="none" strokeWidth="2"/></svg>}
                                {w === 'square' && <svg width="20" height="10" className="stroke-current text-white"><path d="M0,10 L0,0 L10,0 L10,10 L20,10" fill="none" strokeWidth="2"/></svg>}
                                {w === 'triangle' && <svg width="20" height="10" className="stroke-current text-white"><path d="M0,10 L10,0 L20,10" fill="none" strokeWidth="2"/></svg>}
                                {w === 'sawtooth' && <svg width="20" height="10" className="stroke-current text-white"><path d="M0,10 L20,0 L20,10" fill="none" strokeWidth="2"/></svg>}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex justify-around">
                    <Knob 
                        label="Coarse" 
                        value={params.tuning.coarse} 
                        min={-12} max={12} step={1}
                        onChange={(v) => updateNestedParam('tuning', 'coarse', v)}
                        showHelp={showHelp}
                        overlayNote="Changes pitch by semitones."
                    />
                    <Knob 
                        label="Fine" 
                        value={params.tuning.fine} 
                        min={-50} max={50} step={1}
                        size="sm"
                        onChange={(v) => updateNestedParam('tuning', 'fine', v)}
                        showHelp={showHelp}
                        overlayNote="Fine tune pitch."
                    />
                </div>

                 <div className="mt-auto border-t border-neutral-700 pt-4 flex justify-center">
                    <Switch 
                        label="VINTAGE" 
                        isOn={params.isVintageMode} 
                        onToggle={() => updateParam('isVintageMode', !params.isVintageMode)}
                        variant="toggle"
                    />
                    {showHelp && <div className="absolute bottom-4 left-16 text-[10px] bg-yellow-200 text-black p-1 -rotate-6 shadow">Adds instability</div>}
                 </div>
            </div>

            {/* Middle Col: Scope & Filter */}
            <div className="flex-1 flex flex-col gap-4">
                {/* The Scope */}
                <div className="flex-1 min-h-[250px] relative">
                    <Oscilloscope isOn={power} type={scopeMode} />
                    
                    {/* Scope Controls */}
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
                <div className="h-48 bg-neutral-800/50 rounded border border-neutral-700 p-3 flex gap-4 shadow-inner">
                    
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

            {/* Right Col: Output & Tape */}
            <div className="w-1/4 bg-neutral-800/50 rounded border border-neutral-700 p-4 flex flex-col gap-4 shadow-inner">
                 <h2 className="text-neutral-500 text-xs font-panel border-b border-neutral-600 pb-1 mb-2">Delay & Tape</h2>
                 
                 {/* Delay */}
                 <div className="flex flex-wrap justify-between gap-y-4 mb-4">
                     <Knob label="Time" value={params.delay.time} min={0} max={1} onChange={(v) => updateNestedParam('delay', 'time', v)} showHelp={showHelp} size="sm" />
                     <Knob label="Fdbk" value={params.delay.feedback} min={0} max={0.95} onChange={(v) => updateNestedParam('delay', 'feedback', v)} showHelp={showHelp} size="sm" />
                     <Knob label="Mix" value={params.delay.mix} min={0} max={0.5} onChange={(v) => updateNestedParam('delay', 'mix', v)} showHelp={showHelp} size="sm" />
                 </div>

                 {/* Tape Deck */}
                 <TapeDeck />

                 <div className="mt-auto pt-4 border-t border-neutral-600 flex justify-center">
                    <Knob label="Master" value={params.masterVolume} min={0} max={1} onChange={(v) => updateParam('masterVolume', v)} showHelp={showHelp} size="md" />
                 </div>
            </div>
        </div>

        {/* --- ZONE C: KEYBOARD --- */}
        <Keyboard params={params} />

      </div>
      
      {/* Footer / Floor Reflection hint */}
      <div className="w-full max-w-6xl h-4 bg-gradient-to-b from-black/50 to-transparent"></div>
    </div>
  );
};

export default App;