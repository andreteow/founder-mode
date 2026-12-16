/* Founder Mode: drawn icon set. One 24-unit grid, one stroke weight, round ends. */
(function (root) {
  'use strict';
  var FM = root.FM = root.FM || {};
  var P = {
    // Figures
    cash: '<ellipse cx="12" cy="6.5" rx="7" ry="2.6"/><path d="M5 6.5v4.6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6.5M5 11.1v4.6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-4.6"/>',
    runway: '<path d="M5.5 21 9.8 3M18.5 21 14.2 3M12 18.2v2.6M12 12.4v2.6M12 7.4v2M12 3.6v1.2"/>',
    arr: '<path d="M3.5 17.5 9 12l3.8 3.8L20.5 8"/><path d="M15 8h5.5v5.5"/>',
    health: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z"/>',
    morale: '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5 7 7M17 17l1.5 1.5M5.5 18.5 7 17M17 7l1.5-1.5"/>',
    // Actions
    talk: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5Z"/><path d="M8.5 10h.01M12 10h.01M15.5 10h.01"/>',
    build: '<path d="m8.5 7.5-5 4.5 5 4.5M15.5 7.5l5 4.5-5 4.5M13.4 5.5l-2.8 13"/>',
    sell: '<path d="M3.8 12.6 11.4 5H19v7.6l-7.6 7.6a1.4 1.4 0 0 1-2 0l-5.6-5.6a1.4 1.4 0 0 1 0-2Z"/><circle cx="15.2" cy="8.8" r="1.4"/>',
    market: '<path d="M4 10v4h3l7 4.5V5.5L7 10H4Z"/><path d="M7 14l1.2 5h2.6l-1-4.2M17.5 9.2a4 4 0 0 1 0 5.6"/>',
    raise: '<path d="M12 21v-9.5"/><path d="M12 13.5c0-3.8-2.6-6-6.5-6 0 3.8 2.6 6 6.5 6Z"/><path d="M12 11.5c0-3.6 2.4-6.5 6.5-6.5 0 3.6-2.4 6.5-6.5 6.5Z"/><path d="M8 21h8"/>',
    rest: '<path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z"/>',
    hire: '<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.6-3.7 3.2-5.6 6.5-5.6 1.4 0 2.6.3 3.6 1M18 13.5v6M15 16.5h6"/>',
    research: '<path d="M9.5 3.5h5M10.5 3.5v5.2L5 18.2A1.6 1.6 0 0 0 6.4 20.5h11.2a1.6 1.6 0 0 0 1.4-2.3l-5.5-9.5V3.5"/><path d="M7.4 14.5h9.2"/>',
    network: '<circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><circle cx="12" cy="6" r="2.5"/><path d="m7.3 14.8 3.4-6.4M16.7 14.8l-3.4-6.4M8.5 17h7"/>',
    freelance: '<rect x="3.5" y="7.5" width="17" height="12" rx="1.6"/><path d="M9 7.5V5.6A1.1 1.1 0 0 1 10.1 4.5h3.8A1.1 1.1 0 0 1 15 5.6v1.9M3.5 12.5h17"/>',
    free: '<path d="M12 8v8M8 12h8"/>',
    off: '<path d="M7 12h10"/>',
    dirty: '<path d="M13.5 3.5 6 13.5h5.5l-1 7 7.5-10h-5.5l1-7Z"/>',
    // Navigation
    office: '<path d="M12 3.5 20.5 8v8L12 20.5 3.5 16V8L12 3.5Z"/><path d="M3.5 8 12 12.5 20.5 8M12 12.5v8"/>',
    company: '<path d="M3.5 20.5h17M5.5 20.5V5.2c0-.4.3-.7.7-.7h8.1c.4 0 .7.3.7.7v15.3M15 9.5h2.8c.4 0 .7.3.7.7v10.3M8.5 8.5h3.5M8.5 12h3.5M8.5 15.5h3.5"/>',
    team: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.5-3.4 2.9-5.3 6-5.3s5.5 1.9 6 5.3"/><path d="M15.2 5.6a3.2 3.2 0 0 1 0 5.8M17.5 14.6c1.9.7 3.1 2.3 3.5 4.9"/>',
    league: '<path d="M4 20.5h16M7 20.5v-5.5M12 20.5V10M17 20.5V4.5"/>',
    you: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.7-4.1 3.6-6.4 7.5-6.4s6.8 2.3 7.5 6.4"/>',
    // Interface
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
    next: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
    arrow: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
    down: '<path d="M6 9.5l6 6 6-6"/>',
    up: '<path d="M6 14.5l6-6 6 6"/>',
    external: '<path d="M13.5 4.5h6v6M19.5 4.5 11 13M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
    soundOn: '<path d="M4 9.5v5h3.5l5 4V5.5l-5 4H4Z"/><path d="M15.8 9.2a4 4 0 0 1 0 5.6M18.4 6.6a7.6 7.6 0 0 1 0 10.8"/>',
    soundOff: '<path d="M4 9.5v5h3.5l5 4V5.5l-5 4H4Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    cross: '<path d="M7 7l10 10M17 7 7 17"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="1.6"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15L6 16.5Z"/><path d="M10 20.5a2 2 0 0 0 4 0M12 3v2"/>',
    warn: '<path d="M12 4 21 19.5H3L12 4Z"/><path d="M12 10v4.2M12 16.8h.01"/>',
    news: '<path d="M4.5 5.5h12v13a1.5 1.5 0 0 0 1.5 1.5H6A1.5 1.5 0 0 1 4.5 18.5v-13Z"/><path d="M16.5 9.5h3v9a1.5 1.5 0 0 1-3 0M7.5 9h6M7.5 12.5h6M7.5 16h4"/>',
    letter: '<rect x="3.5" y="5.5" width="17" height="13" rx="1.6"/><path d="m4 6.5 8 6.5 8-6.5"/>',
    book: '<path d="M12 6.5c-2-1.6-4.7-2-8-2v13c3.3 0 6 .4 8 2 2-1.6 4.7-2 8-2v-13c-3.3 0-6 .4-8 2ZM12 6.5v13"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="1.6"/><path d="M15.5 8.5V6A1.5 1.5 0 0 0 14 4.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
    dice: '<rect x="4.5" y="4.5" width="15" height="15" rx="2.5"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="1.6"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    flag: '<path d="M5.5 21V4M5.5 4.5h12l-2.5 4 2.5 4h-12"/>',
    box: '<path d="M4 8.5 12 4.5l8 4v8L12 20.5l-8-4v-8Z"/><path d="m4 8.5 8 4 8-4M12 12.5v8"/>',
    star: '<path d="m12 4 2.4 5.1 5.6.6-4.2 3.8 1.2 5.5L12 16.2 7 19l1.2-5.5L4 9.7l5.6-.6L12 4Z"/>',
    pause: '<path d="M9 6v12M15 6v12"/>',
    skip: '<path d="M5.5 6l7 6-7 6M13.5 6l7 6-7 6"/>'
  };
  var DAYICON = { talk: 'talk', build: 'build', sell: 'sell', market: 'market', raise: 'raise', rest: 'rest', hire: 'hire', research: 'research', network: 'network', freelance: 'freelance' };
  function icon(name, cls, label) {
    var body = P[name] || P.free;
    return '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true" focusable="false"') + '>' + body + '</svg>';
  }
  // The drawn lockup. Same geometry as wordmark.svg; colour follows the text colour.
  var WM = {
    F: 'M0 0H66V15H18V42H58V57H18V100H0Z',
    O: 'M52 -1A52 51 0 1 1 52 101A52 51 0 1 1 52 -1ZM52 15A34 35 0 1 0 52 85A34 35 0 1 0 52 15Z',
    U: 'M0 0H18V56A27 29 0 0 0 72 56V0H90V56A45 44 0 0 1 0 56Z',
    N: 'M0 100V0H21L72 70V0H90V100H69L18 30V100Z',
    D: 'M0 0H42A50 50 0 0 1 42 100H0ZM18 15V85H42A32 35 0 0 0 42 15Z',
    E: 'M0 0H68V15H18V42H60V57H18V85H68V100H0Z',
    R: 'M0 0H48A31 29.5 0 0 1 59.5 57.4L86 100H65L41.5 59H18V100H0ZM18 15V44H48A14 14.5 0 0 0 48 15Z',
    M: 'M0 100V0H23L56 60L89 0H112V100H94V33L64 88H48L18 33V100Z',
    W: { F: 66, O: 104, U: 90, N: 90, D: 92, E: 68, R: 86, M: 112 }
  };
  function sun(x) {
    // The O of MODE: a low sun cut by two lines of water.
    return '<g transform="translate(' + x + ' 0)"><clipPath id="wm-sun-' + x + '"><ellipse cx="52" cy="50" rx="52" ry="51"/></clipPath>' +
      '<g clip-path="url(#wm-sun-' + x + ')"><rect x="0" y="-2" width="104" height="63"/><rect x="0" y="69" width="104" height="9"/><rect x="0" y="85" width="104" height="18"/></g></g>';
  }
  function word(letters, x0, y0, sunAt) {
    var x = x0, out = '';
    letters.split('').forEach(function (ch, i) {
      if (sunAt === i) out += '<g transform="translate(0 ' + y0 + ')">' + sun(x) + '</g>';
      else out += '<path transform="translate(' + x + ' ' + y0 + ')" d="' + WM[ch] + '"/>';
      x += WM.W[ch] + 13;
    });
    return { svg: out, w: x - 13 - x0 };
  }
  function wordmark(kind, cls) {
    var a = word('FOUNDER', 0, 0, -1), b;
    var label = 'Founder Mode';
    if (kind === 'line') {
      b = word('MODE', a.w + 44, 0, 1);
      return '<svg class="wm ' + (cls || '') + '" viewBox="0 -2 ' + (a.w + 44 + b.w) + ' 104" role="img" aria-label="' + label + '"><g fill="currentColor" fill-rule="evenodd">' + a.svg + b.svg + '</g></svg>';
    }
    b = word('MODE', 0, 124, 1);
    return '<svg class="wm ' + (cls || '') + '" viewBox="0 -2 ' + a.w + ' 228" role="img" aria-label="' + label + '"><g fill="currentColor" fill-rule="evenodd">' + a.svg + b.svg + '</g></svg>';
  }
  FM.icons = { icon: icon, paths: P, day: DAYICON, wordmark: wordmark, glyphs: WM };
})(typeof window !== 'undefined' ? window : globalThis);
