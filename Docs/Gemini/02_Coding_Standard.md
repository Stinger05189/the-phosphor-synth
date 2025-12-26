# 02 Coding Standard: Phosphor Synth

## 1. Tech Stack
*   **Language:** TypeScript (Strict Mode).
*   **Framework:** React 19 (Hooks-based).
*   **Build:** Vite.
*   **Styling:** Tailwind CSS + Custom CSS for CRT effects/Animations.
*   **Audio:** Native Web Audio API (No external synth libraries like Tone.js unless explicitly authorized).

## 2. Audio Engine Patterns
*   **Singleton Access:** The `audioEngine` instance is exported directly. Do not wrap it in a React Context unless necessary for specific lifecycle management.
*   **Param Scheduling:** Use `setValueAtTime`, `linearRampToValueAtTime`, or `exponentialRampToValueAtTime`. Never set `.value` directly during playback to avoid "zipper noise."
*   **Clean Up:** While the synth is a single page, ensure `useEffect` hooks in visualizers (Oscilloscope) cancel their `requestAnimationFrame` on unmount.

## 3. Component Patterns
*   **Knobs/Sliders:** Must handle `onMouseDown`, `window.addEventListener('mousemove')`, and `window.addEventListener('mouseup')` for drag behavior. Do not rely on HTML5 Drag and Drop API.
*   **Math:** Use explicit normalized ranges (0.0 to 1.0) for internal component logic, then map to specific audio ranges (e.g., 20Hz - 20kHz) at the output stage or parent.

## 4. Naming Conventions
*   **Files:** PascalCase for Components (`TapeDeck.tsx`), camelCase for logic (`audioEngine.ts`).
*   **Audio Nodes:** Suffix with `Node` (e.g., `filterNode`, `gainNode`) to distinguish from React state values.
*   **Interfaces:** No `I` prefix. Just `SynthState`, `FilterParams`.

## 5. Anti-Patterns (Forbidden)
*   **Digital UI:** `alert()`, `confirm()`, standard `<select>` inputs.
*   **Audio in Render:** Creating `new AudioContext()` or `new OscillatorNode()` inside a React Component body (must be in `useEffect` or the external service).
*   **Magic Numbers:** Frequency ranges and gain values should be defined as constants or calculated via helper functions if complex.