# Founder Mode: game design research

Researched 16 December 2026. Every figure has a source link and a date. **Inference** means my reasoning, not a sourced fact. **Unverified** means I found the claim but could not confirm it at the original source.

---

## 1. Why Football Manager holds attention

**The inbox is the game.** Sports Interactive's (SI) own usage data showed that "use of the 'Home' screen in previous editions was limited, with most of your time spent in the Inbox". So FM26 merged the two into one "Portal" with All / New / Tasks / Unread filters and an action panel for decisions waiting on you ([SI, FM26 UI feature, undated, 2025](https://footballmanager.com/fm26/features/fm26s-reimagined-user-interface)). Lesson: the weekly loop should be *read messages → decide → Continue*, not a tour of menus.

**Continue plus pending decisions.** I found no SI source on the Continue button itself. **Inference:** it works because each press resolves some open questions and opens new ones (a transfer bid, an injury, a board meeting), so you rarely stop at a clean break. Civilization's "one more turn" is the same effect, and a 2025 Aftermath podcast warns it can keep people clicking "even when they aren't enjoying themselves" ([Aftermath, 2025](https://aftermath.site/aftermath-hours-podcast-civilization-vii-one-more-turn)).

**Attributes, hidden attributes and scouting.** Attributes for players you know little about are shown as ranges or greyed out, and the ranges narrow as scouting knowledge grows. Some traits (Consistency, Injury Proneness, Adaptability) are never shown. Scouts can only mention them as pros or cons in reports ([fan guide, fmscout, FM11 era](https://www.fmscout.com/a-FM11-Guide---Scouting--Player-Search.html); [sortitoutsi, FM26](https://sortitoutsi.net/content/74854/fm26-hidden-attributes-explained)). Uncertainty you can pay to reduce is a decision in itself. Founder Mode equivalents: a hire's real skill, an investor's real temperament, a market's real size.

**Player-made stories.** Players "wind up creating their own alternate history" of football ([Game Informer, Ian Boudreau, 25 Nov 2016](https://gameinformer.com/b/features/archive/2016/11/25/letting-players-tell-the-story-simulation-games-as-narrative-machines)). Miles Jacobson: "we don't make games for gamers; we make games for football fans" ([PC Gamer, 2012](https://www.pcgamer.com/football-manager-2013-miles-jacobson-interview)). Our version: make it for people who follow startup news, not for tycoon-game veterans.

**Season rhythm.** **Inference:** FM's transfer windows, deadline day and end-of-season reviews give natural cliffhangers. Our equivalents are fundraising windows, quarter-end and demo days.

**Scale.** FM24 sold 7 million ([PC Gamer, 12 Feb 2024](https://pcgamer.com/football-manager-2024-sells-7-million-and-pays-tribute-to-the-incredible-community-of-players-that-we-first-started-talking-to-directly-in-the-internets-infancy-in-the-early-90s)). FM26 passed 2.5 million players across platforms within about a week, according to SI ([Football Gaming Zone, 12 Nov 2025](https://footballgamingzone.com/football-manager/football-manager-26-hits-2-5-million-players/)). It had "the biggest launch in the history of GSD" weekly European charts ([Wccftech citing The Game Business, 14 Nov 2025](https://wccftech.com/football-manager-26-knocks-battlefield-6-out-of-eu-sales-charts-top-spot-with-the-biggest-launch-in-gsd-weekly-charts-history/)).

**FM26's interface: what went wrong.**
- SI's stated design goals were "Efficiency, Familiarity, and Predictability", tiles that open into cards, a top navigation bar, readable fonts and contrast, and one shared UI system across platforms ([SI](https://footballmanager.com/fm26/features/fm26s-reimagined-user-interface)).
- Steam reviews fell to "Mostly Negative" at launch ([PC Gamer, Nov 2025](https://www.pcgamer.com/games/sim/football-manager-26-launches-straight-into-a-relegation-battle-as-steam-reviews-plummet-to-mostly-negative-been-playing-since-1993-and-this-is-the-worst-one)).
- TechRadar said development "caters more towards [console players], leading to a complete UI overhaul". The reviewer found it "beyond frustrating when I'd go somewhere I expected something to be, and it inexplicably wasn't", and reported "long text wrapping and obscuring other text" ([TechRadar, Ford James, 12 Nov 2025](https://www.techradar.com/gaming/football-manager-26-review)).
- PC Gamer scored it 75: a fantastic match engine, but "like treacle everywhere else" ([PC Gamer, Phil Iwaniuk, 30 Oct 2025](https://www.pcgamer.com/games/sports/football-manager-26-review)).
- Critics said the touch-friendly tiles traded density for simplicity and broke desktop habits ([Galaxus/Digitec, Nov 2025](https://www.galaxus.de/en/page/football-manager-26-is-floundering-in-an-interface-labyrinth-40507). I could not open this page; the summary comes from search results, so treat it as unverified).
- SI then shipped navigation fixes, including an overhauled navigation in 26.1.2 ([Operation Sports, Jan 2026](https://www.operationsports.com/fm-26-26-1-2-patch-brings-navigation-enhancements-and-stability-fixes). Unverified: the page blocked fetching).

**Doing better on a phone (inference from the above):** design for the phone from the start; do not shrink a desktop layout or stretch a console one. Keep one fixed home (the inbox), every screen at most two taps from it, and the same place for the same thing every week. Use summary cards that open into detail, not tiles with no detail behind them. Test text at the largest system font size so wrapping never hides numbers.

---

## 2. Comparable games: what to borrow, what to avoid

| Game | Borrow | Avoid |
|---|---|---|
| **Game Dev Story** (Kairosoft, 2010) | A tiny office that grows and visibly changes, and short cycles from release to review score. Top ten in iPhone sales in its first week ([Wikipedia](https://en.wikipedia.org/wiki/Game_Dev_Story)). | One combination that always works, which players solve and then grind. |
| **Game Dev Tycoon** (Greenheart, 2013) | Garage → offices → R&D lab → hardware lab, with eras unlocking as you go ([Wikipedia](https://en.wikipedia.org/wiki/Game_Dev_Tycoon)). The piracy joke built into the cracked version shows how far a dry, self-aware event can spread ([PC Gamer, Apr 2013](https://www.pcgamer.com/indie-development-sim-game-dev-tycoon-gives-pirates-a-taste-of-their-own-torrenting/)). Metacritic: PC 68, iOS 89, Switch 81. SteamSpy estimates 1–2M Steam owners ([SteamSpy](https://www.steamspy.com/dev/Greenheart+Games); estimate only). | Being seen as a near-copy of Game Dev Story ([Wikipedia](https://en.wikipedia.org/wiki/Game_Dev_Tycoon)). |
| **Startup Company** (Hovgaard, 2020) | Clear early goals: build features, add hosting, market. "Very Positive", 80% of 2,899 reviews ([Steam](https://store.steampowered.com/app/606800/Startup_Company/), viewed Dec 2026). SteamSpy estimates 200k–500k owners ([SteamSpy](https://steamspy.com/dev/Hovgaard+Games)). | Long stretches of watching servers and office décor. Founder Mode is about the founder's choices, not building furniture. |
| **Software Inc.** (Coredumping) | A deep simulated market where history diverges each run ([Steam](https://store.steampowered.com/app/362620/Software_Inc)). | Its steep learning curve and grind, which are recurring complaints ([Gamebrain aggregate](https://gamebrain.co/game/software-inc)). |
| **Mad Games Tycoon 2** | "Very Positive" across 7,175 reviews ([Steam](https://store.steampowered.com/app/1342330), viewed Dec 2026). | A weak tutorial, which reviewers criticised in the first game ([But Why Tho, 26 Nov 2019](https://butwhytho.net/2019/11/26/review-mad-games-tycoon-just-needs-a-better-tutorial/)). |
| **Reigns** (Nerial, 2016) | One gesture per card. Four meters (church, army, people, wealth), and the reign ends if *any* meter becomes "completely filled or empty". Each death passes to a new ruler, and unlocks carry over ([Wikipedia](https://en.wikipedia.org/wiki/Reigns_(video_game))). Two million sold by Aug 2019 (same). Alliot built it on the gap between a simple swipe and its large consequences ([GDC 2017](https://gdcvault.com/play/1024278/The-Casual-(but-Regal)-Swipe)). | Choices with no reasoning behind them. Our numbers must explain why things happened. |
| **Slay the Spire** | A three-act run on a branching map. Every run, won or lost, earns unlocks. Ascension adds up to 20 levels of extra difficulty. A daily challenge uses the same seed for everyone ([Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)). 1.5M sold by Mar 2019 (same). | Grind-gated unlocks that block the core game. |
| **Balatro** | Short targets (antes and blinds) with a shop between rounds. Stakes add difficulty, and new decks unlock ([Wikipedia](https://en.wikipedia.org/wiki/Balatro)). Over 5M sold by Jan 2025, about half after the Sept 2024 mobile launch ([Gematsu, Jan 2025](https://www.gematsu.com/2025/01/balatro-sales-top-five-million); [Wikipedia](https://en.wikipedia.org/wiki/Balatro)). Proof that a premium, run-based game sells on phones. | — |
| **Civilization** | Overlapping goals at different timescales. Soren Johnson credits this to Railroad Tycoon, with Civ taking it further ([GamesRadar, 22 Feb 2008](https://www.gamesradar.com/uk/civilized-conversation-with-soren-johnson/); summary from search, page truncated). | Compulsion without enjoyment (see Aftermath above). |
| **The Founder** (Francis Tseng, 2017) | A sharp satirical voice. You start in a bedroom in 2001 and run to 2020. "Growth and profits are the only indicators of success" ([Engadget, 27 Jan 2017](https://www.engadget.com/2017/01/27/the-founder-silicon-valley-startup-game/)). Tseng: "you can't keep growing forever" ([Vice](https://www.vice.com/en/article/disrupt-the-industry-startup-simulator-game)). Funded on Kickstarter in 2016 and released free ([Boing Boing, Aug 2016](https://boingboing.net/2016/08/17/kickstarting-the-founder.html)). | Cynicism as the only note. Our dry humour should still let you win. |

**Who already occupies this space:**
- **Model Co.** (TiredRocks, 24 Jul 2026): a "cozy retro management sim about running an AI lab". It has training bets, burnout, poaching, payroll game over, an IPO with an "AI-bubble sentiment meter", and even a difficulty mode called "Founder Mode". It sells for about $2 and had 1 review when viewed ([Steam](https://store.steampowered.com/app/4894580/)). **Note the name clash.**
- **Software CEO** (Deltacraft, demo 2 Sep 2025): garage to tech giant, with SaaS, technical debt and burnout ([Steam](https://store.steampowered.com/app/3985150)).
- **Nell Watson's Founder Life** (2022): balance health, wealth and happiness across five episodes. 15 reviews ([Steam](https://store.steampowered.com/app/1972890/Nell_Watsons_Founder_Life)).
- Several other AI-startup and idle titles were listed or upcoming in search results ([Steam search, Dec 2026](https://store.steampowered.com/app/4779560/Idle_Startup/)).

**Frank read (inference):** the theme is crowded but thin. No one owns "Football Manager for founders" with real-world texture, a dry voice and a phone-first design. The risk is looking like another cheap AI-lab clicker. Differentiate with characters, events and a founder life story, not with the theme itself.

---

## 3. Retention that suits a pay-once game

**Loops**
- **Short (one week, about 20–40 seconds):** read 2–4 inbox items, set the weekly split, press Continue, see the results.
- **Medium (a month or quarter, a few minutes):** a goal such as hitting MRR before the investor meeting, then a review.
- **Long (the run):** the funding stage ladder, then an exit and a score.
- Mobile sessions are short. GameAnalytics' 2024 data gives a median session of 5–6 minutes, 8–9 for the top quartile ([GameDev Reports, 17 Feb 2025](https://gamedevreports.substack.com/p/gameanalytics-mobile-gaming-benchmarks)). **Inference:** one quarter of game time should fit one sitting.

**Overlapping goals:** always keep a weekly, a monthly and a run-level target open at once, so stopping always leaves one nearly done (the Civilization pattern above).

**Cliffhangers:** end each quarter on an open question, for example "Term sheet arrives Monday".

**Near-misses and variable outcomes:** show the odds before a choice and the roll afterwards, such as "62% chance; you got the bad outcome". Variety comes from the world, not from paid boxes.

**Meta-progression:** follow Slay the Spire and Balatro. Every run, won or lost, unlocks a founder background, a problem space or a harder setting. Add a daily challenge with a shared seed ([Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)).

**Shareable results:** Wordle took off after it added a copyable emoji grid that shows *how* you did without spoilers. An early player made the first grids by hand ([Game Developer, GDC 2022](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)). It also had no ads and no sign-up ([NPR, 14 Jan 2022](https://www.npr.org/2022/01/14/1072980440/a-simple-word-game-is-the-newest-social-media-phenomenon)). Our version is a score card with exit value, weeks survived, a one-line epitaph and a small grid of quarters.

**Dark patterns to avoid.** These categories come from Zagal, Björk & Lewis, "Dark Patterns in the Design of Games", FDG 2013 ([Chalmers record](https://research.chalmers.se/en/publication/177148)). The examples below are my glosses; I could not open the full paper. A 2020 counter-paper warns the label can be applied too loosely ([Deterding et al., DiGRA 2020](https://eprints.whiterose.ac.uk/156460/1/DiGRA_2020_paper_189.pdf)).
- **Playing by appointment and timers:** energy and wait-to-play. These punish players who have lives.
- **Grinding:** repeating the same week to farm stats.
- **Pay to skip, and loot boxes:** ruled out by pay-once anyway. Do not add them later.
- **Social obligation:** pestering friends or guilt streaks.
- **Fake scarcity, and FOMO from limited-time content.**
- **Hidden odds:** always show probabilities.
- **Compulsion without enjoyment** (Aftermath, above). Offer natural save-and-quit points at quarter ends.

---

## 4. Mobile-first patterns for a dense management game

- **Thumb reach:** in observations of 1,333 people, 49% used one hand, 36% cradled the phone and 15% used two hands. 67% of one-handed users tapped with the right thumb ([Hoober, UXmatters, Feb 2013](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php)). Put Continue and the main choices in the bottom third, and keep reading material at the top.
- **Targets and text:** Apple says controls should be "at least 44 points x 44 points" ([Apple design tips](https://developer.apple.com/design/tips)). The iOS default text size is 17 pt and the minimum is 11 pt ([HIG mirror](https://unpkg.com/apple-hig-mcp@1.1.3/content/accessibility.md); not confirmed on Apple's own site). **Inference:** 16–17 px body text, nothing under 12 px, and numbers at least 20 px.
- **Cards versus tables:** use cards for decisions and people, and single-column ranked lists for comparisons. FM26 shows the risk: tiles must open into real detail, and text wrapping must never hide data (TechRadar, above). Allow at most one horizontal scroll, and never inside a modal.
- **Onboarding in under 60 seconds (inference, built on Reigns and Wordle):** three taps (background → problem space → product), a pre-filled first week, then Continue. Teach each system the first time it matters ("Your cash will last 9 weeks"), not up front. No account needed to play the demo.
- **Session length:** about 5 minutes is typical (GameAnalytics, above). Autosave every week and resume straight into the inbox.

---

## 5. Balancing

- **One dominant strategy:** "Given the opportunity, players will optimize the fun out of a game." A dominant strategy "takes away choice", so make "a specific decision … right in some circumstances but not in others". Johnson's fix for Civ city-spam was a maintenance cost that scaled with city count ([Soren Johnson, 12 Jun 2011](https://www.designer-notes.com/game-developer-column-17-water-finds-a-crack/)). For us, that means rising costs per extra unit of an action (sales calls, fundraising meetings) and counter-pressure (all R&D and no sales means runway burns).
- **Two-sided failure (Reigns):** a reign ends when a meter is completely full *or* empty ([Wikipedia](https://en.wikipedia.org/wiki/Reigns_(video_game))). Apply this to health, investor pressure and hype. Too much hype brings scrutiny and a backlash event.
- **Death spirals:** **Inference:** cap how fast bad news can compound. Offer lifelines with real costs (a bridge loan, layoffs, a down round), and give a warning several weeks before cash runs out, never a surprise.
- **Runaway leads:** **Inference:** success should bring larger, harder problems, the way RimWorld's storyteller scales threats with colony wealth ([RimWorld wiki](https://rimworldwiki.com/wiki/AI_Storytellers)). This is also the structure of the TV series in section 7.
- **Tune with data:** Mega Crit logged every choice and treated pick rate and win rate as the key numbers. One card went from rarely picked to "totally broken" and then to fixed ([Game Developer, 27 Feb 2018](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)). Record the weekly split, the event choices and the cause of death for every demo run.
- **Teach through consequences:** show cause and effect in the post-week summary ("Churn rose 4% because no one answered support"). The game should show you why something happened, not lecture you beforehand.

---

## 6. Crowdfunding

**Figures**
- Video games on Kickstarter have raised $377M across 5,526 campaigns since 2009, an average of $68.2K. The overall success rate is 32%. 81.8% of funds came from goals of $500K or less. No goal of $2.5M or more has succeeded. February is the best month to launch (35%) and December the worst (28%) ([Narwhal via GameDev Reports, 6 Nov 2025](https://gamedevreports.substack.com/p/kickstarter-in-2025-and-before)).
- 2024: $26M pledged to 441 successful video game campaigns, the most successful campaigns in Kickstarter's 15 years ([Kickstarter, undated, not opened; figures via search summary](https://updates.kickstarter.com/kickstarter-biggest-platform-for-games/)).
- 2025: about $26M across 443 funded projects, according to ICO Partners (from a search summary; unverified).
- Q1 2026 was "the strongest first quarter for video games on Kickstarter in 13 years", with two campaigns past $1M ([Kickstarter, 4 May 2026](https://updates.kickstarter.com/video-games-are-leveling-up-on-kickstarter/)).

**What strong pages include**
- **A playable demo.** Nimbatus raised $75K against a $20K goal (369%). Its free demo grew the newsletter from 1,000 to 50,000 in four weeks, and "most money for the Kickstarter came in through the demo" ([Game Developer, 7 Feb 2018](https://www.gamedeveloper.com/business/nimbatus-how-a-free-demo-got-our-game-funded)).
- **A short video.** Kickstarter says projects with compelling videos "tend to succeed at a much higher rate". The often-quoted "50% vs 30%" is secondhand and unverified ([WeWork](https://www.wework.com/ideas/professional-development/make-kickstart-video-works)).
- **Few, clear tiers that include each other.** Have a low-priced digital copy tier, and never sell a "less-complete" version of the game ([Game Developer, 11 tips; advice via search summary, unverified](https://gamedeveloper.com/business/11-video-game-kickstarter-tips-from-successfully-funded-indies)).
- **A modest goal.** See the Narwhal goal data above.

**Inference:** the pitch page should open with the demo above the fold, then a 60–90 second gameplay video, a screenshot of a shareable score card, a plain pay-once promise ("no in-game purchases, ever"), and the team. The owner has not given a funding target or reward prices, so the page has none yet.

---

## 7. Storyline inspiration: HBO's *Silicon Valley* (2014–2019)

*This is for inspiration only. Founder Mode uses no names, characters, companies, catchphrases, plots or jokes from the show, and must never suggest any connection with HBO.*

**Facts.** Six seasons and 53 episodes, created by Mike Judge, John Altschuler and Dave Krinsky. A programmer starts a company around a compression algorithm and fights to keep it alive against larger firms. Rotten Tomatoes scores ran from 89% to 100% per season, and it earned five straight Emmy nominations for Outstanding Comedy Series ([Wikipedia](https://en.wikipedia.org/wiki/Silicon_Valley_(TV_series))).

**Structure: each win causes the next disaster.**
- Co-showrunner Alec Berg on giving the team a run of success: "we did try that. It wasn't nearly as much fun to write when they weren't struggling" ([Fortune, 8 Dec 2019](https://fortune.com/longform/silicon-valley-series-finale-alec-berg-mike-judge-interview)).
- A critic: whenever they neared success "they'd have the rug pulled out from under them and have to start all over again next season" ([Stanford Daily, 4 Nov 2019](https://stanforddaily.com/2019/11/04/a-triumphant-send-off-for-silicon-valley/)).
- The warning: "the frantic reshufflings … average out into a flat line", and "the show loses something essential when things are going well" ([The Week, Lili Loofbourow, 1 May 2017](https://theweek.com/uk/articles/695218/sisyphus-silicon-valley)).
- **Inference:** reversals need lasting progress underneath them. A setback should change the board, not reset it.

**Escalation.** The scale grew season by season, from a garage app to platform questions. The final arc asked whether the creator should "protect it? … Can he sell it?" ([Fortune](https://fortune.com/longform/silicon-valley-series-finale-alec-berg-mike-judge-interview)). Berg's takeaway: "inventing things may not always be good for us" (same).

**Characters that drive it** (generic roles, [Wikipedia](https://en.wikipedia.org/wiki/Silicon_Valley_(TV_series))):
- an anxious, brilliant founder
- a loud promoter or landlord with equity
- two bickering engineers (a critic notes one's "best moments always come from besting" the other, [Stanford Daily](https://stanforddaily.com/2019/11/04/a-triumphant-send-off-for-silicon-valley/))
- a loyal, over-earnest operations person
- an eccentric investor
- a big-tech CEO as rival

**Making tech and funding funny and clear.**
- Berg: "if you attach emotion to all that jibber-jabber, it works" ([Fortune](https://fortune.com/longform/silicon-valley-series-finale-alec-berg-mike-judge-interview)).
- Consultant Todd Silverstein: "It's rarely a technical detail, that's kind of the icing on the cake". The room starts from "What would you be thinking about in this situation?" ([Scale VP, 22 May 2017](https://www.scalevp.com/blog/how-hbos-silicon-valley-captures-the-startup-experience-with-todd-silverstein-silicon-valley)).
- Scripts sometimes had a "tech jargon here" placeholder that consultants filled in later ([Paste, 19 Aug 2016](https://www.pastemagazine.com/tech/silicon-valley/just-how-accurate-is-silicon-valley-creators-share)).

**How it researched.**
- "We realized we had to treat Pied Piper like it was an actual start-up." Season 3 consulted more than 250 people, and "every diagram was vetted" ([Popular Science, 25 Apr 2016](https://www.popsci.com/how-hbos-silicon-valley-charmed-tech-industry/)).
- Each season began with trips to Seattle, the Bay Area and Palo Alto asking "What's the latest thing?" ([Fortune](https://fortune.com/longform/silicon-valley-series-finale-alec-berg-mike-judge-interview)).
- The "Weissman score" was invented for the show by a Stanford professor and a student ([Wikipedia](https://en.wikipedia.org/wiki/Silicon_Valley_(TV_series))).
- Silverstein: "everything they encounter has happened to someone that we know" ([Scale VP](https://www.scalevp.com/blog/how-hbos-silicon-valley-captures-the-startup-experience-with-todd-silverstein-silicon-valley)).

**What critics and founders said.**
- TechCrunch: "pretty reflective of today's Silicon Valley", though the characters are "caricatures", and it flagged the lack of women as "a serious flaw" ([TechCrunch, 4 Apr 2014](https://techcrunch.com/2014/04/04/mike-judge-silicon-valley-review/)).
- Elon Musk: "None of those characters were software engineers" (same).
- Founders find it "too real to relive". It got right being noticed at a launch competition, "accepting funding and refusing acquisition", hiring, and "burning the midnight oil to meet demands of investors" ([Fortune, 26 Apr 2016](https://fortune.com/2016/04/26/hbo-silicon-valley-startup-life/)).
- Dan Lyons: insiders think "they're making fun of that other guy over there, not us" ([Paste](https://www.pastemagazine.com/tech/silicon-valley/just-how-accurate-is-silicon-valley-creators-share)).

### (a) Reusable story patterns for Founder Mode (all examples are original)

1. **The win that sends a bill.** *Example:* your launch post trends, and next week's inference bill is 30× budget. *Lesson:* growth costs cash before it earns it.
2. **The generous term sheet.** *Example:* a record valuation that comes with 2× liquidation preference and a board seat. *Lesson:* the terms matter more than the headline number.
3. **Co-founders disagree on what the company is.** *Example:* your CTO wants an open-source developer tool and you want enterprise sales. It blows up during a customer call. *Lesson:* agree on vision and vesting early.
4. **A giant ships your feature for free.** *Example:* a platform company adds your core feature to its suite. *Lesson:* distribution and focus on a narrow market beat features.
5. **The tempting shortcut.** *Example:* count free trials as revenue in the deck. Due diligence finds it three months later. *Lesson:* metrics you fudge come back during diligence.
6. **The side project people actually want.** *Example:* nobody buys the product, but people beg for the internal dashboard you built. *Lesson:* follow the demand you can see.
7. **The grown-up hire.** *Example:* a seasoned COO brings process, and the early engineers revolt. *Lesson:* each stage of growth needs different people.
8. **The lowball offer when cash is low.** *Example:* an acqui-hire offer arrives the week before payroll. *Lesson:* runway decides who has the leverage.
9. **Debt comes due in public.** *Example:* the shortcut you shipped in week 3 crashes during your biggest demo. *Lesson:* speed now means fixing it later.
10. **The founder is the single point of failure.** *Example:* low health, and you sleep through the partner meeting. *Lesson:* sustainable pace is a strategy.

### (b) Arcs

**10–15 minute demo (about 12 weekly turns, 4 acts):**
1. Garage (weeks 1–3): set up, first users.
2. First win (weeks 4–6): traction, which triggers pattern 1.
3. The raise (weeks 7–9): term sheet choice (pattern 2) plus a co-founder clash (pattern 3).
4. The reckoning (weeks 10–12): a rival move or outage (pattern 4 or 9), then an exit offer (pattern 8). Accept it, or end on a cliffhanger with a score card.

**Full game (seasons are funding stages):** Pre-seed → Seed → Series A → Series B → Growth → Exit (IPO or acquisition). Each season closes on a milestone win that opens the next season's main problem. Every season ends with a review (board letter and press clippings), and at least one choice carries forward permanently. That avoids the "flat line" the critics complained about.

---

## Top 15 design rules for Founder Mode

1. **The inbox is home.** Every week starts and ends there. *(SI data: most FM time is spent in the Inbox, §1)*
2. **Continue always leaves something open.** Each turn resolves something and opens something new. *(FM, Civ, §1–2)*
3. **Every win creates the next problem, but progress is kept.** *(Berg; The Week, §7)*
4. **Hidden truths are revealed by spending time or money.** Hire skill, investor temperament and market size start as ranges. *(FM scouting, §1)*
5. **No dominant strategy.** Rising costs per extra unit of an action, and counter-pressure on every focus. *(Johnson, §5)*
6. **Failure is two-sided.** Too little or too much hype, cash pressure, or work both hurt. *(Reigns, §2, §5)*
7. **Warn before death.** Show runway weeks at all times and offer costly lifelines, so there are no surprise game overs. *(§5)*
8. **Explain outcomes, never lecture.** Every result names its cause. *(§5)*
9. **Make it work on a phone first.** One-thumb Continue in the bottom third, 44-pt targets, text never under 12 px, and no text overlapping numbers. *(Hoober; Apple; FM26 critiques, §1, §4)*
10. **Playing within 60 seconds.** Three taps, no account, and each system taught when it first matters. *(Wordle; Reigns, §3–4)*
11. **One quarter fits one 5-minute sitting**, with autosave and a natural stopping point. *(GameAnalytics, §3)*
12. **Every run unlocks something**, plus a daily shared-seed challenge. *(Slay the Spire; Balatro, §2–3)*
13. **A spoiler-free share card** with exit value, a quarter grid and an epitaph. *(Wordle, §3)*
14. **Pay once, with no timers, energy, loot boxes or hidden odds, ever.** *(Zagal et al., §3)*
15. **Write emotion first, tech detail second, and check the detail with real founders.** *(Berg; Silverstein; Popular Science, §7)*

---

**Gaps**
- I found no primary SI source on the Continue button; that part is inference.
- The Zagal paper's full pattern list was not reachable; I used my own glosses.
- Kickstarter's 2025 game totals and its video statistic are secondhand.
- The Galaxus and Operation Sports FM26 pages blocked fetching.
- I found no developer source for RimWorld's storyteller design.
- Founder reactions to *Silicon Valley* are anecdotal; no survey exists.
- Model Co.'s use of "Founder Mode" as a difficulty name is worth a trademark check.
