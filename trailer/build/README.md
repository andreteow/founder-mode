# Founder Mode trailer (vertical, 1080 x 1920): build

The whole trailer is code. One command rebuilds it from the real game in `demo/`:

    ./build.sh               # capture the game, render, mix, encode
    ./build.sh --no-capture  # reuse trailer/captures/ (edit or sound changes only)
    STILLS=1 ./build.sh      # the still paintings in place of the video clips (the animatic)

Needs node, ffmpeg (libx264, libwebp), Google Chrome and playwright-core (`PW_DIR`, default the
scratch install). Frame caches go to `TRAILER_CACHE` (default `build/.cache`).
The old landscape cut and its build live in `trailer/landscape/`.

## Files

- `edit.js`: the edit as data: shots, timings, camera, captions (times relative to the shot), and the sound plan (music segments cut from `audio/v2/music`, effects from `audio/v2`). Change the cut here.
- `capture.js`: plays the real game in Chrome at 360 x 640 CSS, 3x scale (exactly 1080 x 1920), on a virtual clock (`vclock.js`), and records the gameplay slots to `trailer/captures/<slot>.mp4` plus a `.json` (ground colour per frame, figures, button boxes).
- `run-bot.js`: loads the project's own bot (`demo/tests/bots.js`) in the page; every slot replays one bot run.
- `find-run.js`: lists the bot runs that carry the trailer's story (see below).
- `composition.html` + `render.js`: lays out each frame (paintings, clips, captures, the press mark and row highlight, captions in Figtree) and renders 1080 x 1920 at 30 fps with Chrome.
- `mix.js`: music segments (from, at, to, gain, ramp, fades, low-pass) and effects, light ducking under effects, one static gain to -16 LUFS, a 4x-oversampled limiter, then measured. Fails if off target.
- `make-vtt.js`: `trailer.vtt` with the on-screen text and the sound in words.
- `trailer/art/`: the 9:16 paintings (first frames of the clips and the stills); `unused/` keeps the rejected versions. `trailer/clips/`: the HappyWan clips.

## Gameplay slots (all real game screens, nothing drawn)

| Slot | What the game does |
|---|---|
| v-runway | Week 1 home screen at 9x density (not in the cut now; kept for a close-up of one figure) |
| v-week1 | Week 1: days placed with the game's own action, then End week |
| v-launch | The launch post scene ("4,000 sign-ups since lunch") and the choice |
| v-seasons | Home in week 1, then the first week of seasons 1 and 2: three offices (apartment, coworking, loft), three grounds, new figures |
| v-bill, v-enterprise | The compute bill and Open or closed (not in the cut now; kept for reference) |
| v-folder | Home with Ingrid's card, Answer pressed, The folder opens and scrolls to its three real choices (36% odds on Counter) |

The run is bot setup no. 120 (`RUN` in `capture.js`) with two forced choices (`FORCE`: the
launch post, and Go enterprise in Open or closed). Its facts: start 5 Jan 2026 with $125k and
36 weeks of runway; the compute bill (31 times budget, written by Hana); Go enterprise (Hana's
headphones); Della's generous term sheet (2x liquidation preference); Omnilith's keynote takes
the headline; the stairwell call (Omnilith made Hana an offer); Firstly raises $80M; The folder on
5 Apr 2027 (15 months later): $231.6M, answer by Friday, choices Sell / Counter at double (36%) / Say no.

## When the game is final

1. `node find-run.js`. If run 120 is still listed, keep it; otherwise put a listed number in `RUN`
   and check every fact above against the new run (the captions quote them).
2. `./build.sh` (recaptures every slot, then renders, mixes and encodes).
3. Look at `trailer/contact-sheet.webp` and the captures. If the game's layout moved, fix in `edit.js`:
   the `v-folder` lift (`cam` fifth value; "Say no" must end above y 1498; keep the scale at 1x, since
   the game text then has 48 px margins at both sides, and any zoom cuts it), the `row` boxes (CSS top and height of each choice; read
   them from `captures/v-folder.json`) and the `press` points (the Answer button and the rows).
   Ground colours come from the captures by themselves.
4. If event text changed, the captions must still match the game: "31 times budget.", "Hana wears
   headphones now. / They are not on.", "If you sell, she takes double. First." (the 2x liquidation preference),
   "Omnilith copied your headline.", "Your rival raised $80M.", "Omnilith made her an offer.",
   "$231.6M", "Answer by Friday.", "15 months earlier." and "36 weeks of money."
5. Keep "What would you do?" and the wordmark above y 1536: the page puts two buttons over the bottom fifth of the last frame.
