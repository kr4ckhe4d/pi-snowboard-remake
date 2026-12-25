# Decisions

One line each: date, task, decision, why. Append only.

- 2026-12-25 setup: one task per pi session, handoff through `.ai/handoff.md`: keeps each session's context small and the state on disk.
- 2026-12-25 setup: one library of models, one set per shot: the original is not one consistent world (sizes and trees change between shots).
- 2026-12-25 setup: film look by averaging many shifted drawings per picture, not by screen-space effects: tested, gives depth of field, motion blur and soft shadows without ghost edges from about 40 drawings on.
- 2026-12-25 setup: limits of `check` measured on the original itself: shifted by 2% it scores colour 5, shifted by 2% and 8% darker 9, flat blocks in the right colours 13, a wrong shot 19; so the average must be <= 10.
- 2026-12-25 setup: own music, because the original's melody may be protected; only its timing is given.
