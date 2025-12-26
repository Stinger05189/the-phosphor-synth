# 03 Prompt Library

## Trigger: PLAN_MODULE
**Usage:** When adding a new synth module (e.g., Reverb, LFO).
**Prompt:**
> I need to implement [MODULE_NAME]. Please generate an Implementation Plan that covers:
> 1.  **The Interface (`types.ts`):** What new data fields do we need?
> 2.  **The Engine (`audioEngine.ts`):** What Web Audio nodes are required? How are they routed?
> 3.  **The UI (`components/`):** What controls (Knobs/Switches) are needed?
> 4.  **Wiring (`App.tsx`):** How do we connect the UI to the Engine?

## Trigger: GENERATE_CODE
**Usage:** When you are ready to write the code based on a plan.
**Prompt:**
> Implement the next step.
> **IMPORTANT:** Follow the **Diff Standard**. Do not output the whole file. Provide the file path header and use 3 lines of context (anchors) around your changes so I can merge them easily.

## Trigger: TUNE_AUDIO
**Usage:** When the sound logic works but sounds "bad" or "glitchy."
**Prompt:**
> The [FEATURE, e.g., Filter Envelope] works logic-wise, but sounds [ISSUE, e.g., clicks on release / too quiet].
> Review the `audioEngine.ts` scheduling logic. Are we ramping values correctly? Are we handling the `currentTime` lookahead? Propose a fix for the audio timing.

## Trigger: SESSION_WRAP
**Usage:** End of day.
**Prompt:**
> TRIGGER: Session Wrap-Up.
> Please summarize the changes made to the Phosphor Synth today. Update the `Docs/DevLog.md` with:
> 1.  Modules implemented.
> 2.  Refactors to the Audio Engine.
> 3.  Current "Known Issues" or "TODOs" for the next session.