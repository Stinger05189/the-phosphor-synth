## TRIGGER: Generate Implementation Plan
**Use when:** Starting a new Feature (e.g., "Add Reverb Module").

> Based on our architecture and the goal of **[INSERT GOAL]**, please generate a **Master Implementation Plan**.
>
> **Constraints:**
> 1. **No Code Snippets:** Focus strictly on structural logic and data flow.
> 2. **Type-First:** Start by defining the changes to `types.ts`.
> 3. **Module Scoped:** Break into logical steps (Engine -> UI -> Wiring).
>
> **Required Format:**
> *   **Overview:** High-level summary.
> *   **Step 1: The Contract:** Changes to `types.ts`.
> *   **Step 2: The Engine:** Web Audio graph changes (`audioEngine.ts`).
> *   **Step 3: The UI:** New Components or visual changes.
> *   **Validation:** How to verify (audio vs visual).

---

## TRIGGER: Generate Code (The Diff Output)
**Use when:** You have agreed on a plan and are ready to paste into VS Code.

> We are proceeding with **[INSERT STEP NAME]**. Please generate the TypeScript/React code changes.
>
> **STRICT OUTPUT RULES:**
> 1. **Anchors:** You MUST provide 3 lines of unchanged code context before and after every edit.
> 2. **File Paths:** First line of every block must be `// Path: src/...`
> 3. **Skeleton Strategy:** Do NOT elide function signatures or component definitions. Keep the container, modify the body.
> 4. **No Noise:** No "Updated this" comments.
>
> **Strategy:**
> *   If creating a new file: Provide the Full File.
> *   If editing an existing file: Provide **Surgical Snippets** with Anchors.

---

## TRIGGER: Architecture Review
**Use when:** You want to sanity check a complex idea.

> I am planning to implement **[INSERT CONCEPT]**.
>
> Please review this concept against our **Phosphor Synth Architecture**:
> 1. **Audio Rate:** Will this cause React re-render loops?
> 2. **Performance:** Is this too heavy for the Main Thread? (Should it be an AudioWorklet?)
> 3. **Diegetic Check:** Does this UI feel physical/analog?
>
> Provide a "Risk Analysis" and a "Recommended Structure".

---

## TRIGGER: Session Wrap-Up (Log It)
**Use when:** You have finished a task.

> Task complete. Please generate a **DevLog Entry** for `Docs/DevLog.md`.
>
> **Requirements:**
> 1.  **Session Goal:** Brief summary.
> 2.  **Steps Taken:** Bullet points of files created/modified.
> 3.  **Learnings:** (Most Important) List any audio glitches fixed, performance bottlenecks found, or React gotchas.
> 4.  **Next Steps:** What should we tackle next?