import React, { useState, useEffect, useRef } from 'react';

interface KnobProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  size?: 'sm' | 'md' | 'lg';
  overlayNote?: string;
  showHelp: boolean;
  unit?: string;
}

const Knob: React.FC<KnobProps> = ({ 
  label, 
  value, 
  min, 
  max, 
  step = 0.01, 
  onChange, 
  size = 'md',
  overlayNote,
  showHelp,
  unit = ''
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef<number>(0);
  const startValueRef = useRef<number>(0);

  // Normalize value to 0-1 range for rotation
  // Map value to -135deg to +135deg (total 270deg)
  const percent = (value - min) / (max - min);
  const rotation = -135 + (percent * 270);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    startYRef.current = e.clientY;
    startValueRef.current = value;
    document.body.style.cursor = 'ns-resize';
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      
      const deltaY = startYRef.current - e.clientY;
      // Sensitivity: 200 pixels for full range
      const range = max - min;
      const deltaValue = (deltaY / 200) * range;
      
      let newValue = startValueRef.current + deltaValue;
      newValue = Math.max(min, Math.min(max, newValue));
      
      // Snap to step
      if (step) {
        newValue = Math.round(newValue / step) * step;
      }
      
      onChange(newValue);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.body.style.cursor = 'default';
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, max, min, onChange, step]);

  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
  };

  const indicatorSize = {
    sm: 'h-1.5 w-0.5',
    md: 'h-2.5 w-1',
    lg: 'h-4 w-1.5',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-2 relative group">
      {/* Label */}
      <span className="text-neutral-400 font-panel text-[10px] uppercase tracking-widest select-none drop-shadow-md">
        {label}
      </span>

      {/* Knob Body */}
      <div 
        className={`relative rounded-full shadow-xl bg-gradient-to-br from-neutral-700 to-neutral-900 border border-neutral-800 ${sizeClasses[size]} cursor-ns-resize flex items-center justify-center active:scale-95 transition-transform duration-75`}
        onMouseDown={handleMouseDown}
        style={{
          boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.1), 0 5px 10px rgba(0,0,0,0.5)'
        }}
      >
        {/* Grip Texture */}
        <div className="absolute inset-0 rounded-full opacity-30" 
             style={{ 
               background: 'repeating-conic-gradient(#333 0deg, #333 10deg, #111 10deg, #111 20deg)' 
             }}
        />
        
        {/* Top Cap */}
        <div className="absolute inset-[10%] rounded-full bg-neutral-800 border border-neutral-600/50 shadow-inner flex items-center justify-center">
            {/* Indicator */}
            <div 
                className="absolute top-1 left-1/2 -translate-x-1/2 h-full w-full pointer-events-none"
                style={{ transform: `rotate(${rotation}deg)` }}
            >
                <div className={`absolute top-[10%] left-1/2 -translate-x-1/2 bg-orange-500 rounded-full shadow-[0_0_5px_rgba(249,115,22,0.8)] ${indicatorSize[size]}`}></div>
            </div>
        </div>
      </div>

      {/* Digital readout tooltip on hover/drag */}
      <div className={`absolute -bottom-6 bg-black/80 text-green-500 font-lcd text-xs px-1 border border-green-500/20 rounded pointer-events-none transition-opacity ${isDragging || 'group-hover:opacity-100 opacity-0'}`}>
        {value.toFixed(step < 1 ? 2 : 0)}{unit}
      </div>

      {/* Help Note */}
      {showHelp && overlayNote && (
        <div className="absolute z-50 -top-8 -right-12 w-24 bg-yellow-200 text-black text-[10px] p-2 shadow-lg -rotate-3 font-handwritten leading-tight border border-yellow-300/50">
          {overlayNote}
        </div>
      )}
    </div>
  );
};

export default Knob;