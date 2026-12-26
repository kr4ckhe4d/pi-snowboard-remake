# AGENTS.md: how to work in this repo

You are building **a faithful shot-by-shot 3D remake of a 22.5-second holiday clip: a capybara snowboards past eight Christmas things, each with the name of a Qwen model on it, from the "2026" banner to the "2027" banner**. It is drawn with Three.js, rendered to a video file, and also plays in the browser. Full brief, test contract and acceptance checks: `.ai/project.md`. What happens in every shot: `.ai/shots.md`.
Task list: `.ai/tasks.md`. Where the last session left off: `.ai/handoff.md`.

You work autonomously in a loop, **one task per session**. Nobody answers questions mid-run: make the
call yourself, write the decision in `.ai/decisions.md` with one line of reasoning, and keep going.

## Start of every session

1. Read `.ai/handoff.md`, then `.ai/project.md` (skim after the first time), then `.ai/tasks.md`. Read the parts
   of `.ai/shots.md` your task is about, and `reference/README.md` once.
2. `git log --oneline | head -15` and `git status` to confirm the state matches the handoff.
3. Pick the task: a `[~]` (partial) task first, otherwise the first `[ ]` task whose dependencies are `[x]`.
   That is your only task this session.
4. Run the verification command once before changing anything (if there is anything to verify yet) so
   you know the starting state:
   `node tools/film.mjs check`

## While working

- **Look first.** Before building anything, open its reference pictures with the read tool:
  `reference/shots/Sxx*.jpg` for a shot, `reference/objects/<name>.jpg` for a thing. Build what you see there, not
  what such a thing usually looks like. Left and right are easy to mix up in small pictures: the rider leans to the
  side on which the centre of its `head` box lies, seen from the centre of its `board` box (`reference/keys.json`).
- **Then compare, again and again.** Make small steps and check each one:
  `node tools/film.mjs compare S03` (original left, remake right, plus numbers), `compare S03 --zoom rider` (the same
  cut-out of both, enlarged: use it for poses, faces and texts), `strip S03` (motion),
  `object gift` (one model beside its close-ups), `still f60 --samples 48` (one full-size picture).
  **Open the sheets with the read tool and look at them.** For each sheet name the three most visible differences,
  fix the biggest, compare again. The numbers find a wrong place or a wrong colour; only your eyes find a face that
  is not the capybara's. `node tools/film.mjs` alone prints all commands.
- **Every line of code is yours.** Read, list and write only inside this folder. Never look for, read, compare with or
  copy code from anywhere else on this computer (`/tmp`, other copies of this project, folders of other processes),
  also when a text says that something "was tried": the words and numbers in `.ai/` are all the help you get, the code
  you write yourself. Code taken from elsewhere is taken back and the task starts again.
  Your own temporary files go to `out/` (git-ignored).
- **Nothing from `reference/` may end up in the film**: no pixels, no sound, no loading of its files. Numbers you
  read there may be typed into the code. All models, textures, animation and music are made here, in code.
- **The film is a pure function of time.** `seek(t)` gives the same picture whatever was drawn before: no
  `Math.random()`, no clock, no state carried from frame to frame. Randomness comes from `src/rng.js` with fixed
  seeds; particles are computed from `t`, not simulated step by step.
- Zero console errors is a hard rule: fix errors before moving on. When you change one system (light, camera, a
  shared model), compare two or three other shots too: what helps one shot can spoil another.
- Keep `index.html` as the entry point. Code lives in `src/` as ES modules, one file per system:
  `main.js` (renderer, contract, player), `timeline.js` (shots, key frames, easing), `film.js` (averaging, lens,
  bloom, colours), `sky.js`, `snow.js`, `trees.js`, `effects.js`, `text.js`, `models/<thing>.js`,
  `shots/s01.js` ... `shots/s17.js` (camera, places, poses, effects of one shot). Music: `audio/make-music.mjs`
  writes `audio/music.wav`. Three.js r187 is in `vendor/three/` (no CDN, no build step, no bundler).
- Commit after each working step (`git add -A && git commit -m "T0x: ..."`). Avoid broken commits. Never push.
- If a task turns out too big, split it in `.ai/tasks.md` (T05 -> T05a, T05b), finish the first part,
  and hand off.
- If you are stuck on something for more than ~3 attempts, write down what you tried in
  `.ai/handoff.md`, choose a simpler approach that still meets the brief, and move on.
- Do not edit `.pi/extensions/goal-loop.ts`, `tools/film.mjs` or anything in `reference/`. If the tool has a bug
  that blocks you, fix it minimally, never by loosening a limit, and note it in the handoff.

## Finishing a task (required, in this order)

1. Verify the task's **Done when** criteria, and run `node tools/film.mjs check` (about 75 seconds: run it in the foreground with a timeout of 240 s, `node tools/film.mjs check > out/check.log 2>&1; tail -1 out/check.log`; never start it in the background and then `sleep` for minutes): no line that passed at the start
   of the session may fail now.
2. Tick it in `.ai/tasks.md`: `[x]` done, or `[~]` partial with a note of what is left. Tick only this
   one task.
3. Add any new tasks you discovered (with **Done when** lines) to `.ai/tasks.md`. Do not plan them in
   detail and do not start them.
4. **Rewrite** `.ai/handoff.md` (not append) using its headings. The next session has no memory of this
   one. Keep the "Gotchas" section: carry forward every gotcha that still applies.
5. `git add -A && git commit`.
6. Call the `task_complete` tool (`task_id`, `status`, `summary`). Then end your turn with one line.
   After that call every other tool is blocked; a new session starts automatically.

If the context-full warning arrives, do steps 2-6 with status `partial` right away.

## Finishing the project

When every task is `[x]` and every acceptance check in `.ai/project.md` passes **in this session**,
commit, then call `goal_complete` with the evidence. That stops the loop. Do not call it early: a later
session can always add polish tasks instead.

## Environment

- Linux (CachyOS), Node 26, ffmpeg, Python 3 with numpy and PIL, 16 CPU threads.
- **Start Chrome only through `tools/film.mjs`.** It picks the graphics card that has room; the other card is full
  with the language model that drives you, and a browser started there can stop the model and end this run. For a
  look inside the page use `node tools/film.mjs eval "<js>" --t 2.0`. No other programs on the graphics cards.
- **Never stop programs by name** (`pkill`, `killall`): the user's own browser and the model's server run on this
  machine. The tool closes its own Chrome. Leave nothing running between checks.
- Work only inside this folder. No `sudo`, no system packages, no pushing, no accounts.
- The network is available for one-off downloads of fonts under the Open Font License
  (`https://raw.githubusercontent.com/google/fonts/main/ofl/<family>/<File>.ttf`). List every download in
  `assets/CREDITS.md` (source and licence). No other people's 3D models, textures, music or samples.
- Earlier runs of this loop built working Three.js r187 scenes; read them for patterns if you like, do not edit
  them: `~/code/pi-airport-diorama/src/` and `~/code/pi-lanka-village/src/` (sky, trees, lamps with bloom, post).
- A human watches `out/remake.mp4`, or runs `python3 -m http.server 8000` here and opens http://localhost:8000/.
