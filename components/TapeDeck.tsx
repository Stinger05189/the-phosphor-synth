import React, { useState, useEffect, useRef } from 'react';
import { audioEngine } from '../services/audioEngine';

const TapeDeck: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [tapeCount, setTapeCount] = useState(0);
  const [hasRecording, setHasRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number>();

  const startRecording = () => {
    const stream = audioEngine.getRecordStream();
    if (!stream) return;

    mediaRecorderRef.current = new MediaRecorder(stream);
    chunksRef.current = [];

    mediaRecorderRef.current.ondataavailable = (e) => {
      chunksRef.current.push(e.data);
    };

    mediaRecorderRef.current.onstop = () => {
      setHasRecording(true);
    };

    mediaRecorderRef.current.start();
    setIsRecording(true);
    audioEngine.playClickSound(); // Mechanical click

    // Counter
    timerRef.current = window.setInterval(() => {
      setTapeCount(c => c + 1);
    }, 100);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      audioEngine.playClickSound(); // Mechanical click
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const eject = () => {
    audioEngine.playClickSound();
    if (chunksRef.current.length === 0) return;

    const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    document.body.appendChild(a);
    a.style.display = 'none';
    a.href = url;
    const date = new Date().toISOString().slice(0, 10);
    a.download = `PHOSPHOR_TAPE_${date}.webm`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    // Reset
    setTapeCount(0);
    setHasRecording(false);
    chunksRef.current = [];
  };

  return (
    <div className="bg-neutral-800 p-4 rounded border-2 border-neutral-700 shadow-xl flex flex-col items-center gap-4">
      {/* Tape Window */}
      <div className="w-full h-24 bg-neutral-900 rounded border-4 border-neutral-600 shadow-inner relative overflow-hidden flex items-center justify-center">
        {/* Cassette Graphic */}
        <div className="w-[90%] h-[80%] bg-neutral-200 rounded flex items-center justify-between px-4 relative shadow-md">
           {/* Left Reel */}
           <div className={`w-12 h-12 rounded-full border-4 border-white bg-neutral-800 flex items-center justify-center ${isRecording ? 'animate-spin' : ''}`} style={{ animationDuration: '2s' }}>
             <div className="w-2 h-2 bg-white rounded-full"></div>
             <div className="absolute w-12 h-1 bg-transparent border-l-2 border-r-2 border-white transform rotate-45"></div>
           </div>
           
           {/* Window */}
           <div className="w-20 h-10 bg-neutral-800/20 border border-neutral-400/50"></div>

           {/* Right Reel */}
           <div className={`w-12 h-12 rounded-full border-4 border-white bg-neutral-800 flex items-center justify-center ${isRecording ? 'animate-spin' : ''}`} style={{ animationDuration: '2s' }}>
             <div className="w-2 h-2 bg-white rounded-full"></div>
             <div className="absolute w-12 h-1 bg-transparent border-l-2 border-r-2 border-white transform rotate-45"></div>
           </div>
           
           <div className="absolute bottom-1 left-0 w-full text-center text-[8px] text-black font-bold tracking-widest uppercase">
             High Fidelity 60
           </div>
        </div>
      </div>

      {/* Counter */}
      <div className="bg-black border border-neutral-600 px-2 py-1 rounded">
        <span className="font-lcd text-red-600 text-xl tracking-widest">
            {tapeCount.toString().padStart(3, '0')}
        </span>
      </div>

      {/* Controls */}
      <div className="flex gap-2">
         <button 
           onClick={startRecording}
           disabled={isRecording}
           className={`w-12 h-8 rounded shadow flex items-center justify-center border-b-4 active:border-b-0 active:translate-y-1 transition-all
             ${isRecording ? 'bg-red-700 border-red-900' : 'bg-neutral-300 border-neutral-400 hover:bg-neutral-200'}
           `}
         >
           <div className="w-3 h-3 bg-red-600 rounded-full"></div>
         </button>
         
         <button 
           onClick={stopRecording}
           className="w-12 h-8 bg-neutral-300 border-neutral-400 border-b-4 rounded shadow flex items-center justify-center hover:bg-neutral-200 active:border-b-0 active:translate-y-1 transition-all"
         >
           <div className="w-3 h-3 bg-neutral-800"></div>
         </button>
         
         <button 
           onClick={eject}
           disabled={!hasRecording && !isRecording} // Can eject while recording? No.
           className="w-12 h-8 bg-neutral-300 border-neutral-400 border-b-4 rounded shadow flex items-center justify-center hover:bg-neutral-200 active:border-b-0 active:translate-y-1 transition-all group"
         >
           <span className="text-[10px] font-bold uppercase group-hover:text-blue-600">Eject</span>
         </button>
      </div>
    </div>
  );
};

export default TapeDeck;