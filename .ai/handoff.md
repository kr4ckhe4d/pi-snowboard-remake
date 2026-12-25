# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
No film code yet. The repo has the loop setup: `AGENTS.md`, `.ai/` (brief, shots, tasks, this file, decisions),
`.pi/extensions/goal-loop.ts` (session loop), `tools/film.mjs` (pictures, comparison, checks, rendering), Three.js r187
in `vendor/three/`, and the original clip taken apart in `reference/` (git-ignored, for looking and measuring only).
`tools/film.mjs` was tested with a throwaway scene that is not in the repo: all commands work, `check` took 17 s,
a full render of simple shapes with 48 samples 35 s. It stops browsers left behind by its own killed runs.

## Last session
Session 0 (human setup).

## Measured numbers
None yet.

## Rubric scores
Not reviewed yet.

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted.

## Known problems / blockers
None.

## Next step
Start **T01** in `.ai/tasks.md`.
