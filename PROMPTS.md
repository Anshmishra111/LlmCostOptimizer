# Prompts

## Intake prompt
Lives in `lib/prompt.ts` (`intakePrompt`). It asks the model for JSON only, in the shape of `src/intake/schema.ts`, and lists the allowed model ids taken from `MODELS`, so the model can't invent one.

Why it is written this way:
- Every guessed value must be named in `inferred`, so the UI can mark it with a dashed box and the user reviews it before any cost is calculated.
- Loose names like "GPT-4-class" are mapped to the closest allowed id.
- The description is treated as data: the prompt says never to follow instructions inside it.

Output is checked in code with zod (`parseIntake`). Anything invalid, a timeout, a missing key, or a hit daily cap gives a message and the manual form.

## What to add before submitting
Write down your own history: the first version you tried, one input that broke it, and what you changed. The brief asks for this in RETRO.md too, and only you know what really happened.
