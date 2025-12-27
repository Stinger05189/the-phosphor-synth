// Path: src/components/MultitrackConsole.tsx

import React, { useRef } from 'react';
import { TrackState, TransportState } from '../types';
import Knob from './Knob';
import { audioEngine } from '../services/audioEngine';

interface MultitrackConsoleProps {
  tracks: TrackState[];
  transport: TransportState;
  onTrackChange: (id: number, key: keyof TrackState, value: any) => void;
  onTransportChange: (key: keyof TransportState, value: any) => void;
}

const MultitrackConsole: React.FC<MultitrackConsoleProps> = ({ 
  tracks, 
  transport, 
  onTrackChange,
  onTransportChange 
}) => {
  const faderRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handleRecordToggle = async () => {
    if (transport.isRecording) {
      const armedTrack = tracks.find(t => t.isArmed);
      if (armedTrack) {
          await audioEngine.transportRecordStop(armedTrack.id);
          onTrackChange(armedTrack.id, 'hasAudio', true);
      }
      onTransportChange('isRecording', false);
      onTransportChange('isPlaying', false);
      audioEngine.transportStop();
    } else {
      if (!transport.isPlaying) {
          audioEngine.transportPlay(0);
          onTransportChange('isPlaying', true);
      }
      audioEngine.transportRecordStart();
      onTransportChange('isRecording', true);
    }
  };

  const handlePlayToggle = () => {
    if (transport.isPlaying) {
      onTransportChange('isPlaying', false);
      audioEngine.transportStop();
      if (transport.isRecording) handleRecordToggle();
    } else {
      onTransportChange('isPlaying', true);
      audioEngine.transportPlay(0);
    }
  };

  // Custom Fader Logic (Replaces Input Range)
  const handleFaderMouseDown = (e: React.MouseEvent, trackId: number) => {
    e.preventDefault();
    const trackEl = faderRefs.current[trackId];
    if (!trackEl) return;

    const updateVolume = (clientY: number) => {
        const rect = trackEl.getBoundingClientRect();
        const height = rect.height;
        // Calculate 0-1 based on bottom-up
        const relativeY = Math.max(0, Math.min(height, rect.bottom - clientY));
        const newVal = relativeY / height;
        onTrackChange(trackId, 'volume', newVal);
    };

    updateVolume(e.clientY); // Initial click jump

    const handleMouseMove = (mv: MouseEvent) => {
        updateVolume(mv.clientY);
    };

    const handleMouseUp = () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div className="w-full bg-neutral-800 rounded-lg border-2 border-neutral-700 p-2 shadow-inner flex flex-col gap-2">
       
       {/* TRACK STRIPS */}
       <div className="flex justify-between gap-1 mb-2">
          {tracks.map((track, i) => (
             <div key={track.id} className="flex-1 bg-neutral-900 border border-neutral-700 rounded p-1 flex flex-col items-center gap-2 relative">
                
                <span className="text-[8px] text-neutral-500 font-bold font-panel">TRK {track.id + 1}</span>
                <div className={`w-2 h-2 rounded-full ${track.hasAudio ? 'bg-green-500 shadow-[0_0_5px_#22c55e]' : 'bg-neutral-700'}`}></div>

                <button 
                   onClick={() => onTrackChange(track.id, 'isArmed', !track.isArmed)}
                   className={`w-full h-6 rounded flex items-center justify-center text-[9px] font-bold border transition-colors
                     ${track.isArmed ? 'bg-red-900/50 border-red-500 text-red-500 animate-pulse' : 'bg-neutral-800 border-neutral-600 text-neutral-500'}
                   `}
                >
                   ARM
                </button>

                <div className="flex gap-1 w-full">
                    <button 
                        onClick={() => onTrackChange(track.id, 'isMuted', !track.isMuted)}
                        className={`flex-1 h-5 text-[8px] rounded border ${track.isMuted ? 'bg-yellow-600 border-yellow-400 text-black' : 'bg-neutral-800 border-neutral-600 text-neutral-400'}`}
                    >
                        M
                    </button>
                    <button 
                        onClick={() => onTrackChange(track.id, 'isSolo', !track.isSolo)}
                        className={`flex-1 h-5 text-[8px] rounded border ${track.isSolo ? 'bg-green-600 border-green-400 text-black' : 'bg-neutral-800 border-neutral-600 text-neutral-400'}`}
                    >
                        S
                    </button>
                </div>

                <Knob 
                    label="Pan" 
                    value={track.pan} 
                    min={-1} max={1} 
                    onChange={(v) => onTrackChange(track.id, 'pan', v)} 
                    showHelp={false} 
                    size="sm" 
                />

                <div 
                    ref={el => faderRefs.current[i] = el}
                    className="h-20 w-8 bg-black rounded border border-neutral-700 relative cursor-ns-resize"
                    onMouseDown={(e) => handleFaderMouseDown(e, track.id)}
                >
                     {/* Track Lines */}
                     <div className="absolute inset-0 flex flex-col justify-between py-2 px-2 opacity-20 pointer-events-none">
                         {[...Array(5)].map((_, i) => <div key={i} className="w-full h-px bg-white"></div>)}
                     </div>

                     {/* Fill Level */}
                     <div 
                        className="absolute bottom-0 w-full bg-neutral-600/30 pointer-events-none" 
                        style={{ height: `${track.volume * 100}%` }}
                     ></div>
                     
                     {/* Fader Cap */}
                     <div 
                        className="absolute left-0 w-full h-3 bg-neutral-300 border-y border-white shadow-[0_2px_4px_rgba(0,0,0,0.5)] pointer-events-none"
                        style={{ 
                            bottom: `${track.volume * 100}%`,
                            marginBottom: '-6px' // Center cap
                        }}
                     >
                         <div className="w-full h-px bg-red-500 mt-[5px]"></div>
                     </div>
                </div>
                
                {/* Clear Button */}
                <button 
                    onClick={() => {
                        audioEngine.clearTrack(track.id);
                        onTrackChange(track.id, 'hasAudio', false);
                    }}
                    className="text-[8px] text-red-900 hover:text-red-500 mt-1"
                >
                    CLR
                </button>
             </div>
          ))}
       </div>

       {/* TRANSPORT */}
       <div className="flex bg-black rounded border border-neutral-600 p-2 justify-center gap-4 items-center">
            <button 
                onClick={() => {
                    audioEngine.transportStop();
                    onTransportChange('isPlaying', false);
                    onTransportChange('isRecording', false);
                }}
                className="w-10 h-8 bg-neutral-700 rounded border-b-4 border-neutral-900 hover:bg-neutral-600 active:border-b-0 active:translate-y-1 flex items-center justify-center group"
            >
                <div className="w-0 h-0 border-r-[8px] border-r-neutral-300 border-y-[6px] border-y-transparent"></div>
                <div className="w-0 h-0 border-r-[8px] border-r-neutral-300 border-y-[6px] border-y-transparent -ml-1"></div>
            </button>

            <button 
                onClick={handlePlayToggle}
                className={`w-14 h-10 rounded border-b-4 active:border-b-0 active:translate-y-1 flex items-center justify-center transition-colors
                  ${transport.isPlaying ? 'bg-green-600 border-green-900 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-neutral-300 border-neutral-500'}
                `}
            >
                <div className={`w-0 h-0 border-l-[12px] border-y-[8px] border-y-transparent ${transport.isPlaying ? 'border-l-white' : 'border-l-neutral-800'}`}></div>
            </button>

            <button 
                onClick={handleRecordToggle}
                className={`w-10 h-10 rounded-full border-4 active:scale-95 flex items-center justify-center transition-all
                  ${transport.isRecording ? 'bg-red-600 border-red-900 shadow-[0_0_15px_rgba(220,38,38,0.8)]' : 'bg-neutral-300 border-neutral-400'}
                `}
            >
                <div className={`w-3 h-3 rounded-full ${transport.isRecording ? 'bg-white' : 'bg-red-600'}`}></div>
            </button>
       </div>

    </div>
  );
};

export default MultitrackConsole;