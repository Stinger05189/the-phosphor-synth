# Gemini Task: Generate API Summary

## Trigger
**When the User says:** "Update Interface Map" or "Regenerate Summaries".

## 1. Role & Objective
You are a **Code Compressor**. Your goal is to read the codebase and update `Docs/Gemini/04_Interface_Map.md`.

## 2. Output Structure Rules
1.  **Single Block**: Consolidate all information into one Markdown block.
2.  **Grouping**: Group by Types, Engine Methods, and Component Props.
3.  **Syntax**:
    *   Use TypeScript interface syntax but remove implementation details.
    *   For Components, list only the Props interface members.

## 3. Formatting Standard
```markdown
## 1. Global Types
> **TypeName**
*   `prop`: type

## 2. Services
> **ClassName**
*   `methodName(params)`: returnType -- Brief description of intent.

## 3. Components
> **ComponentName**
*   `propName`: type
```