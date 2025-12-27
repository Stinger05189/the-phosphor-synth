## 1. Object Management & Performance
*   **Audio Rate Rule:** Data that updates frequently (>10Hz) **MUST NOT** be kept in React State.
    *   *Bad:* `const [analyzerData, setAnalyzerData] = useState(...)` inside a loop.
    *   *Good:* Use `useRef()` for data and `requestAnimationFrame` to draw directly to Canvas.
*   **Singleton Pattern:** The `AudioEngine` is a singleton class exported as an instance.
    *   *Rule:* Never instantiate `new AudioContext()` inside a React Component.

## 2. Architecture Patterns
*   **Strict Typing:** `src/types.ts` is the Source of Truth.
    *   Enums/Unions: Use String Unions (e.g., `type Waveform = 'sine' | 'square'`) instead of numeric Enums for readability.
*   **Unidirectional Flow:**
    *   UI Input -> React State -> `useEffect` -> `audioEngine.updateParam()`.
    *   Audio Engine **never** updates React State directly (avoid circular loops).
*   **Refs for Event Listeners:** When handling global mouse events (Knobs/Sliders), use `useRef` to track values inside closures to avoid stale state.

## 3. Visual & Audio Constraints
*   **Tailwind:** Use Utility classes for layout.
*   **CSS Modules/Global:** Use `index.css` only for complex animations (CRT flicker, scanlines) that Tailwind cannot handle easily.
*   **Audio Nodes:**
    *   Always use `setValueAtTime` or Ramps. Never set `.value` directly during playback (prevents zipper noise).
    *   Cleanup: When stopping a note, disconnect nodes after the release phase is complete.

## 4. Anti-Patterns (Forbidden)
*   **"Digital" UI:** Standard HTML `<input type="range">`, `<select>`, or Scrollbars. All controls must be custom.
*   **Logic in Views:** Heavy math belongs in `audioEngine` or utility functions, not inside JSX or `useEffect`.
*   **Any usage of:** `alert()`, `jquery`, `bootstrap`, or class-based React components.