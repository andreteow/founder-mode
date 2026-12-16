/* Founder Mode vertical trailer (9:16): the edit as data. Read by composition.html (picture),
   mix.js (sound) and make-vtt.js (captions). Plan: docs/TRAILER.md (v3).

   Times: shot t0/t1 on the film timeline; caption t0/t1 and every key list are seconds INTO the shot.
   Sources
     clip:<name>   an animated painting, trailer/clips/<name>.mp4 (HappyWan i2v, 24 fps)
     still:<file>  a painting in trailer/art/ (864x1536, shown 1080x1920)
     cap:<slot>    the real game, trailer/captures/<slot>.mp4 (capture.js, 1080x1920)
     flat / end    a plain ground / the wordmark card
   cam:   [[t, scale, ox, oy], ...]  a camera: scale about the picture point (ox, oy), eased between keys.
   press: [[t, cssX, cssY, size, alpha], ...]  the thumb on the game screen (360x640 CSS px of the capture).

   The run (capture.js): bot setup 120, Maya and Hana, the player keeps the doors open on the launch
   and goes enterprise against Hana. Every number on screen is that run's. */
(function (root) {
  'use strict';
  var INK = '#16261F', DEEP = '#0B1510', PAPER = '#FAFBF8';
  var S0 = '#69715E', S1 = '#9CCBE3', S2 = '#E9BDB0', S3 = '#24463A';
  var K = 104, KEY = 132; // caption sizes: body lines and key lines (px; frame is 1920 tall)

  var CARD = '#F1EDE4'; // the folder card's plain colour (sampled from the capture)
  var shots = [
    // 1 HOOK. The deep green folder is already sliding at frame 1, large, and stops close to us.
    //   The lines sit on the plain wall above Ingrid (no window bars behind them); readable from frame 1.
    { src: 'clip:C1-hook', still: 'p1-hook-table-c.png', t0: 0.0, t1: 3.4, from: 0.5, cam: [[0, 1.0, 0.5, 0.5]],
      caps: [
        { text: 'She wants to buy\nyour company.', t0: 0.0, t1: 1.75, yc: 330, size: K, color: 'deep', cut: true },
        { text: 'You have\nuntil Friday.', t0: 1.75, t1: 3.4, yc: 330, size: K, color: 'deep', cut: true } ] },
    // 2 BACK TO THE START. The kitchen table, first light. Silence.
    { src: 'still:p2-kitchen.png', t0: 3.4, t1: 5.3, cam: [[0, 1.0, 0.45, 0.7], [1.9, 1.045, 0.45, 0.7]],
      caps: [ { text: '15 months\nearlier.', t0: 0.15, t1: 1.9, yc: 340, size: 120, weight: 620, color: 'deep' } ] },
    // 3 THE CALL. Maya and Hana in the garage; the run's real runway as the line.
    { src: 'clip:C3-garage', still: 'p3-garage-b.png', t0: 5.3, t1: 7.6, cam: [[0, 1.0, 0.5, 0.45], [2.3, 1.03, 0.5, 0.45]],
      caps: [ { text: 'Two friends.', t0: 0.15, t1: 1.15, yc: 305, size: K, color: 'deep' },
              { text: '36 weeks of money.', t0: 1.15, t1: 2.3, yc: 305, size: 96, color: 'deep', cut: true } ] },
    // 4 IT WORKS. Days placed, the launch post, then the office growing through three seasons
    //    (apartment, coworking corner, loft), each with its own ground and its own figures.
    //    The game's text runs to about 30 px from the frame edges, so the camera holds the real screen still at 1x.
    { src: 'cap:v-week1', t0: 7.6, t1: 8.8, from: 1.3, cam: [[0, 1.0, 0.5, 0.5]] },
    { src: 'cap:v-launch', t0: 8.8, t1: 11.0, from: 0.95, cam: [[0, 1.0, 0.5, 0.5]] },
    { src: 'cap:v-seasons', t0: 11.0, t1: 13.9, from: 0.6, cam: [[0, 1.0, 0.5, 0.5]] },
    // 5 THE TURN. Bare ground. The music stops dead.
    { src: 'flat', ground: S2, t0: 13.9, t1: 15.7,
      caps: [ { text: 'It works.', t0: 0.0, t1: 0.75, yc: 900, size: 150, weight: 660, color: 'deep', cut: true },
              { text: 'Every win\nsends a bill.', t0: 0.75, t1: 1.8, yc: 900, size: 140, weight: 640, color: 'deep', cut: true } ] },
    // 6 CONFLICT. Each blow shorter than the last: 2.6, 2.2, 1.9, 1.5, 1.2 s, a low hit on every cut.
    //   The clip's plain wall continues above it (ground) so the line clears her head; the printout reaches the floor.
    { src: 'clip:C4-invoice', still: 'p4-hana-invoice-c.png', ground: '#EDE9DF', from: 0.4, t0: 15.7, t1: 18.3,
      cam: [[0, 1.0, 0.5, 0.0, -140], [2.6, 1.03, 0.5, 0.0, -140]],
      caps: [ { text: 'The compute bill:\n31 times budget.', t0: 0.05, t1: 2.6, yc: 345, size: 100, color: 'deep', cut: true } ] },
    // The game's own line after Go enterprise: "Hana now wears headphones in the office. They are not on."
    { src: 'clip:C5-headphones', still: 'p5-hana-headphones.png', from: 0.3, t0: 18.3, t1: 20.5, cam: [[0, 1.12, 0.5, 1.0], [2.2, 1.15, 0.5, 1.0]],
      caps: [ { text: 'Hana wears\nheadphones now.', t0: 0.0, t1: 1.15, yc: 1372, size: K, color: 'deep', cut: true },
              { text: 'They are not on.', t0: 1.15, t1: 2.2, yc: 1372, size: K, color: 'deep', cut: true } ] },
    { src: 'clip:C6-della', still: 'p6-della-b.png', from: 0.5, t0: 20.5, t1: 22.4, cam: [[0, 1.0, 0.5, 0.3], [1.9, 1.03, 0.5, 0.3]],
      caps: [ { text: 'If you sell, she\ntakes double. First.', t0: 0.0, t1: 1.9, yc: 1370, size: K, color: 'deep', cut: true } ] },
    { src: 'still:p7-keynote.png', t0: 22.4, t1: 23.9, cam: [[0, 1.0, 0.6, 0.3], [1.5, 1.05, 0.6, 0.3]],
      caps: [ { text: 'Omnilith copied\nyour headline.', t0: 0.0, t1: 1.5, yc: 400, size: K, color: 'deep', cut: true } ] },
    { src: 'still:p8-tate-b.png', t0: 23.9, t1: 25.1, cam: [[0, 1.0, 0.4, 0.6], [1.2, 1.05, 0.4, 0.6]],
      caps: [ { text: 'Your rival\nraised $80M.', t0: 0.0, t1: 1.2, yc: 400, size: K, color: 'deep', cut: true } ] },
    // 7 LOWEST POINT. Hana in the stairwell. Almost nothing on the soundtrack.
    { src: 'clip:C9-stairwell', still: 'p9-hana-stairwell.png', fps: 20, // the 4 s clip played a little slower to fill 4.7 s
      t0: 25.1, t1: 29.8, cam: [[0, 1.0, 0.5, 0.3], [4.7, 1.05, 0.5, 0.3]],
      caps: [
        { text: 'Omnilith made her\nan offer.', t0: 0.3, t1: 2.45, yc: 1330, size: K, color: 'paper' },
        { text: 'She has not\nsaid yes.', t0: 2.55, t1: 4.7, yc: 1330, size: 120, weight: 620, color: 'paper' } ] },
    // 8 RETURN. Back at the table, closer: the green folder in front of you. Then the real screen.
    { src: 'clip:C1-hook', still: 'p1-hook-table-c.png', t0: 29.8, t1: 32.1, from: 3.9,
      cam: [[0, 1.12, 0.5, 0.5], [2.3, 1.2, 0.5, 0.5]],
      caps: [ { text: '$231.6M', t0: 0.1, t1: 1.3, yc: 1150, size: 180, weight: 680, color: 'deep', cut: true },
              { text: 'Answer by Friday.', t0: 1.3, t1: 2.3, yc: 1150, size: K, color: 'deep', cut: true } ] },
    // The real game: Answer Ingrid (the full-width row above the tabs) is pressed, The folder opens and
    // scrolls to its choices, the camera lifts them clear of the bottom fifth at 1x (the text keeps its
    // 48 px margins at both sides); the thumb weighs Sell, Counter at double (36% odds), Say no,
    // comes back to Counter, and presses. Rows: CSS top and height from captures/v-folder.json.
    { src: 'cap:v-folder', ground: CARD, t0: 32.1, t1: 37.5, from: 0.25,
      cam: [[0, 1.0, 0.5, 0, 0], [1.45, 1.0, 0.5, 0, 0], [2.7, 1.0, 0.5, 0, 230]],
      row: [[2.8, 371.3, 56, 0], [3.0, 371.3, 56, 1], [3.45, 371.3, 56, 1], [3.65, 435.3, 68.3, 1], [4.05, 435.3, 68.3, 1],
            [4.25, 511.6, 56, 1], [4.6, 511.6, 56, 1], [4.8, 435.3, 68.3, 1]],
      press: [[0, 268, 538, 1.25, 0], [0.12, 268, 538, 1.0, 0.95], [0.3, 268, 538, 0.86, 0.95], [0.55, 268, 538, 1.0, 0],
              [2.8, 230, 399, 1.25, 0], [3.0, 230, 399, 1.0, 0.95], [3.45, 230, 399, 1.0, 0.95], [3.65, 230, 469, 1.0, 0.95],
              [4.05, 230, 469, 1.0, 0.95], [4.25, 230, 539, 1.0, 0.95], [4.6, 230, 539, 1.0, 0.95], [4.8, 230, 469, 1.0, 0.95],
              [5.1, 230, 469, 1.0, 0.95], [5.4, 230, 469, 0.84, 1.0]] },
    // 9 CUT TO BLACK mid-press.
    { src: 'flat', ground: DEEP, t0: 37.5, t1: 38.1 },
    // 10 THE ASK. Everything sits above the bottom fifth, where the page puts its two buttons; the last frame holds still.
    { src: 'end', ground: S3, t0: 38.1, t1: 42.3, markW: 780, markY: 760, markAt: 0.9,
      caps: [
        { text: 'What would\nyou do?', t0: 0.12, t1: 4.2, yc: 470, size: 120, weight: 620, color: 'paper' },
        { text: 'Play the demo.', t0: 1.6, t1: 4.2, yc: 1170, size: 84, weight: 560, color: 'paper' } ] }
  ];
  shots.forEach(function (s, i) { s.n = i + 1; });

  var E = {
    fps: 30, w: 1080, h: 1920, duration: 42.3,
    ink: INK, deep: DEEP, paper: PAPER, grounds: [S0, S1, S2, S3],
    caption: { size: K, weight: 580, lead: 1.06, track: -0.014 },
    safe: { side: 0.08, top: 0.12, bottom: 0.22 },
    shots: shots,
    // Sound: music cut from the approved tracks in audio/v2/music (no new cues), effects from audio/v2.
    sound: {
      music: [
        // Hook: the tension cue's opening low B pulse, cut dead on the cut back.
        { file: 'tension.mp3', from: 0.0, at: 0.0, to: 3.4, gain: 0, fadeOut: 0.03 },
        // The call and It works: the trailer cue's sparse theme, ending on its own hard stop (cue 11.0)
        // exactly on "Every win sends a bill." (14.65). Then silence to the first blow.
        { file: 'trailer-cue.mp3', from: 1.65, at: 5.3, to: 14.65, gain: 3, fadeIn: 0.3 },
        // Conflict: one low hit of the tension cue on every cut (pieces that start on a hit and have
        // no other hit for at least 5 s), each piece shorter and louder than the last.
        { file: 'tension.mp3', from: 0.0, at: 15.7, to: 18.3, gain: -3, fadeOut: 0.03 },
        { file: 'tension.mp3', from: 6.65, at: 18.3, to: 20.5, gain: -1.5, fadeOut: 0.03 },
        { file: 'tension.mp3', from: 13.45, at: 20.5, to: 22.4, gain: 0, fadeOut: 0.03 },
        { file: 'tension.mp3', from: 20.3, at: 22.4, to: 23.9, gain: 1.5, fadeOut: 0.03 },
        { file: 'tension.mp3', from: 27.05, at: 23.9, to: 25.6, gain: 3, fadeOut: 0.5 },
        // Return: the tension cue's low pulses, laid so the hits come closer together and louder
        // (29.8, 31.6, 33.3, 34.9, 35.8, 36.8), all cut dead at the black (37.5).
        { file: 'tension.mp3', from: 18.55, at: 29.8, to: 33.3, gain: 0, rampTo: 2, fadeIn: 0.15, fadeOut: 0.3 },
        { file: 'tension.mp3', from: 11.85, at: 33.3, to: 35.8, gain: 2, rampTo: 4, fadeOut: 0.2 },
        { file: 'tension.mp3', from: 18.55, at: 35.8, to: 37.5, gain: 4, rampTo: 5, fadeOut: 0.02 },
        { file: 'tension.mp3', from: 11.85, at: 36.8, to: 37.5, gain: 5, rampTo: 6, fadeOut: 0.02 },
        // The ask: one low D from the trailer cue's last chord (low-passed to its bass).
        { file: 'trailer-cue.mp3', from: 34.5, at: 38.4, to: 42.3, gain: 8, lowpass: 170, fadeOut: 1.2 }
      ],
      fx: [
        { file: 'paper.mp3', at: 0.0, gain: 4, dense: true },
        { file: 'ambience-daylight.mp3', at: 3.4, to: 5.4, gain: -6, fadeIn: 0.15, fadeOut: 0.2 },
        { file: 'place-day.mp3', at: 7.65, gain: -2 }, { file: 'week-advance.mp3', at: 8.15, gain: -2 },
        { file: 'tap.mp3', at: 10.55, gain: 0 },
        { file: 'season-turn.mp3', at: 11.5, gain: -2 }, { file: 'season-turn.mp3', at: 12.7, gain: -2 },
        // (no effect on the turn: the music stops dead on "Every win sends a bill." and stays silent)
        { file: 'paper.mp3', at: 16.0, gain: 6, dense: true },
        { file: 'ambience-office.mp3', at: 25.1, to: 29.8, gain: -8, fadeIn: 0.3, fadeOut: 0.3 },
        { file: 'tap.mp3', at: 32.35, gain: 0 }, { file: 'tap.mp3', at: 37.42, gain: 0 }
      ],
      target: { lufs: -16, tp: -1.5 }
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = E; else root.EDIT = E;
})(typeof window !== 'undefined' ? window : globalThis);
