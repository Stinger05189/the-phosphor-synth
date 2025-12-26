import React from 'react';
import { audioEngine } from '../services/audioEngine';

interface SwitchProps {
  label: string;
  isOn: boolean;
  onToggle: () => void;
  variant?: 'toggle' | 'push'; // toggle = lever, push = button
  vertical?: boolean;
}

const Switch: React.FC<SwitchProps> = ({ label, isOn, onToggle, variant = 'toggle', vertical = true }) => {
  
  const handleClick = () => {
    audioEngine.playClickSound();
    onToggle();
  };

  return (
    <div className={`flex ${vertical ? 'flex-col' : 'flex-row items-center gap-2'} items-center justify-center`}>
      <span className="text-neutral-400 font-panel text-[9px] uppercase tracking-wider mb-2">{label}</span>
      
      <button 
        onClick={handleClick}
        className="relative group focus:outline-none"
      >
        {variant === 'toggle' ? (
           // Toggle Switch Graphic
           <div className="w-8 h-14 bg-neutral-900 rounded-md border border-neutral-700 shadow-inner flex items-center justify-center relative">
              <div className="absolute inset-0 bg-black/20 pointer-events-none"></div>
              {/* The Lever */}
              <div 
                className={`w-6 h-8 bg-gradient-to-b from-neutral-200 to-neutral-400 rounded shadow-md transition-all duration-100 ease-out border border-neutral-500
                ${isOn ? '-translate-y-2 bg-neutral-100' : 'translate-y-2 bg-neutral-400 grayscale'}
                `}
              >
                  {/* Highlight */}
                  <div className="w-full h-[1px] bg-white/50 mt-1"></div>
              </div>
           </div>
        ) : (
           // Push Button Graphic
           <div 
            className={`w-10 h-10 rounded-sm border-2 shadow-lg transition-transform active:scale-95 flex items-center justify-center
            ${isOn ? 'border-red-900 bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.6)]' : 'border-neutral-600 bg-neutral-800'}
            `}
           >
              {isOn && <div className="w-2 h-2 bg-red-200 rounded-full blur-[1px]"></div>}
           </div>
        )}
      </button>

      {/* Status LED for Toggles */}
      {variant === 'toggle' && (
        <div className={`mt-2 w-2 h-2 rounded-full border border-black transition-all duration-300 ${isOn ? 'bg-green-500 shadow-[0_0_5px_#22c55e]' : 'bg-green-900'}`}></div>
      )}
    </div>
  );
};

export default Switch;