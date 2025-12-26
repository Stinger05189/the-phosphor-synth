import React, { useEffect, useState } from 'react';
import { audioEngine } from '../services/audioEngine';
import { SynthState } from '../types';

interface KeyboardProps {
  params: SynthState;
}

const NOTES = [
  { note: 'C', freq: 261.63, key: 'a', black: false },
  { note: 'C#', freq: 277.18, key: 'w', black: true },
  { note: 'D', freq: 293.66, key: 's', black: false },
  { note: 'D#', freq: 311.13, key: 'e', black: true },
  { note: 'E', freq: 329.63, key: 'd', black: false },
  { note: 'F', freq: 349.23, key: 'f', black: false },
  { note: 'F#', freq: 369.99, key: 't', black: true },
  { note: 'G', freq: 392.00, key: 'g', black: false },
  { note: 'G#', freq: 415.30, key: 'y', black: true },
  { note: 'A', freq: 440.00, key: 'h', black: false },
  { note: 'A#', freq: 466.16, key: 'u', black: true },
  { note: 'B', freq: 493.88, key: 'j', black: false },
  { note: 'C2', freq: 523.25, key: 'k', black: false },
];

const Keyboard: React.FC<KeyboardProps> = ({ params }) => {
  const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());

  const playNote = (note: string, freq: number) => {
    if (activeKeys.has(note)) return;
    setActiveKeys(prev => new Set(prev).add(note));
    audioEngine.triggerAttack(note, freq, params);
  };

  const stopNote = (note: string) => {
    setActiveKeys(prev => {
      const next = new Set(prev);
      next.delete(note);
      return next;
    });
    audioEngine.triggerRelease(note, params);
  };

  // Keyboard binding
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const mapped = NOTES.find(n => n.key === e.key.toLowerCase());
      if (mapped) {
        playNote(mapped.note, mapped.freq);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const mapped = NOTES.find(n => n.key === e.key.toLowerCase());
      if (mapped) {
        stopNote(mapped.note);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [params]); // Re-bind if params change? Actually audio engine reads current params when triggered, but we pass params to triggerAttack.
  // Optimization: Ideally triggerAttack doesn't need params passed if engine stored them, but passing ensures sync.
  // To avoid listener recreation, we can use a ref for params in the parent or engine. 
  // For now, let's just depend on params, it's fine for small app.

  return (
    <div className="w-full h-32 bg-neutral-900 border-t-4 border-neutral-700 flex justify-center relative p-4 shadow-[inset_0_10px_20px_rgba(0,0,0,0.8)]">
        {/* Keybed */}
        <div className="relative flex">
            {NOTES.map((n) => {
                if (n.black) return null; // Render whites first then blacks absolutely
                const isActive = activeKeys.has(n.note);
                return (
                    <div 
                        key={n.note}
                        onMouseDown={() => playNote(n.note, n.freq)}
                        onMouseUp={() => stopNote(n.note)}
                        onMouseLeave={() => stopNote(n.note)}
                        className={`w-12 h-full border-r border-neutral-300 rounded-b-md relative active:bg-neutral-200 transition-colors cursor-pointer shadow-[inset_0_-5px_10px_rgba(0,0,0,0.1)] 
                        ${isActive ? 'bg-neutral-200 h-[98%] translate-y-[2px]' : 'bg-[#FFFFF0]'}`}
                    >
                       <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-neutral-400 text-xs font-bold">{n.key.toUpperCase()}</span>
                    </div>
                )
            })}
            
            {/* Render Black Keys */}
            {NOTES.map((n, i) => {
                if (!n.black) return null;
                // Position calculation is rough but works for standard octave
                // C=0, C# is between 0 and 1.
                // We need to find the previous white key index.
                const whiteIndex = NOTES.slice(0, i).filter(x => !x.black).length;
                const leftPos = (whiteIndex * 48) - 14; // 48 is w-12 (3rem)
                
                const isActive = activeKeys.has(n.note);

                return (
                    <div
                        key={n.note}
                        onMouseDown={() => playNote(n.note, n.freq)}
                        onMouseUp={() => stopNote(n.note)}
                        onMouseLeave={() => stopNote(n.note)}
                        className={`absolute w-7 h-20 rounded-b-sm border-x border-b border-black z-10 cursor-pointer
                        ${isActive ? 'bg-neutral-800 shadow-none' : 'bg-black shadow-[2px_2px_5px_rgba(0,0,0,0.5)]'}
                        `}
                        style={{ left: `${leftPos}px` }}
                    >
                         <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-neutral-600 text-[10px] font-bold">{n.key.toUpperCase()}</span>
                    </div>
                )
            })}
        </div>
    </div>
  );
};

export default Keyboard;