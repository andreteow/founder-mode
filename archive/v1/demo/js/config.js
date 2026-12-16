/* Founder Mode: constants and tuning numbers. No DOM. */
(function (root) {
  'use strict';
  var FM = root.FM = root.FM || {};

  // The game's name lives here and only here (it may change after a trademark check).
  FM.GAME_NAME = 'Founder Mode';
  FM.SAVE_VERSION = 1;

  FM.config = {
    seasons: [
      { name: 'Kitchen Table', weeks: 7, start: [2026, 0, 5], theme: 'Find anyone who cares' },
      { name: 'Seed', weeks: 7, start: [2026, 7, 3], theme: 'The win that sends a bill' },
      { name: 'Series A', weeks: 6, start: [2027, 2, 1], theme: 'Grown-ups arrive, the giant notices' },
      { name: 'The Exit', weeks: 4, start: [2029, 0, 8], theme: 'Sell, list or collapse' }
    ],
    // After this date the world is invented and badged Imagined.
    newsCutoff: [2026, 11, 16],
    dayWeights: [1, 0.8, 0.55, 0.35, 0.2, 0.2, 0.2],
    difficulties: {
      rich: { name: 'Rich Uncle', cash: 1000000, blurb: '$1,000,000 from family. Easier, and it breeds overspending.' },
      acc: { name: 'Accelerator', cash: 125000, blurb: '$125,000 for 7%. The usual start.' },
      ramen: { name: 'Ramen', cash: 1000, blurb: '$1,000 and a laptop. Freelance pays the bills and eats your days.' }
    },
    lifestyles: {
      flat: { name: 'Own flat', month: 6000, health: 0, morale: 0, blurb: 'A one-bed in the city. Quiet. Expensive.' },
      house: { name: 'Hacker house', month: 3000, health: -1, morale: -0.6, blurb: 'A bunk, a chore wheel and a gong.' },
      couch: { name: 'Company couch', month: 1200, health: -2.2, morale: -1.4, blurb: 'You live where you work. So does your back.' }
    },
    salaries: [
      { id: 0, name: 'No salary', year: 0, blurb: 'Live off the draw. Investors approve, quietly.' },
      { id: 1, name: 'Modest', year: 120000, blurb: '$120k. Covers rent, saves a little.' },
      { id: 2, name: 'Market', year: 190000, blurb: '$190k. Fair, and the board will notice.' }
    ],
    cofounderDraw: 3000, // a month, while founders take no salary
    // Rounds: anchor post-money valuation, the ARR investors expect, and typical dilution.
    rounds: [
      { id: 'preseed', name: 'Pre-seed SAFE', post: 10.5e6, arr: 30e3, dil: 0.10 },
      { id: 'seed', name: 'Seed', post: 22e6, arr: 400e3, dil: 0.195 },
      { id: 'a', name: 'Series A', post: 70e6, arr: 3e6, dil: 0.18 },
      { id: 'b', name: 'Series B', post: 260e6, arr: 15e6, dil: 0.14 },
      { id: 'c', name: 'Growth round', post: 900e6, arr: 45e6, dil: 0.10 }
    ],
    staffSalary: { eng: 175000, sales: 140000, ops: 110000, growth: 130000 },
    officeRent: [0, 900, 14000, 70000], // a month by office stage
    officeNames: ['Kitchen table', 'Coworking desk', 'Brick loft', 'Headquarters'],
    // Tuning: the simulation reads every number below.
    bal: {
      stageScale: [1, 3, 9, 25],
      revScale: [1, 1.6, 4, 8],
      sellBase: 14000,
      inboundBase: 9000,
      organic: 0.06,
      churnBase: 0.004,
      churnFit: 0.022,
      churnDebt: 0.012,
      talkStage: [1, 0.8, 0.6, 0.45],
      talkGain: 3.6,
      buildGain: 3.4,
      ctoBuild: 1.1,
      researchGain: 2.6,
      raiseGain: 15,
      marketCost: [1500, 5000, 18000, 60000],
      freelance: [2600, 3400, 0, 0],
      computeBase: 300,     // a week: shared dev and eval compute
      computePerBuilder: 300, // a week for each person building (API calls, evals, GPUs); customer inference sits in gross margin
      toolsPerHead: 90,     // a week: software seats, laptops, payroll and HR tools
      recruitFee: 0.15,     // one-off, share of base salary for each hire
      owedCapWeeks: 13, // in a break, unpaid bills stop growing at this many weeks of costs
      hirePlan: { preseed: 1, seed: 8, a: 24, b: 45, c: 80 }, // staff the lead investor expects the round to pay for
      idleRunway: 90,       // weeks of runway that count as sitting on cash once you have investors
      montageK: [7, 7, 21],
      montageMax: [8, 8, 32],  // the spec's 1x to 8x; the third break spans 21 months, so it allows up to 32x
      montageLuck: 1.4,
      montageExp: 2.0,
      ipoArr: 100e6,
      closeOdds: [0.85, 0.78, 0.9],
      montageRaise: [true, true, true], // early breaks can close a pre-seed or seed with real traction; the third break can raise a Series B if the company already has its A
      loaded: 1.5,      // benefits, payroll tax and equipment on top of salary
      deskCost: 1100,    // office cost a person a month once the team outgrows the kitchen
      healthWork: 2.6,
      overtime: 7
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
