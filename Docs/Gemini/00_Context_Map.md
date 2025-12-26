# 00 Context Map: The Phosphor Synth

## 1. Hierarchy of Truth
When resolving conflicts or making architectural decisions, follow this order of precedence:
1.  **`Docs/design.md`**: The aesthetic and functional bible. If the code works but feels "digital" or "sterile," the Design Doc overrides the code.
2.  **`src/types.ts`**: The single source of truth for the Synthesizer State (SynthState, Waveforms, FilterParams).
3.  **`src/services/audioEngine.ts`**: The logic core. The Audio Context determines reality; React merely displays it.
4.  **Existing React Components**: Visual implementation details.

## 2. Directory Map & Strategy
*   **`src/services/`**: Contains `audioEngine.ts`. This is a **Singleton**. It manages the `AudioContext`. It must operate independently of React's render cycle to prevent audio glitches.
*   **`src/components/`**:
    *   *UI Controls (Knob, Slider, Switch):* These are "dumb" components. They receive values and dispatch changes. They focus heavily on mouse-event handling for skeuomorphic feel.
    *   *Visualizers (Oscilloscope, TapeDeck):* High-frequency updates. Uses `requestAnimationFrame`.
*   **`src/App.tsx`**: The main wiring board. Bridges `React State` (UI) with `AudioEngine` (Sound).
*   **`Docs/`**: Project documentation and the Gemini Context Framework.

## 3. The "Golden Rules" of Phosphor
1.  **Visual Honesty:** The Oscilloscope (`Oscilloscope.tsx`) must draw the *actual* data from the Audio Analyzer, not a fake animation.
2.  **Unidirectional Flow:**
    *   User inputs -> React State -> `useEffect` trigger -> `AudioEngine.setParams()`.
    *   *Exception:* The Oscilloscope reads directly from `AudioEngine.getAnalyser()` via a ref to bypass React state lag.
3.  **Diegetic Only:** No pop-ups, no standard browser scrollbars, no default dropdowns. Every interaction must feel like physical hardware.
4.  **Performance:** Audio processing happens in the Web Audio graph. Visual processing happens in Canvas. React only handles the "control voltage" (state parameters).