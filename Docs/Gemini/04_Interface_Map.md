# ! READING GUIDE: API SUMMARY !
This document is a compressed representation of the codebase. Consult this to understand `types`, `audioEngine`, and `components` without loading full files.

## 1. Global Types (`src/types.ts`)
> **Waveform** = `'sine' | 'square' | 'triangle' | 'sawtooth'`
> **SynthState**
*   `waveform`: Waveform
*   `tuning`: { coarse: number, fine: number }
*   `filter`: { cutoff: number, resonance: number }
*   `envelope`: { attack: number, decay: number, sustain: number, release: number }
*   `delay`: { time: number, feedback: number, mix: number }
*   `masterVolume`: number
*   `isVintageMode`: boolean

## 2. Audio Engine (`src/services/audioEngine.ts`)
> **Class AudioEngine** (Singleton instance exported as `audioEngine`)
*   `init()`: void -- Resume/Create Context. Setup nodes.
*   `getContext()`: AudioContext | null
*   `getAnalyser()`: AnalyserNode | null
*   `getRecordStream()`: MediaStream | null
*   `setParams(params: SynthState)`: void -- Ramps all AudioParams to match state.
*   `triggerAttack(note: string, freq: number, params: SynthState)`: void -- Start Oscillator & Envelope.
*   `triggerRelease(note: string, params?: SynthState)`: void -- Stop Oscillator & Envelope.
*   `playPowerOnSound()`: void -- Diegetic startup FX.
*   `playClickSound()`: void -- Diegetic switch FX.

## 3. Components (Props)
> **Knob** (`src/components/Knob.tsx`)
*   `label`: string
*   `value`: number
*   `min`: number, `max`: number, `step`: number
*   `onChange`: (val: number) => void
*   `size`: 'sm' | 'md' | 'lg'
*   `showHelp`: boolean, `overlayNote`?: string

> **Slider** (`src/components/Slider.tsx`)
*   `label`: string
*   `value`: number (0-1 usually)
*   `onChange`: (val: number) => void
*   `showHelp`: boolean, `overlayNote`?: string

> **Switch** (`src/components/Switch.tsx`)
*   `label`: string
*   `isOn`: boolean
*   `onToggle`: () => void
*   `variant`: 'toggle' | 'push'
*   `vertical`: boolean

> **Oscilloscope** (`src/components/Oscilloscope.tsx`)
*   `isOn`: boolean
*   `type`: 'time' | 'xy'

> **Keyboard** (`src/components/Keyboard.tsx`)
*   `params`: SynthState

> **TapeDeck** (`src/components/TapeDeck.tsx`)
*   *No Props* (Internal state + AudioEngine Access)