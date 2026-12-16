/* Founder Mode: content data (people, places, news, lessons). No DOM, no rules. */
(function (root) {
  'use strict';
  var FM = root.FM = root.FM || {};
  var C = FM.content = FM.content || {};

  C.attrs = ['Vision', 'Coding', 'Selling', 'Pitching', 'Network', 'Grit'];

  C.founders = [
    { id: 'first', name: 'First-timer', art: 'founder-first-timer', a: { Vision: 15, Coding: 10, Selling: 10, Pitching: 10, Network: 6, Grit: 15 },
      trait: 'Naive Optimism', traitText: 'The first failure each season costs no morale.', defaultName: 'Maya Reyes',
      line: 'Has never done this. Has read everything about doing this.' },
    { id: 'repeat', name: 'Second-time founder', art: 'founder-repeat', a: { Vision: 11, Coding: 8, Selling: 11, Pitching: 15, Network: 15, Grit: 6 },
      trait: 'Scar Tissue', traitText: 'Spots one choice a season that will come back later.', defaultName: 'Marcus Hale',
      line: 'Sold the last one for "an undisclosed sum". It was disclosed to him. It was small.' },
    { id: 'bigtech', name: 'Ex big tech', art: 'founder-bigtech', a: { Vision: 10, Coding: 15, Selling: 6, Pitching: 10, Network: 14, Grit: 11 },
      trait: 'Golden Handcuffs', traitText: 'Living costs $1,500 a month more. Hires come in two points better.', defaultName: 'Daniel Cho',
      line: 'Eight years, three reorgs, one free lunch a day. Misses the lunch.' },
    { id: 'phd', name: 'PhD dropout', art: 'founder-researcher', a: { Vision: 16, Coding: 16, Selling: 6, Pitching: 6, Network: 10, Grit: 12 },
      trait: "Actually, It's Novel", traitText: 'Research pays double. Explaining it to investors does not.', defaultName: 'Elsa Brandt',
      line: 'Left in year five with a result, a cardigan and no regrets, mostly.' },
    { id: 'banker', name: 'Ex-banker', art: 'founder-banker', a: { Vision: 10, Coding: 5, Selling: 15, Pitching: 16, Network: 11, Grit: 9 },
      trait: 'Deck Native', traitText: 'Fundraising days are stronger. Building days are weaker.', defaultName: 'Sofia Marchetti',
      line: 'Can build a 40-tab model before breakfast. Cannot build the product.' },
    { id: 'hacker', name: 'College hacker', art: 'founder-dropout', a: { Vision: 11, Coding: 16, Selling: 10, Pitching: 6, Network: 6, Grit: 17 },
      trait: 'No Off Switch', traitText: 'Overtime costs less health, until suddenly it costs much more.', defaultName: 'Jesse Park',
      line: 'Left school in week three. The hackathon project had users by week four.' }
  ];

  // Cost, Competition, Speed, Upside on 1-5 pips. Incumbents are real companies named only as the market.
  C.spaces = [
    { id: 'transport', name: 'Transportation', pips: [5, 4, 1, 5], incumbents: 'Waymo, Tesla, Uber, Lyft',
      warn: 'Capital runs out before safety is proven. Fleet software is the realistic path.',
      products: [
        { name: 'A dispatch copilot for regional trucking fleets', mod: [0, 0, 0] },
        { name: 'Software that fills empty return trips for vans', mod: [0, 1, -1] },
        { name: 'A robotaxi for one very flat suburb', mod: [1, -1, 1] } ] },
    { id: 'food', name: 'Food and drink', pips: [3, 4, 4, 2], incumbents: 'DoorDash, Toast, Sysco',
      warn: 'Restaurants usually net 3 to 5%. Your customers are as broke as you.', src: { n: 'Toast, 2026', u: 'https://pos.toasttab.com/blog/on-the-line/average-restaurant-profit-margin' },
      products: [
        { name: 'Waste-predicting ordering for restaurant kitchens', mod: [0, 0, 0] },
        { name: 'A menu translator that also upsells dessert', mod: [-1, 1, -1] },
        { name: 'AI-designed hot sauce, sold direct', mod: [1, 0, 1] } ] },
    { id: 'fashion', name: 'Fashion', pips: [3, 5, 4, 2], incumbents: 'Shein, Inditex (Zara), H&M, Stitch Fix',
      warn: 'About one online sale in five comes back. Returns eat margin.', src: { n: 'NRF, 2025', u: 'https://nrf.com/media-center/press-releases/consumers-expected-to-return-nearly-850-billion-in-merchandise-in-2025' },
      products: [
        { name: 'A fit predictor that cuts returns', mod: [0, 0, 0] },
        { name: 'A stylist agent for people who hate shopping', mod: [0, 1, 0] },
        { name: 'Pricing for vintage resellers', mod: [-1, 0, -1] } ] },
    { id: 'games', name: 'Games', pips: [3, 5, 2, 3], incumbents: 'Roblox, Unity, Epic Games, EA, Tencent',
      warn: 'Nearly half of 2025’s Steam launches got fewer than 10 reviews. Hits are rare.', src: { n: 'PC Gamer, 2025', u: 'https://www.pcgamer.com/gaming-industry/more-than-19-000-games-launched-on-steam-this-year-but-almost-half-have-fewer-than-10-reviews' },
      products: [
        { name: 'Playtesting bots for indie studios', mod: [0, 1, -1] },
        { name: 'NPCs that remember what you did', mod: [0, 0, 0] },
        { name: 'A cosy farming game, made with AI', mod: [1, -1, 1] } ] },
    { id: 'health', name: 'Healthcare', pips: [4, 3, 1, 5], incumbents: 'Epic Systems, Oracle Health, Microsoft (Nuance), Optum',
      warn: 'Hospital sales take a year or two. Your runway does not.',
      products: [
        { name: 'Discharge notes written while the doctor talks', mod: [0, 0, 0] },
        { name: 'A prior-authorisation paperwork robot', mod: [-1, 1, -1] },
        { name: 'A skin-check app with a dermatologist on call', mod: [1, 0, 1] } ] },
    { id: 'legal', name: 'Legal', pips: [2, 4, 3, 4], incumbents: 'Thomson Reuters (Westlaw), LexisNexis, Harvey',
      warn: 'A well-funded leader and two incumbents bundle the same features.',
      products: [
        { name: 'Contract review for small landlords', mod: [0, 1, -1] },
        { name: 'A court-deadline tracker that never sleeps', mod: [0, 0, 0] },
        { name: 'An immigration paperwork assistant', mod: [0, 0, 1] } ] },
    { id: 'devtools', name: 'Developer tools', pips: [2, 5, 5, 5], incumbents: 'GitHub Copilot, Cursor, Cognition, Replit',
      warn: 'The model labs can ship your feature in a keynote.',
      products: [
        { name: 'A test-writing agent for legacy code', mod: [0, 0, 0] },
        { name: 'Code review that explains itself', mod: [0, 1, -1] },
        { name: 'Database migrations that cannot go wrong', mod: [0, -1, 1] } ] },
    { id: 'support', name: 'Customer support', pips: [2, 5, 4, 4], incumbents: 'Salesforce, Zendesk, Intercom, Sierra, Decagon',
      warn: 'Crowded, and buyers now want to pay per resolved ticket.',
      products: [
        { name: 'A support agent for plumbers and electricians', mod: [0, 0, 0] },
        { name: 'A refund-decision agent for online shops', mod: [0, 1, -1] },
        { name: 'A phone line AI for local councils', mod: [-1, -1, 1] } ] }
  ];

  C.motions = [
    { id: 'self', name: 'Self-serve', blurb: 'Card on a pricing page. Fast, cheap, small cheques.', sell: 0.75, inbound: 1.5, wom: 1.2, margin: 0 },
    { id: 'ent', name: 'Enterprise', blurb: 'Big contracts, long meetings, custom asks.', sell: 1.25, inbound: 0.45, wom: 0.65, margin: 4 },
    { id: 'svc', name: 'Done for you', blurb: 'You run it for them. Revenue now, margins thin.', sell: 1.1, inbound: 0.6, wom: 0.55, margin: -12 }
  ];

  C.actions = [
    { id: 'talk', name: 'Talk to users', attr: 'Vision', blurb: 'Raises fit and narrows its range.', start: true },
    { id: 'build', name: 'Build', attr: 'Coding', blurb: 'Raises product. Ship it dirty for speed and debt.', start: true },
    { id: 'sell', name: 'Sell', attr: 'Selling', blurb: 'New customers now. Depends on fit and product.', start: true },
    { id: 'market', name: 'Market', attr: 'Vision', blurb: 'Hype and inbound users. Costs cash.', start: true },
    { id: 'raise', name: 'Raise money', attr: 'Pitching', blurb: 'Fills the investor pipeline. Only these days move it.', start: true },
    { id: 'rest', name: 'Rest', attr: null, blurb: 'Health and morale.', start: true },
    { id: 'hire', name: 'Hire', attr: 'Network', blurb: 'Finds candidates and narrows their ratings.' },
    { id: 'research', name: 'Research', attr: 'Vision', blurb: 'Slow. Builds a moat against the giant and rivals.' },
    { id: 'network', name: 'Network', attr: 'Network', blurb: 'Warm intros, rumours, favours for later.' },
    { id: 'freelance', name: 'Freelance', attr: 'Selling', blurb: 'Cash now, nothing else. Seasons 1 and 2.' }
  ];

  // Cast. All fictional. Names checked by quick web search (see demo/BALANCE.md notes).
  C.cast = {
    cto: { name: 'Hana Vos', role: 'Co-founder and CTO', art: 'cofounder-cto', wants: 'To build it properly' },
    walt: { name: 'Walt Pemberly', role: 'Angel investor', art: 'investor-friendly', wants: 'To be useful, honestly' },
    della: { name: 'Della Strand', role: 'Partner, Kilnworth Capital', art: 'investor-shark', wants: 'Growth at any price' },
    tate: { name: 'Tate Wexler', role: 'CEO, Firstly', art: 'rival-ceo', wants: 'To be you, but earlier' },
    ingrid: { name: 'Ingrid Halloway', role: 'CEO, Omnilith', art: 'giant-ceo', wants: 'To own it or end it' },
    dev: { name: 'Dev Raman', role: 'Writes The Weekly Burn', art: 'journalist', wants: 'The true story' },
    gordon: { name: 'Gordon Pike', role: 'VP Operations, Pellbrook Group', art: 'enterprise-customer', wants: 'One small custom feature' },
    bea: { name: 'Bea Ishikawa', role: 'Intern', art: 'intern', wants: 'A desk' },
    ml: { name: 'Ezra Okoye', role: 'ML engineer', art: 'ml-engineer', key: true, salary: 210000, pron: 'he' },
    sales: { name: 'Callum Brodie', role: 'Sales lead', art: 'sales-lead', key: true, salary: 160000, pron: 'he' },
    design: { name: 'Noor Castell', role: 'Product designer', art: 'designer', key: true, salary: 150000, pron: 'she' },
    growth: { name: 'Tamsin Gale', role: 'Growth marketer', art: 'growth-marketer', key: true, salary: 140000, pron: 'she' },
    ops: { name: 'Leela Varma', role: 'Operations lead', art: 'ops-lead', key: true, salary: 135000, pron: 'she' },
    // Senders without a portrait get a monogram.
    landlord: { name: 'Your landlord', role: 'Owns the building', art: null },
    mum: { name: 'Mum', role: 'Calls on Sundays', art: null },
    friend: { name: 'Sam', role: 'Oldest friend', art: null },
    accountant: { name: 'Your accountant', role: 'Bills in six-minute units', art: null },
    bankers: { name: 'The bankers', role: 'Halberd & Finch, Calloway Brothers', art: null },
    conference: { name: 'A conference', role: 'Lanyards included', art: null },
    doctor: { name: 'Your doctor', role: 'Has seen this before', art: null },
    regulator: { name: 'State regulator', role: 'Fictional, sadly realistic', art: null },
    uncle: { name: 'Your uncle', role: 'Wired the money', art: null },
    system: { name: FM.GAME_NAME || 'Founder Mode', role: '', art: null }
  };

  C.keyHires = {
    ml: { traits: [
      { id: 'flight', name: 'Flight risk', text: 'Recruiters call weekly. Sometimes they answer.' },
      { id: 'tinkerer', name: 'Tinkerer', text: 'Cuts inference costs for fun. Margin improves.' } ],
      does: 'Builds every week and lowers inference cost.' },
    sales: { traits: [
      { id: 'overpromise', name: 'Overpromises', text: 'Sells features that do not exist yet.' },
      { id: 'closer', name: 'Closer', text: 'Deals close a little faster than they should.' } ],
      does: 'Sells every week without you.' },
    design: { traits: [
      { id: 'perfectionist', name: 'Perfectionist', text: 'Beautiful work, late.' },
      { id: 'listener', name: 'Listener', text: 'Sits in on support calls. Fit improves.' } ],
      does: 'Raises product and cuts churn.' },
    growth: { traits: [
      { id: 'viral', name: 'Viral or nothing', text: 'Hype spikes, and sometimes backfires.' },
      { id: 'steady', name: 'Steady hand', text: 'Hype holds up even in quiet weeks.' } ],
      does: 'Adds hype and inbound every week.' },
    ops: { traits: [
      { id: 'process', name: 'Process person', text: 'Templates, retros, a ticket for the ticket system.' },
      { id: 'glue', name: 'Quiet glue', text: 'Holds things together. You notice when she is out.' } ],
      does: 'Cuts churn and takes weight off you.' }
  };

  // Eleven fictional startups for the league table (one is the rival).
  C.league = [
    { id: 'firstly', name: 'Firstly', f: 1, rival: true },
    { id: 'mothwing', name: 'Mothwing', f: 3.2 },
    { id: 'opaline', name: 'Opaline', f: 5.5 },
    { id: 'gristmill', name: 'Gristmill', f: 1.8 },
    { id: 'larkspur', name: 'Larkspur Health', f: 2.4 },
    { id: 'wickwork', name: 'Wickwork', f: 0.7 },
    { id: 'pebblework', name: 'Pebblework', f: 0.45 },
    { id: 'tinfoil', name: 'Tinfoil Labs', f: 1.3 },
    { id: 'quarrylane', name: 'Quarrylane', f: 0.3 },
    { id: 'saltmarsh', name: 'Saltmarsh', f: 0.9 },
    { id: 'hallway', name: 'Hallway', f: 0.2 }
  ];
  C.giant = 'Omnilith';
  C.rivalCo = 'Firstly';
  C.sharkFund = 'Kilnworth Capital';
  C.pe = 'Brackwater Partners';
  C.paper = 'The Weekly Burn';
  C.customerCo = 'Pellbrook Group';

  // Founder's Handbook: 25 lessons, unlocked by living them. Our paraphrases, with sources.
  C.handbook = [
    { id: 'default', t: 'Default alive or default dead', x: 'If nothing changed, would revenue catch your costs before the money runs out? Know which you are.', u: 'https://paulgraham.com/aord.html', s: 'Paul Graham, "Default Alive or Default Dead?"' },
    { id: 'listen', t: 'Ask about the past, not the pitch', x: 'Ask users what they did and what hurt. "Would you buy this?" gets polite lies.', u: 'https://www.ycombinator.com/library/Iq-how-to-talk-to-users', s: 'Y Combinator, "How to Talk to Users"' },
    { id: 'unscalable', t: 'Do things that don’t scale', x: 'Early users are recruited by hand, one at a time. That is fine at the start.', u: 'https://paulgraham.com/ds.html', s: 'Paul Graham, "Do Things that Don’t Scale"' },
    { id: 'love', t: 'Ten fans beat a thousand shrugs', x: 'Build something a small group badly wants before trying to please everyone.', u: 'https://www.ycombinator.com/library/4D-yc-s-essential-startup-advice', s: 'Y Combinator, "Essential Startup Advice"' },
    { id: 'growth', t: 'Growth is the number', x: 'A startup is a company built to grow fast. Watch the weekly growth rate.', u: 'https://paulgraham.com/growth.html', s: 'Paul Graham, "Startup = Growth"' },
    { id: 'mvp', t: 'Ship small, then improve', x: 'The first version should be small and quick. Real users tell you what comes next.', u: 'https://www.ycombinator.com/library/6f-how-to-plan-an-mvp', s: 'Y Combinator, "How to Plan an MVP"' },
    { id: 'maker', t: 'Meetings break build days', x: 'Makers need long unbroken blocks of time. A meeting in the middle costs more than its hour.', u: 'https://paulgraham.com/makersschedule.html', s: 'Paul Graham, "Maker’s Schedule, Manager’s Schedule"' },
    { id: 'ramen', t: 'Ramen profitable', x: 'Revenue that covers the founders’ living costs changes every conversation after it.', u: 'https://paulgraham.com/ramenprofitable.html', s: 'Paul Graham, "Ramen Profitable"' },
    { id: 'distraction', t: 'Fundraising is a distraction', x: 'Raising pulls you away from the company. Traction does most of the work, and investors move as a herd.', u: 'https://paulgraham.com/fr.html', s: 'Paul Graham, "Fundraising"' },
    { id: 'fallthrough', t: 'Deals fall through', x: 'Plan as if no money is coming. Deals can collapse right up to signing.', u: 'https://paulgraham.com/fundraising.html', s: 'Paul Graham, "A Fundraising Survival Guide"' },
    { id: 'cofounder', t: 'Choose co-founders you trust', x: 'Fights between founders are one of the common ways startups die. Agree on vision and vesting early.', u: 'https://www.ycombinator.com/library/8h-how-to-find-the-right-co-founder', s: 'Y Combinator, "How to Find the Right Co-Founder"' },
    { id: 'hireslow', t: 'Hire slowly', x: 'Early hires shape the culture. A bad fit drains morale until it is resolved.', u: 'https://playbook.samaltman.com/', s: 'Sam Altman, "Startup Playbook"' },
    { id: 'competitors', t: 'Competitors rarely kill you', x: 'Most startups fail from the inside: no product users love, or a badly run company.', u: 'https://playbook.samaltman.com/', s: 'Sam Altman, "Startup Playbook"' },
    { id: 'margin', t: 'AI has a cost per request', x: 'Every customer adds inference cost. Know your gross margin; cheap plans can lose money at scale.', u: 'https://www.iconiq.com/growth/insights/state-of-ai-2026', s: 'ICONIQ, "State of AI 2026"' },
    { id: 'burnmult', t: 'Burn multiple', x: 'Net burn divided by new annual revenue: what each dollar of growth costs you. Under 1 is great; above 2 is worrying.', u: 'https://sacks.substack.com/p/the-burn-multiple-51a7e43cb200', s: 'David Sacks, "The Burn Multiple"' },
    { id: 'premature', t: 'Scaling too early', x: 'Many failed startups hired and spent before demand was proven.', u: 'https://www.foley.com/insights/publications/2026/09/record-startup-shutdowns-and-a-market-that-is-moving-forward/', s: 'Foley & Lardner, Sept 2026' },
    { id: 'foundermode', t: 'Founder mode', x: 'As companies grow, founders who stay close to the detail often do better than those who only manage managers.', u: 'https://paulgraham.com/foundermode.html', s: 'Paul Graham, "Founder Mode"' },
    { id: 'schlep', t: 'Boring is an opening', x: 'Founders avoid tedious problems. That is exactly where the openings are.', u: 'https://paulgraham.com/schlep.html', s: 'Paul Graham, "Schlep Blindness"' },
    { id: 'richking', t: 'Rich or king', x: 'Founders often trade control for money. Wanting both pulls in two directions.', u: 'https://hbr.org/2008/02/the-founders-dilemma', s: 'Noam Wasserman, HBR, "The Founder’s Dilemma"' },
    { id: 'preference', t: 'Read the preference', x: 'In a sale, investors take their money back or their share, whichever is larger. Founders split what is left.', u: 'https://www.bankingdive.com/news/capital-one-acquire-brex-5-billion-fintech/810335/', s: 'A sale below the last valuation, Banking Dive, Jan 2026' },
    { id: 'lockup', t: 'A pop is not money in the bank', x: 'A big first day does not predict month six. Insiders usually cannot sell until the lock-up ends.', u: 'https://privatebank.jpmorgan.com/nam/en/o/ipo-timeline-and-lock-up-period-what-you-should-know', s: 'J.P. Morgan, "IPO timeline and lock-up period"' },
    { id: 'wholelife', t: 'It takes your whole life', x: 'A startup takes over years of your life. Health and relationships are resources, and they run out too.', u: 'https://paulgraham.com/before.html', s: 'Paul Graham, "Before the Startup"' },
    { id: 'giveup', t: 'Startups die when founders give up', x: 'They rarely die from one blow. Staying alive buys time for luck.', u: 'https://paulgraham.com/die.html', s: 'Paul Graham, "How Not to Die"' },
    { id: 'symptom', t: 'Running out of cash is a symptom', x: 'Cash is how startups die. Poor product-market fit is usually why.', u: 'https://www.cbinsights.com/research/startup-failure-reasons-top/', s: 'CB Insights, startup failure reasons' },
    { id: 'mistakes', t: 'The usual killers', x: 'A single founder, a marginal niche, launching slowly, raising too much or too little, founder fights.', u: 'https://paulgraham.com/startupmistakes.html', s: 'Paul Graham, "The 18 Mistakes That Kill Startups"' }
  ];

  // Real headlines: from research/real-news.json. Effects are ours, badged In the game.
  C.news = [
    { id: 'news-2025-01-deepseek-selloff', d: [2025, 0, 27], h: 'Low-cost Chinese model triggers record one-day drop in Nvidia’s market value', src: 'Reuters (via Yahoo Finance)', url: 'https://finance.yahoo.com/news/chinas-deepseek-sets-off-ai-071458375.html', game: 'Model prices keep falling. Gross margin +1 point.', fx: { margin: 1 } },
    { id: 'news-2025-12-nvidia-groq-license', d: [2025, 11, 24], h: 'Nvidia licenses Groq’s inference technology and hires its leaders', src: 'Groq', url: 'https://groq.com/newsroom/groq-and-nvidia-enter-non-exclusive-inference-technology-licensing-agreement-to-accelerate-ai-inference-at-global-scale', game: 'Licence-and-hire deals are a real exit. From now on, acqui-hire offers come more often and pay 25% more.', fx: { licence: true } },
    { id: 'news-2026-01-capital-one-brex', d: [2026, 0, 22], h: 'Capital One agrees to buy corporate card startup Brex for $5.15 billion', src: 'Banking Dive', url: 'https://www.bankingdive.com/news/capital-one-acquire-brex-5-billion-fintech/810335/', game: 'That is nearly 60% below Brex’s 2021 valuation of $12.3 billion. If your own sale comes in under an old price, your preference terms decide the split. New Handbook lesson.', fx: { lesson: 'preference' } },
    { id: 'news-2026-01-amazon-layoffs', d: [2026, 0, 28], h: 'Amazon cuts about 16,000 jobs, its second large round since October', src: 'NBC News', url: 'https://www.nbcnews.com/business/business-news/amazon-cuts-16000-jobs-artificial-intelligence-rcna256280', game: 'Better candidates for 6 weeks: hire ratings +2.', fx: { hireBoost: 6 } },
    { id: 'news-2026-02-spacex-xai-merger', d: [2026, 1, 2], h: 'SpaceX acquires AI company xAI ahead of a planned IPO', src: 'Fortune', url: 'https://fortune.com/2026/02/02/elon-musk-spacex-xai-ipo-trillion/', game: 'Fewer, bigger model makers: gross margin −1 point.', fx: { margin: -1 } },
    { id: 'news-2026-02-claude-opus-4-6', d: [2026, 1, 5], h: 'Anthropic releases Claude Opus 4.6 with a 1M-token context window in beta', src: 'Anthropic', url: 'https://www.anthropic.com/news/claude-opus-4-6', game: 'A new model is out. Your CTO wants to talk about switching.', fx: { event: 'model-new' } },
    { id: 'news-2026-02-anthropic-series-g', d: [2026, 1, 12], h: 'Anthropic raises $30 billion at a $380 billion post-money valuation', src: 'Anthropic', url: 'https://www.anthropic.com/news/anthropic-raises-30-billion-series-g-funding-380-billion-post-money-valuation', game: 'Money pools at the biggest labs. Raising days 10% weaker for 4 weeks.', fx: { pipeMod: [-0.1, 4] } },
    { id: 'news-2026-03-openai-122b', d: [2026, 2, 31], h: 'OpenAI closes a $122 billion round at an $852 billion valuation', src: 'OpenAI', url: 'https://openai.com/index/accelerating-the-next-phase-ai/', game: 'Platform risk: if your moat is below 25, you lose 8% of revenue.', fx: { platform: 1 } },
    { id: 'news-2026-04-gpt-5-5', d: [2026, 3, 23], h: 'OpenAI launches GPT-5.5, aimed at agentic coding and computer use', src: 'OpenAI', url: 'https://openai.com/index/introducing-gpt-5-5/', game: 'Better models, fiercer competition. Developer tools: growth and valuations −4%.', fx: { space: ['devtools', -0.04] } },
    { id: 'news-2026-04-doj-colorado-ai-act', d: [2026, 3, 24], h: 'US Justice Department moves to join xAI’s challenge to Colorado’s AI discrimination law', src: 'US Department of Justice', url: 'https://www.justice.gov/opa/pr/justice-department-intervenes-xai-lawsuit-challenging-colorados-algorithmic-discrimination', game: 'Rules are uncertain. Healthcare and legal: growth and valuations −3%.', fx: { space: ['health', -0.03], space2: ['legal', -0.03] } },
    { id: 'news-2026-05-eu-ai-act-omnibus', d: [2026, 4, 7], h: 'EU lawmakers agree to delay high-risk AI Act obligations', src: 'Hogan Lovells Cadwalader', url: 'https://www.hlc.com/en/publications/eu-legislators-agree-to-delay-for-highrisk-ai-rules', game: 'Selling into Europe gets easier for now. Healthcare and legal: growth and valuations +3%.', fx: { space: ['health', 0.03], space2: ['legal', 0.03] } },
    { id: 'news-2026-05-cerebras-ipo', d: [2026, 4, 13], h: 'AI chipmaker Cerebras prices an upsized IPO above its range', src: 'Renaissance Capital', url: 'https://www.renaissancecapital.com/IPO-Center/News/119031/ai-chipmaker-cerebras-systems-prices-upsized-ipo-at-185-above-the-upwardly', game: 'The IPO window opens a crack. Market mood +3%.', fx: { mood: 0.03 } },
    { id: 'news-2026-05-gemini-3-5', d: [2026, 4, 19], h: 'Google introduces the Gemini 3.5 model family at I/O, starting with Flash', src: 'Google', url: 'https://blog.google/innovation-and-ai/technology/developers-tools/google-io-2026-collection/', game: 'A cheaper fast model: gross margin +2 points, and a pricing decision next week.', fx: { margin: 2 } },
    { id: 'news-2026-06-openai-confidential-ipo-filing', d: [2026, 5, 8], h: 'OpenAI confidentially files for an IPO, following Anthropic', src: 'TechCrunch', url: 'https://techcrunch.com/2026/06/08/following-anthropic-openai-files-confidentially-for-ipo/', game: 'A confidential filing is the first visible step to listing.', fx: {} },
    { id: 'news-2026-06-spacex-ipo', d: [2026, 5, 11], h: 'SpaceX prices a record $75 billion IPO', src: 'NPR', url: 'https://www.npr.org/2026/06/11/nx-s1-5853199/spacex-ipo-price-elon-musk', game: 'Public appetite for AI peaks. Market mood +4%.', fx: { mood: 0.04 } },
    { id: 'news-2026-06-spacex-cursor', d: [2026, 5, 16], h: 'SpaceX agrees to buy AI coding tool maker Cursor for $60 billion in stock', src: 'Crunchbase News', url: 'https://news.crunchbase.com/ma/spcx-acquires-ai-coding-cursor-largest-startup-ma-deal-2026/', game: 'Developer tools exits heat up: sale prices +10% in that space.', fx: { exitSpace: ['devtools', 0.1] } },
    { id: 'news-2026-08-stripe-openrouter', d: [2026, 7, 19], h: 'Stripe agrees to acquire AI model router OpenRouter', src: 'Stripe', url: 'https://stripe.com/newsroom/news/stripe-agrees-to-acquire-openrouter', game: 'Infrastructure buyers are shopping. Exit prices +3%.', fx: { exit: 0.03 } },
    { id: 'news-2026-08-nvidia-server-price-rise', d: [2026, 7, 22], h: 'Server makers tell customers that prices of Nvidia AI servers will rise more than 15%', src: 'Fortune', url: 'https://fortune.com/2026/08/22/nvidia-customers-ai-related-price-hikes-15-percent-vera-rubin-grace-blackwell-chips/', game: 'Compute bills +18% for 8 weeks, and gross margin −2 points.', fx: { margin: -2, gpu: 1 } },
    { id: 'news-2026-09-nvidia-hugging-face', d: [2026, 8, 3], h: 'Nvidia agrees to acquire Hugging Face for about $12.9 billion', src: 'Nvidia', url: 'https://blogs.nvidia.com/blog/2026/09/03/nvidia-to-acquire-hugging-face/', game: 'Retention packages matter: a sale from now on adds a stay bonus for you, 1% of the price, for two more years at the buyer.', fx: { stayBonus: true } },
    { id: 'news-2026-09-harvey-550m', d: [2026, 8, 9], h: 'Legal AI company Harvey raises $550 million at a $15.5 billion valuation', src: 'Harvey', url: 'https://www.harvey.ai/blog/harvey-raises-dollar550m-at-a-dollar155b-valuation-to-help-legal-teams-own-their-intelligence', game: 'Legal now has a leader with $550 million to spend. Legal: growth and valuations −2%.', fx: { space: ['legal', -0.02] } },
    { id: 'news-2026-09-claude-opus-5-5', d: [2026, 8, 22], h: 'Anthropic releases Claude Opus 5.5 at lower token prices', src: 'BNN Bloomberg (Reuters)', url: 'https://www.bnnbloomberg.ca/business/artificial-intelligence/2026/09/22/anthropic-unveils-claude-opus-55/', game: 'Cheaper tokens: gross margin +3 points, and a pricing decision next week.', fx: { margin: 3 } },
    { id: 'news-2026-11-anthropic-ipo', d: [2026, 10, 19], h: 'Anthropic lists on Nasdaq in the largest IPO on record', src: 'NPR', url: 'https://www.npr.org/2026/11/19/nx-s1-6042558/anthropic-ipo-breaks-records-100-billion', game: 'A big first day, then a drift. Market mood +3%.', fx: { mood: 0.03 } },
    { id: 'news-2026-12-challenger-november-cuts', d: [2026, 11, 3], h: 'Employers attribute about 21,000 November job cuts to AI', src: 'CFO Dive', url: 'https://www.cfodive.com/news/ai-related-job-cuts-resurge-november-layoffs/876337/', game: 'Public backlash builds. Hype −4.', fx: { hype: -4 } },
    { id: 'news-2026-12-cognition-78b', d: [2026, 11, 3], h: 'AI coding company Cognition raises over $3 billion at a $78 billion valuation', src: 'Cognition', url: 'https://cognition.com/blog/cognition-at-78b', game: 'Rivals can outspend you. Developer tools: growth and valuations −3%.', fx: { space: ['devtools', -0.03] } },
    { id: 'news-2026-12-baseten-series-g', d: [2026, 11, 3], h: 'AI inference platform Baseten raises $3 billion in a Series G', src: 'Baseten', url: 'https://www.baseten.co/blog/announcing-our-series-g/', game: 'Inference is becoming a utility: gross margin +1 point.', fx: { margin: 1 } },
    { id: 'news-2026-12-exa-series-d', d: [2026, 11, 9], h: 'AI search engine for agents Exa raises $500 million at a $7 billion valuation', src: 'Dealroom', url: 'https://dealroom.co/news/180330-exa-raises-500m-series-d-at-7b-for-its-ai-agent-search-engine/', game: 'Investors like anything agents buy. Market mood +2%.', fx: { mood: 0.02 } }
  ];

  // Imagined: after 16 Dec 2026. Fictional companies only.
  C.imagined = [
    { id: 'im-bundle', d: [2027, 0, 11], h: 'Omnilith bundles an AI assistant into every product at no extra cost', game: 'The giant is paying attention: a copycat feature is twice as likely, and thin moats leak customers.', fx: { giant: 1 } },
    { id: 'im-kilnworth', d: [2027, 1, 8], h: 'Kilnworth Capital closes a $2B growth fund and calls itself “patient”', game: 'More late-stage money around. Market mood +3%.', fx: { mood: 0.03 } },
    { id: 'im-mothwing', d: [2027, 2, 8], h: 'Mothwing raises at a $1B valuation on $9M of revenue', game: 'Froth: market mood +4%.', fx: { mood: 0.04 } },
    { id: 'im-rule', d: [2027, 2, 22], h: 'A state proposes plain-language explanations for automated decisions', game: 'Compliance work is coming. Expect a decision about it next week.', fx: { event: 'regulation' } },
    { id: 'im-firstly', d: [2027, 3, 5], h: 'Firstly announces a “pause to refocus” after a stadium sponsorship', game: 'The rival wobbles: its value drops in the league, and its customers may soon need a home.', fx: { rivalHit: 0.35 } },
    { id: 'im-pricewar', d: [2027, 8, 14], h: 'Omnilith starts a model price war; inference costs fall 40% in a month', game: 'Gross margin +4 points for everyone.', fx: { margin: 4 } },
    { id: 'im-slide', d: [2027, 11, 2], h: 'Public AI software stocks fall 18% in a fortnight', game: 'Market mood −6%.', fx: { mood: -0.06 } },
    { id: 'im-gristmill', d: [2028, 2, 20], h: 'Omnilith buys Gristmill for $1.4B, mostly for the team', game: 'Buyers are active. Exit prices +4%.', fx: { exit: 0.04 } },
    { id: 'im-tinfoil', d: [2028, 5, 12], h: 'Tinfoil Labs shuts down after its biggest customer builds it in-house', game: 'A reminder: one customer is not a market.', fx: {} },
    { id: 'im-window', d: [2028, 9, 3], h: 'Two AI app companies list in a week; both close above their offer', game: 'The IPO window is open. Market mood +5%.', fx: { mood: 0.05 } },
    { id: 'im-brackwater', d: [2029, 0, 9], h: 'Brackwater Partners raises a fund to buy “mature AI software”', game: 'Another buyer at the table. Exit prices +3%.', fx: { exit: 0.03 } },
    { id: 'im-omnislow', d: [2029, 0, 23], h: 'Omnilith’s growth slows; analysts ask what it will buy next', game: 'Strategic buyers feel pressure to acquire. Exit prices +2%.', fx: { exit: 0.02 } }
  ];

  // Colour notes: no decision, just the world talking. {company} etc. are filled in.
  C.colour = [
    { who: 'cto', s: [0, 1], t: 'Hana renamed the main code branch from “main” to “please”. So far it is working.' },
    { who: 'walt', s: [0, 1, 2], t: 'Walt: The best founders I know all have one thing in common. I’ll tell you what it is when I remember.' },
    { who: 'gordon', s: [0, 1, 2], t: 'Gordon: Our legal team has a question about your terms of service. It is question 1 of 41.' },
    { who: 'tate', s: [0, 1, 2], t: 'Tate posted a photo of Firstly’s new office. It has a slide between floors. There is one floor.' },
    { who: 'dev', s: [0, 1, 2, 3], t: 'Dev Raman: Off the record, nobody’s metrics are real. On the record, I’d love to see yours.' },
    { who: 'cto', s: [0], t: 'Hana: I bought a second monitor. It is for the error messages, so they have somewhere to live.' },
    { who: 'mum', s: [0, 1, 2], t: 'Mum: Your cousin got a promotion. No pressure. He says hello. He says “still doing the app?”' },
    { who: 'cto', s: [1, 2], t: 'Hana: Someone in the office keeps saying “that’s a feature, not a bug”. It is a bug. I checked.' },
    { who: 'della', s: [1, 2, 3], inv: 'della', t: 'Della: Quick one. Can you send last week’s numbers? And this week’s? And, ideally, next week’s?' },
    { who: 'walt', s: [1, 2], inv: 'walt', t: 'Walt: Saw your update. Love the direction. Which direction is it, again?' },
    { who: 'ingrid', s: [2, 3], t: 'Ingrid Halloway followed your company account. She follows 14 accounts. Three of them were acquired.' },
    { who: 'bea', s: [0, 1, 2], hire: 'bea', t: 'Bea made a one-slide explainer for her grandmother. Her grandmother now explains the product to sales prospects.' },
    { who: 'gordon', s: [1, 2, 3], t: 'Gordon: Our innovation team would like a lunch-and-learn. The lunch is yours to bring.' },
    { who: 'tate', s: [1, 2], t: 'Tate is on a podcast explaining your market. He is describing your product. He is calling it his.' },
    { who: 'cto', s: [2, 3], t: 'Hana: We now have a meeting to decide which meetings to cancel. I declined it.' },
    { who: 'dev', s: [2, 3], t: 'Dev Raman: Ranking AI startups by “vibes” this week. You came fourth. Firstly came first, for vibes.' },
    { who: 'ml', s: [1, 2, 3], hire: 'ml', t: 'Ezra: The model is fine. The model is always fine. It is the data that has opinions.' },
    { who: 'sales', s: [1, 2, 3], hire: 'sales', t: 'Callum rang a bell when a deal closed. Then a smaller bell for a meeting. Then a tiny bell for a reply.' },
    { who: 'design', s: [1, 2, 3], hire: 'design', t: 'Noor moved a button four pixels to the left. Sign-ups went up. Nobody can explain it, Noor least of all.' },
    { who: 'growth', s: [1, 2, 3], hire: 'growth', t: 'Tamsin filmed the office for a video. You are in it, apparently “authentically exhausted”.' },
    { who: 'ops', s: [1, 2, 3], hire: 'ops', t: 'Leela found three software subscriptions nobody uses. She cancelled two and kept one “to study”.' },
    { who: 'friend', s: [0, 1, 2, 3], t: 'Sam: Drinks Thursday? Or the Thursday after? Or just tell me when the app is done.' },
    { who: 'walt', s: [0], t: 'Walt: An angel investor tip. Never tell an investor your runway. Unless they ask. Then say “plenty”.' },
    { who: 'cto', s: [3], t: 'Hana: There are 300 people here. I know the names of about 40. The coffee machine knows all of them.' }
  ];

  // Titles and epitaphs for the score card.
  C.titles = {
    ipo: ['The Bell Ringer', 'Ticker Symbol Achieved', 'Public, Somehow'],
    acquired: ['Acquired, With Feelings', 'The Exit Interview', 'Sold to the Highest Folder'],
    private: ['Still Private, Still Here', 'The Long Game', 'Nobody’s Portfolio'],
    bankrupt: ['Default Dead', 'The Lights Went Off', 'Runway: Zero'],
    stepped: ['Stepped Down', 'The Body Voted'],
    removed: ['Chief Vision Officer', 'Removed by the Board'],
    quit: ['Walked Away', 'Out of Reasons'],
    firesale: ['Sold for Parts', 'The IP Went to a Good Home']
  };
})(typeof window !== 'undefined' ? window : globalThis);
