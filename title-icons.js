// Title emblems: 24x24 line art in currentColor, keyed by title id without the "title-" prefix.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestTitleIcons = api;
})(globalThis, () => {
  const p = (d, extra = '') => `<path d="${d}"${extra}/>`;
  const c = (cx, cy, r, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}"${extra}/>`;
  const r = (x, y, w, h, rx = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"${extra}/>`;
  const F = ' fill="currentColor" stroke="none"';
  const DIM = ' opacity=".45"';
  const dot = (x, y, size = 1.4) => c(x, y, size, F);

  const PATHS = {
    // classic
    rookie: p('M4 20l8-7 8 7', ' stroke-width="2.8"') + p('M12 2.500L16 6.500 12 10.500 8 6.500z', F),
    print: p('M8 4c-5 4-5 12 0 16M16 4c5 4 5 12 0 16') + dot(12, 12, 2.5),
    indent: p('M3 5h18M11 10h10M11 14h10M3 19h18') + p('M3 9l4.5 3L3 15z', F),
    loop: p('M4 12a8 8 0 0 1 13.7-5.6M20 12a8 8 0 0 1-13.7 5.6M18 2.5v4h-4M6 21.5v-4h4'),
    list: p('M7 3H3v18h4M17 3h4v18h-4') + dot(12, 7) + dot(12, 12) + dot(12, 17),
    syntax: p('M8 3c-4 0-1 7-5 9 4 2 1 9 5 9M16 3c4 0 1 7 5 9-4 2-1 9-5 9') + p('M13.5 8l-3 8'),
    legend: p('M4 14L3 5l5 4 4-6 4 6 5-4-1 9z') + p('M3 19.5c3-3 6-3 9 0s6 3 9 0'),
    'bug-hunter': c(12, 12, 7.5) + p('M12 2v5M12 17v5M2 12h5M17 12h5') + dot(12, 12, 2.5),
    'night-owl': p('M4 3l4 3h8l4-3v11a8 7 0 0 1-16 0z') + c(8.5, 11, 2.5) + c(15.5, 11, 2.5) + p('M10.5 15h3L12 18z', F),
    semicolon: dot(12, 6.5, 3) + p('M12 12.5a3 3 0 0 1 3 3c0 3-2 5.500-5 6.500l-.5-1.500c1.500-.7 2.500-1.500 2.800-2.600A3 3 0 0 1 12 12.500z', F),
    recursion: p('M3 21V3h18v18H7V7h10v10h-6v-6h2'),
    'error-whisperer': p('M12 3l10 18H2z') + p('M7.5 16c1.5-3 3-3 4.500 0s3 3 4.500 0'),
    oracle: p('M2 14c5-8 15-8 20 0-5 7-15 7-20 0z') + dot(12, 14, 2.8) + p('M12 2.500v3M4.500 5l2 2.500M19.500 5l-2 2.500'),
    'streak-beast': p('M9 3C8 10 6 16 3 21c5-4 8-10 6-18zM16 3c-1 7-3 13-6 18 5-4 8-10 6-18zM21 6c-1 5-2 10-5 14 4-3 6-8 5-14z', F),
    treasure: p('M7 4h10l5 6-10 11L2 10z') + p('M2 10h20M7 4l1.500 6L12 21l3.500-11L17 4', DIM),
    'weekly-champion': p('M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 2 6 4.500 6M17 5h4c0 4-2 6-4.500 6M12 14v5M8 21h8'),

    // learning
    'first-steps': p('M2.500 21.500H9V16h6v-5.500h6.500', ' stroke-width="2.2"') + dot(6, 10, 3),
    'knowledge-seeker': c(10, 10, 7.5) + p('M15.500 15.500L21 21') + p('M10 6l1 3 3 1-3 1-1 3-1-3-3-1 3-1z', F),
    'curious-mind': p('M7 8a5 5 0 1 1 7.500 4.300C12.500 13.500 12 14.500 12 16.500', ' stroke-width="2.4"') + dot(12, 20.5, 1.8),
    'dedicated-learner': p('M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1zM12 6v14'),
    scholar: p('M12 4l10 5-10 5L2 9z') + p('M6 11.500V17c3 3 9 3 12 0v-5.500M21.500 9.500V17'),
    'grand-scholar': p('M7 4C2 8 2 17 10 21M17 4c5 4 5 13-3 17') + p('M3.500 9l3 1.500M3.500 15l3.500-.5M20.500 9l-3 1.500M20.500 15l-3.500-.5', DIM) + p('M12 6l1.500 4 4 .3-3 2.700 1 4-3.500-2.200L8.500 17l1-4-3-2.700 4-.3z', F),
    'eternal-student': p('M5 2.500h14M5 21.500h14M7 2.500c0 5 5 6.500 5 9.500s-5 4.500-5 9.500M17 2.500c0 5-5 6.500-5 9.500s5 4.500 5 9.500') + p('M9 19.500l3-3 3 3z', F),
    'knowledge-master': r(5, 3.5, 13, 5, 1) + r(3, 9.5, 17, 5, 1) + r(4, 15.5, 17, 5, 1) + p('M8 3.500v5M6.500 9.500v5M17.500 15.500v5', DIM),
    intellectual: '<ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>' + dot(12, 12, 2),
    'enlightened-mind': p('M9 17c0-3-3-3.500-3-7a6 6 0 0 1 12 0c0 3.500-3 4-3 7zM9.500 20h5M11 22h2') + p('M2 10h1.500M20.500 10H22M4 3.500L5.500 5M20 3.500L18.500 5'),

    // python: angular serpents and knots
    'py-apprentice': p('M18 5H9a3.500 3.500 0 0 0 0 7h6a3.500 3.500 0 0 1 0 7H4', ' stroke-width="2.6"') + dot(20, 5, 2.4),
    'py-explorer': p('M2.500 18l4-8 5 8 5-10', ' stroke-width="2.4"') + dot(17.5, 6.5, 2.8) + p('M19 5l2-2.500M19.500 6.500H22'),
    'py-developer': p('M6 6l-4 6 4 6M18 6l4 6-4 6') + p('M14 5c-6 2-6 5-2 7s4 5-2 7', ' stroke-width="2.2"') + dot(14, 5, 1.8),
    'py-specialist': r(2.5, 2.5, 13, 13, 4) + r(8.5, 8.5, 13, 13, 4) + dot(6.5, 6.5) + dot(17.5, 17.5),
    'py-virtuoso': p('M7 2c0 5 10 5 10 10S7 17 7 22M17 2c0 5-10 5-10 10s10 5 10 10') + p('M9 5h6M9 12h6M9 19h6', DIM),
    'py-master': p('M16.500 4.200A9 9 0 1 0 20.800 10', ' stroke-width="3"') + p('M15 2.500l7 3.500-5 5z', F) + p('M12 9l3.500 4-3.500 4-3.500-4z', F),
    'py-architect': p('M2.500 8L12 2.500 21.500 8zM3 21.500h18') + p('M7.500 11c-3 2.500 3 5 0 7.500M16.500 11c-3 2.500 3 5 0 7.500', ' stroke-width="2.2"') + dot(12, 14.5, 1.8),
    'code-alchemist': p('M8 2.500h8M9.500 2.500V9L3.500 19a1.700 1.700 0 0 0 1.500 2.500h14a1.700 1.700 0 0 0 1.500-2.500l-6-10V2.500') + p('M7 15h10l2.500 5h-15z', F),
    'pythonic-one': p('M8 5l7 7-7 7-6-7zM16 5l6 7-6 7-7-7z') + dot(12, 12, 1.5),

    // code
    'code-explorer': c(12, 12, 10) + p('M17 7l-3 7-7 3 3-7z') + dot(12, 12, 1.2),
    'code-craftsman': p('M3 8l5-5h6l4 4-2.500 2.500L14 8l-2 2-5-5-2 5z', F) + p('M11 9l10 10-2.500 2.500L8.500 11.500'),
    'logic-master': p('M7 4h5a8 8 0 0 1 0 16H7zM2 8h5M2 16h5M20 12h2') + dot(12, 12, 2),
    algorithmist: p('M12 5L5 12M12 5l7 7M5 12l3 7M19 12l-3 7M5 12h14') + dot(12, 4.5, 2.5) + dot(4.5, 12, 2.5) + dot(19.5, 12, 2.5) + dot(8, 19.5, 2.2) + dot(16, 19.5, 2.2),
    'debugging-specialist': p('M7.500 11a4.500 4.500 0 0 1 9 0v5a4.500 4.500 0 0 1-9 0zM12 11v9.500M9 7L6.500 3.500M15 7l2.500-3.500M7.500 12L3 9.500M7.500 15H2.500M8 18l-4 3M16.500 12L21 9.500M16.500 15h5M16 18l4 3'),
    'code-engineer': p('M19.1 10L21.9 10.3L21.9 13.7L19.1 14L18.5 15.6L20.2 17.8L17.8 20.2L15.6 18.5L14 19.1L13.7 21.9L10.3 21.9L10 19.1L8.4 18.5L6.2 20.2L3.8 17.8L5.5 15.6L4.9 14L2.1 13.7L2.1 10.3L4.9 10L5.5 8.4L3.8 6.2L6.2 3.8L8.4 5.5L10 4.9L10.3 2.1L13.7 2.1L14 4.9L15.6 5.5L17.8 3.8L20.2 6.2L18.5 8.4z') + c(12, 12, 3.5),
    'software-architect': r(2.5, 4, 19, 16, 1) + p('M2.500 12H10V4M10 15v5M10 12h5M18 12h3.500M15 4v4') + p('M13 17h6', DIM),
    'master-coder': p('M7 6l-5 6 5 6M17 6l5 6-5 6M14.500 3.500l-5 17', ' stroke-width="2.2"'),
    'digital-architect': p('M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10') + p('M12 12l9-5v10l-9 5z', F + DIM),
    compiler: r(6, 6, 12, 12, 2) + r(9.5, 9.5, 5, 5, 0.5, F) + p('M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4'),

    // streaks
    'first-streak': p('M12 2c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 1.500-5 3-6 0 2 1 3 2 3 2-3 0-6 2-10z'),
    'consistent-mind': p('M8 3h8l4 18H4zM6 16h12M12 16l6-11') + dot(16, 8.5, 2),
    'daily-practitioner': r(3, 4.5, 18, 17, 2) + p('M3 9.500h18M8 2.500v4M16 2.500v4M8 15.500l3 3 5-6'),
    'relentless-learner': p('M3 5l7 7-7 7M10 5l7 7-7 7M20.500 5v14', ' stroke-width="2.2"'),
    unstoppable: p('M14 2L4 14h7l-1 8 10-12h-7z', F),
    'iron-discipline': p('M12 2l9 3v6c0 5.500-3.500 9-9 11-5.500-2-9-5.500-9-11V5z') + p('M12 6l5 1.700V11c0 3-1.800 5.500-5 7z', F),
    'persistent-soul': c(12, 5, 2.5) + p('M12 7.500V21M8 11h8M3 13c0 5 4 8 9 8s9-3 9-8M3 13l-1 3M3 13l3 1.500M21 13l1 3M21 13l-3 1.500'),
    marathoner: c(12, 13.5, 8) + p('M9.500 2.500h5M12 2.500v3M18 6l2-2M12 13.500l3.500-3.500'),
    'never-give-up': p('M2 21l8-11 4 5 2.500-3L22 21zM10 10V2.500') + p('M10 2.500l7 2.500-7 2.500z', F),
    'legendary-dedication': p('M12 21c-2-3-1-5 0-7 1 2 2 4 0 7zM12 14C9 14 3 11 2 3c3 4 6 4 10 7 4-3 7-3 10-7-1 8-7 11-10 11zM5 12c1 3 3 4 5 4.500M19 12c-1 3-3 4-5 4.500') + dot(12, 5.5, 2),

    // challenges
    'challenge-hunter': p('M5 2.500C16 4 20 8 21.500 19M5 2.500l16.500 16.500M3 21L15 9M10.500 8.500H15.500V13.500M3 17v4h4', ''),
    'problem-solver': c(7.5, 12, 5) + p('M12.500 12H22M18 12v4.500M21.500 12v3') + dot(7.5, 12, 1.6),
    'puzzle-breaker': p('M4 8h5c-2-6.500 8-6.500 6 0h5v5c-7-2-7 8 0 6v2H4v-6c6 2 6-6 0-4z'),
    'logic-hunter': p('M9 3H3v18h18V3h-8v5M7 7v10h10V7M7 12h5M13 17v-5'),
    'elite-solver': p('M12 2l1.800 4 4.200.5-3 3 .8 4.200L12 11.500l-3.800 2.200.8-4.200-3-3 4.200-.5z', F) + p('M4 14l8 4 8-4M4 18.500l8 3.500 8-3.500'),
    'critical-thinker': p('M12 3v18M7 21h10M4 6h16M5 6l-3 7h6zM19 6l-3 7h6z') + p('M2 13a3 2.500 0 0 0 6 0zM16 13a3 2.500 0 0 0 6 0z', F),
    'master-strategist': p('M6 3h2.500v2.500h2V3h3v2.500h2V3H18v6l-2 2 1 7H7l1-7-2-2zM5 21.500h14'),
    challenger: p('M3 3h4l12 12-4 4L3 7zM21 3h-4L5 15l4 4L21 7z') + p('M3 21l4-4M21 21l-4-4'),
    'impossible-conqueror': p('M10 3h4l8 15-2 3H4l-2-3zM10 3l8 15H8l4-7M2 18l8-15M20 21l-8-14.500') ,
    'ultimate-solver': p('M18 6V3H5l8 9-8 9h13v-3', ' stroke-width="2.4"') + dot(19, 12, 2.2),

    // special
    'founding-member': p('M3 21V12a9 9 0 0 1 18 0v9M8 21v-9a4 4 0 0 1 8 0v9M2 21.500h7M15 21.500h7M4.500 7L9 9.500M19.500 7L15 9.500') + p('M9 2.500h6l-1.500 6h-3z', F),
    'early-pioneer': p('M2 17h20M6 21h12M6 17a6 6 0 0 1 12 0M12 3v4M3.500 8.500L6 11M20.500 8.500L18 11'),
    veteran: p('M6 2.500l4 8M18 2.500l-4 8M10 2.500l2 4 2-4') + c(12, 15.5, 6) + dot(12, 15.5, 2.5),
    'community-legend': c(12, 8, 5.5) + c(8, 15, 5.5) + c(16, 15, 5.5) + dot(12, 12.7, 1.5),
    'the-architect': c(12, 5, 2.5) + p('M11 7.500L5 21.500M13 7.500l6 14M12 2.500V2M6.500 15c3.500 2.500 7.500 2.500 11 0'),
    'legendary-mind': p('M12 7l5 5-5 5-5-5zM12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l3 3M19 5l-3 3M5 19l3-3M19 19l-3-3') + dot(12, 12, 1.8),
    'hidden-genius': c(12, 12, 10) + p('M12 6.500a3.200 3.200 0 0 1 1.600 6L15 17.500H9l1.400-5a3.200 3.200 0 0 1 1.600-6z', F),
    'chosen-one': p('M12 2c1 6.500 3.500 9 10 10-6.500 1-9 3.500-10 10-1-6.500-3.500-9-10-10 6.500-1 9-3.500 10-10z', F),
    'eternal-legend': p('M5 5h14v14H5zM12 2l10 10-10 10L2 12z') + c(12, 12, 3),
    grandmaster: p('M12 2v6M9.500 4h5M12 8c3-3 9-1 8 4l-3 6H7l-3-6c-1-5 5-7 8-4zM6 21.500h12') + p('M12 8v10', DIM),
  };

  return {
    PATHS,
    svg(id, size = 24) {
      const key = String(id).replace(/^title-/, '');
      if (!Object.hasOwn(PATHS, key)) return '';
      const s = Number(size) || 24;
      return `<svg class="title-icon" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${PATHS[key]}</svg>`;
    },
  };
});
