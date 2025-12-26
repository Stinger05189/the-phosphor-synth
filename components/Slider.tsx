import React, { useRef, useState, useEffect } from 'react';

interface SliderProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  showHelp: boolean;
  overlayNote?: string;
}

const Slider: React.FC<SliderProps> = ({ label, value, onChange, showHelp, overlayNote }) => {
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const updateValue = (clientY: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const height = rect.height;
    const y = Math.max(0, Math.min(height, clientY - rect.top));
    // Invert because slider goes UP for higher value
    const percent = 1 - (y / height);
    onChange(percent);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    updateValue(e.clientY);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      updateValue(e.clientY);
    };
    const handleMouseUp = () => {
      setIsDragging(false);
    };
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div className="flex flex-col items-center gap-2 h-40 relative">
       {/* Label */}
       <span className="text-neutral-500 font-panel text-[10px] uppercase">{label}</span>
       
       {/* Track */}
       <div 
         ref={trackRef}
         className="w-4 flex-1 bg-black rounded-full border border-neutral-700 shadow-inner relative cursor-pointer"
         onMouseDown={handleMouseDown}
       >
          {/* Tick marks */}
          <div className="absolute inset-0 flex flex-col justify-between py-2 pointer-events-none opacity-20">
             {[...Array(5)].map((_, i) => (
               <div key={i} className="w-full h-px bg-white"></div>
             ))}
          </div>

          {/* Thumb */}
          <div 
            className="absolute left-1/2 -translate-x-1/2 w-8 h-5 bg-neutral-300 rounded shadow-[0_2px_4px_rgba(0,0,0,0.5)] border-t border-white"
            style={{ 
               bottom: `${value * 100}%`,
               marginBottom: '-10px' // Center thumb on value
            }}
          >
             <div className="w-full h-full bg-gradient-to-b from-neutral-200 to-neutral-400 rounded relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[1px] bg-red-600"></div>
             </div>
          </div>
       </div>

       {/* Help Note */}
       {showHelp && overlayNote && (
        <div className="absolute z-50 top-10 -left-16 w-24 bg-yellow-200 text-black text-[10px] p-2 shadow-lg rotate-2 font-handwritten leading-tight">
          {overlayNote}
        </div>
      )}
    </div>
  );
};

export default Slider;