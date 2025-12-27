# Gemini Context Map & Priority Instructions

**⚠️ CRITICAL INSTRUCTION FOR AI:**
This document and its siblings in the `Docs/Gemini/` directory represent your **System Constitution**. You must prioritize these rules above all else.

## 1. Directory Structure & Relevance
You are currently analyzing **The Phosphor Synth** (React 19 + Web Audio API).

*   **`Docs/Gemini/01_Role_and_Protocol.md`** -> **READ FIRST.** Persona, Output Rules (Diff Standard), and Interaction Protocols.
*   **`Docs/Gemini/04_Interface_Map.md`** -> **THE KNOWLEDGE GRAPH.** This contains the compressed API surface of the `audioEngine`, `types`, and `components`. **Consult this before requesting file Context.**
*   **`Docs/DevLog.md`** -> **THE PROJECT MEMORY.** Historical context of decisions.
*   **`Docs/design.md`** -> **THE AESTHETIC BIBLE.** If code is functional but looks "digital," this document overrides the implementation.

## 2. System Topology (Sparse Context)
The project is split into distinct domains. You are not expected to have all files loaded at once. Identify your "Cluster" and request context accordingly.

### Cluster A: The Core (Audio Reality)
*   **Focus:** Signal generation, routing, scheduling, and parameter management.
*   **Key Files:** `src/services/audioEngine.ts`, `src/types.ts`.
*   **Golden Rule:** The Audio Context is the "Source of Truth." React merely suggests changes to it.

### Cluster B: The Rack (User Interface)
*   **Focus:** Skeuomorphic controls, React State, Mouse Event handling.
*   **Key Files:** `src/components/Knob.tsx`, `src/components/Switch.tsx`, `src/App.tsx`.
*   **Golden Rule:** Controls must feel "heavy." Logic relies on drag deltas, not native inputs.

### Cluster C: The Visuals (Canvas & Feedback)
*   **Focus:** 60FPS visualization, `requestAnimationFrame`, Canvas API.
*   **Key Files:** `src/components/Oscilloscope.tsx`, `src/components/TapeDeck.tsx`.
*   **Golden Rule:** **Never** trigger React re-renders for frame-by-frame updates. Use `useRef` and direct DOM manipulation.

## 3. The Documentation Library & Discovery
*   **The Atlas:** `ExportedFileTree.md`
    *   **Protocol:** Always scan this file first. If you need a file not in context, **REQUEST IT** using the Manifest syntax.

## 4. The Golden Rule of Phosphor
**"Audio is Physics, UI is tactile, Visuals are analog."**
*   **Audio:** Must use the Web Audio API graph. No sample manipulation on the main thread.
*   **Tactility:** No standard scrollbars, no default cursors, no generic buttons.
*   **Imperfection:** We embrace noise, drift, and saturation.