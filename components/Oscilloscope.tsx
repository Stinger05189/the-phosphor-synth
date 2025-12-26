import React, { useRef, useEffect } from 'react';
import { audioEngine } from '../services/audioEngine';

interface OscilloscopeProps {
  isOn: boolean;
  type: 'time' | 'xy'; // Time domain or Lissajous (XY)
}

const Oscilloscope: React.FC<OscilloscopeProps> = ({ isOn, type }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const analyser = audioEngine.getAnalyser();
    
    if (!ctx || !analyser) return;

    // Resize handling
    const resize = () => {
        canvas.width = containerRef.current!.clientWidth;
        canvas.height = containerRef.current!.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    let animationId: number;

    const draw = () => {
      animationId = requestAnimationFrame(draw);
      
      const width = canvas.width;
      const height = canvas.height;

      // 1. Fade out (persistence effect)
      ctx.fillStyle = 'rgba(5, 5, 5, 0.2)'; // Adjust alpha for trail length
      ctx.fillRect(0, 0, width, height);

      // Draw Grid (Graticule)
      ctx.strokeStyle = 'rgba(57, 255, 20, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      // Verticals
      for(let i=1; i<10; i++) {
          const x = (width / 10) * i;
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
      }
      // Horizontals
      for(let i=1; i<8; i++) {
          const y = (height / 8) * i;
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
      }
      ctx.stroke();

      if (!isOn) {
          // Draw just a faint dot in center if off but powered
          return;
      }

      analyser.getByteTimeDomainData(dataArray);

      // 2. Draw Waveform
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#39FF14'; // P3 Phosphor Green
      ctx.shadowBlur = 4;
      ctx.shadowColor = '#39FF14';
      ctx.beginPath();

      if (type === 'time') {
          const sliceWidth = width * 1.0 / bufferLength;
          let x = 0;

          for (let i = 0; i < bufferLength; i++) {
            const v = dataArray[i] / 128.0;
            const y = v * height / 2;

            if (i === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }

            x += sliceWidth;
          }
      } else {
          // XY Mode (Mocking it by using phase shifted data for Y)
          // Real XY requires two channels, we'll fake it with a delay
          const offset = Math.floor(bufferLength / 4);
          for (let i = 0; i < bufferLength - offset; i++) {
              const vX = dataArray[i] / 128.0;
              const vY = dataArray[i + offset] / 128.0;
              
              const x = vX * width / 2; // scale might need tweak
              const y = vY * height / 2; // scale might need tweak
              
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
          }
      }

      ctx.stroke();
      
      // Reset shadow for next frame
      ctx.shadowBlur = 0;
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, [isOn, type]);

  return (
    <div ref={containerRef} className="relative w-full h-full bg-[#050505] overflow-hidden rounded-lg border-4 border-neutral-800 shadow-[inset_0_0_20px_rgba(0,0,0,1)]">
        {/* Glass Reflection/Gloss */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none z-10 rounded-lg"></div>
        {/* Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_50%,black_100%)] pointer-events-none z-10"></div>
        
        <canvas ref={canvasRef} className="absolute inset-0 z-0 opacity-90 mix-blend-screen" />
        
        {/* CRT Scanline Overlay defined in global CSS */}
        <div className="absolute inset-0 scanlines z-20 opacity-30 pointer-events-none"></div>
    </div>
  );
};

export default Oscilloscope;