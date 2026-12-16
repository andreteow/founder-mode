# Founder Mode: balance report

How to reproduce: `node demo/tests/bots.js 1000 --write` (about 25,000 simulated games; both tables below are rewritten in place). Unit tests: `node demo/tests/test.js` (41 pass).

Each strategy plays 1,000 games on the default difficulty (Accelerator, $125,000 for 7%) unless the row names another. Founder, market, product and sales motion are drawn at random per game, except in the founder and market rows, which fix one of them.

- **random**: every day and every choice picked at random; the hiring plan at random.
- **balanced**: a sensible heuristic player. Rests when tired, raises when runway is short, talks to users while fit is low, then builds and sells. Picks the hiring plan from the game's own forecast, and never a plan whose forecast warns of a short landing. Sells to the giant when runway is short or fit is weak; lists if eligible at the end.
- **only-X**: puts X on all five weekdays every week and answers choices like the balanced player.
- Score = company value at the end plus what the founder took home.

<!-- table -->
| Strategy | Games | Lose | Sell | IPO | Private | Median weeks | Median score | Mean take-home | Cash deaths without 3 warnings |
|---|---|---|---|---|---|---|---|---|---|
| random | 1000 | 74.1% | 21.5% | 0.0% | 4.4% | 19 | $6.20M | $10.1M | 0 |
| balanced | 1000 | 30.3% | 55.9% | 13.8% | 0.0% | 23 | $598.2M | $398.1M | 0 |
| only-talk | 1000 | 78.3% | 21.7% | 0.0% | 0.0% | 22 | $116k | $2.30M | 0 |
| only-build | 1000 | 69.7% | 30.3% | 0.0% | 0.0% | 22 | $116k | $2.74M | 0 |
| only-sell | 1000 | 57.8% | 42.1% | 0.1% | 0.0% | 22 | $116k | $23.0M | 0 |
| only-market | 1000 | 94.6% | 5.4% | 0.0% | 0.0% | 12 | $0 | $934k | 0 |
| only-raise | 1000 | 68.1% | 31.9% | 0.0% | 0.0% | 22 | $3.08M | $3.37M | 0 |
| only-rest | 1000 | 72.6% | 27.4% | 0.0% | 0.0% | 22 | $66k | $2.24M | 0 |
| founder-first | 1000 | 23.6% | 59.1% | 17.3% | 0.0% | 23 | $919.3M | $450.2M | 0 |
| founder-repeat | 1000 | 27.2% | 60.8% | 12.0% | 0.0% | 23 | $719.0M | $372.1M | 0 |
| founder-bigtech | 1000 | 38.0% | 52.6% | 9.4% | 0.0% | 23 | $216.5M | $265.7M | 0 |
| founder-phd | 1000 | 28.2% | 58.2% | 13.6% | 0.0% | 23 | $716.3M | $414.8M | 0 |
| founder-banker | 1000 | 27.1% | 57.5% | 15.4% | 0.0% | 23 | $768.2M | $423.3M | 0 |
| founder-hacker | 1000 | 31.4% | 57.1% | 11.5% | 0.0% | 23 | $537.4M | $310.9M | 0 |
| space-transport | 1000 | 45.2% | 48.9% | 5.9% | 0.0% | 23 | $52.1M | $177.9M | 0 |
| space-food | 1000 | 23.5% | 58.7% | 17.8% | 0.0% | 23 | $854.4M | $484.7M | 0 |
| space-fashion | 1000 | 25.1% | 56.9% | 18.0% | 0.0% | 23 | $813.5M | $489.2M | 0 |
| space-games | 1000 | 41.3% | 49.4% | 9.3% | 0.0% | 23 | $145.6M | $270.0M | 0 |
| space-health | 1000 | 43.7% | 50.3% | 6.0% | 0.0% | 23 | $75.6M | $188.3M | 0 |
| space-legal | 1000 | 27.7% | 58.2% | 14.1% | 0.0% | 23 | $806.6M | $399.7M | 0 |
| space-devtools | 1000 | 21.8% | 60.7% | 17.5% | 0.0% | 23 | $1.13B | $519.5M | 0 |
| space-support | 1000 | 19.8% | 59.8% | 20.4% | 0.0% | 23 | $1.00B | $552.0M | 0 |
| diff-rich | 1000 | 24.8% | 63.6% | 11.6% | 0.0% | 23 | $742.9M | $438.3M | 0 |
| diff-acc | 1000 | 30.3% | 55.9% | 13.8% | 0.0% | 23 | $598.2M | $398.1M | 0 |
| diff-ramen | 1000 | 47.5% | 46.4% | 6.1% | 0.0% | 23 | $28.3M | $199.8M | 0 |

| Target (GAME_SPEC section 12) | Result | Value |
|---|---|---|
| Random: 55-75% lose | Pass | 74.1% |
| Random: under 3% IPO | Pass | 0.0% |
| Balanced: 20-35% lose | Pass | 30.3% |
| Balanced: 45-60% sell | Pass | 55.9% |
| Balanced: 12-25% IPO | Pass | 13.8% |
| Balanced: median run 22-26 weeks | Pass | 23 |
| Only talk clearly worse than balanced (median score under half, or 10+ points more losses) | Pass | lose 78.3% vs 30.3%, median score $116k vs $598.2M |
| Only build clearly worse than balanced (median score under half, or 10+ points more losses) | Pass | lose 69.7% vs 30.3%, median score $116k vs $598.2M |
| Only sell clearly worse than balanced (median score under half, or 10+ points more losses) | Pass | lose 57.8% vs 30.3%, median score $116k vs $598.2M |
| Only market clearly worse than balanced (median score under half, or 10+ points more losses) | Pass | lose 94.6% vs 30.3%, median score $0 vs $598.2M |
| Only raise clearly worse than balanced (median score under half, or 10+ points more losses) | Pass | lose 68.1% vs 30.3%, median score $3.08M vs $598.2M |
| Only rest clearly worse than balanced (median score under half, or 10+ points more losses) | Pass | lose 72.6% vs 30.3%, median score $66k vs $598.2M |
| founder-no one wins more than ~1.6x the weakest (survival rate) | Pass | 1.23x |
| space-no one wins more than ~1.6x the weakest (survival rate) | Pass | 1.46x |
| Ramen clearly harder than Accelerator | Pass | 47.5% vs 30.3% |
| Rich Uncle easier than Accelerator | Pass | 24.8% vs 30.3% |
<!-- /table -->

## Pressure: runway, people and emergencies

Runway is measured every played week, in weeks of cash at the current burn (freelance income included). "Landed in an emergency" means a break ended with under six weeks of cash or unpaid bills, so the season opened with an emergency decision.

<!-- pressure -->
| Strategy | Runway S1 (p10 / p50 / p90 weeks) | S2 | S3 | S4 | Bond at end (p10 / p50 / p90) | Morale at end | Co-founder left or stepped back | A key hire quit | Staff quit | Landed in an emergency | Weekly goals met (near miss) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| random | 26 / 37 / 50 | 23 / 59 / 130 | 16 / 52 / 137 | 0 / 0 / profitable | 0 / 32 / 63 | 4 / 44 / 75 | 26.0% | 13.9% | 26.5% | 57.9% | 61.6% (5.2%) |
| balanced | 28 / 39 / 52 | 30 / 60 / 105 | 27 / 50 / 110 | 0 / 20 / 1173 | 41 / 72 / 95 | 6 / 55 / 65 | 1.7% | 0.0% | 34.7% | 44.4% | 83.2% (7.1%) |
| diff-rich | 254 / 324 / 418 | 45 / 91 / 152 | 31 / 57 / 121 | 0 / 24 / profitable | 38 / 65 / 93 | 8 / 56 / 65 | 2.7% | 0.0% | 30.3% | 40.7% | 84.6% (5.8%) |
| diff-ramen | 0 / 6 / profitable | 20 / 48 / 99 | 26 / 48 / 102 | 0 / 17 / 380 | 43 / 69 / 91 | 4 / 38 / 57 | 1.4% | 0.3% | 36.6% | 58.7% | 72.0% (8.1%) |
<!-- /pressure -->

- **Runway in seasons 2 and 3.** The aim was a typical 35 to 90 weeks. Balanced play sits at a median of 60 weeks in season 2 and 50 in season 3, but the spread is wider than the aim: the 10th to 90th percentile runs from 27 to 110 weeks. The low end is companies that missed a round and are living on revenue; the high end is companies that just closed one.
- **Idle cash costs something.** Investors expect the hires they paid for (the hiring plan: 1 after the pre-seed, 8 after the seed, 24 after the Series A). Each week with more than 90 weeks of runway and no hiring under way costs investor trust, an "idle cash" event asks why the money is still in the bank, and choosing the Lean plan while sitting on that much cash costs 8% of the break's growth and 8 points of trust.
- **People.** The co-founder leaves or steps back in 26% of random games but under 2% of balanced ones, and key hires quit in 14% of random games against none in balanced ones. That is the intended shape: the threats are real (once the bond is low, a rival offer for Hana that matching with equity keeps only 45% of the time plus a little per bond point; a quiet-co-founder event; a tired-team event; staff leaving at 6% a week while pay is late), and every one has an answer that costs cash, equity or time. A careful player pays it; a careless one loses people.
- **Emergencies on landing** are common (44% of balanced games) and mostly happen at the start of The Exit, for companies that missed the Series A and spent the 21-month break shrinking. They get the choice the spec asks for (bridge, layoffs, a down round, or selling the code), and most of the balanced bankruptcies are these companies, two or three weeks into The Exit.
- **Weekly goals** are light by design: balanced play meets 83% of them and narrowly misses another 7%. They never cost anything when missed.

## Rules added or changed in this round

- **One priced round per season, and never two in one week.** Accepting one offer lapses the others ("Della's offer lapses"), and a break cannot close a round the season already closed.
- **Ownership always adds up to 100%.** New staff-pool shares are issued and dilute everyone, rather than being taken from the pool. The Accelerator's 7% is in the ownership table and is paid in every sale and listing. A unit test checks the total after every week of 60 random games.
- **Breaks can raise the pre-seed or the seed.** If cash would run short during a break and revenue is at least 60% of what investors expect, the round closes during the break. The plan cards say so ("Pre-seed closes around March 2026"). Without this, random play lost 84% of games.
- **Running out of cash during a break.** Unpaid bills are capped at 13 weeks of costs; staff leave at 6% a week while pay is late; revenue shrinks 1.2% a week; layoffs cost three weeks' pay each and lose 10% of revenue with the account managers.
- **Distressed sales are priced as distressed** (two to four times revenue) once bills are unpaid or two warnings have passed.
- **Series A needs 55% of the expected revenue** (was 50%), and a bridge is 15 points less likely while bills are unpaid.
- **Selling the code** now always pays at least the cash in the bank plus the value of the code, and the ending says it was your call. A morale collapse ("Walked away") is not labelled as a choice; its cause says morale reached zero.

## Notes and deliberate deviations

- **Third time skip.** The spec gives each break a 1x to 8x revenue multiplier. The third break (Series A to The Exit) spans 21 months, so the game allows up to 32x there (`montageK: [7, 7, 21]`, `montageMax: [8, 8, 32]` in `js/config.js`). With an 8x cap no company could reach the ~$100M ARR a listing needs.
- **IPO eligibility uses projected ARR.** Bankers price three weeks out, so eligibility checks ARR projected to the pricing week at the current growth rate (capped at 8% a week).
- **Lifelines are once per game** (bridge, layoffs, down round, freelance month). Without the limit balanced play almost never lost.
- **Hidden fit ceiling.** Each idea has a hidden ceiling on product-market fit (30 to 98). Talking to users approaches it; a pivot draws a new one. This is what makes some runs fail however well they are played.
- **IPO outcomes** use the ranges in research/startup-reality.md section 6.4 (poor 5-8x, typical 10-20x, great 30-42x revenue; day one -20% to +250%). An "IPO window" draw knocks a company down one class half the time (was 30%), and the day-one position is squared, so +250% days are rare. In 600 balanced games, 86 listed: 37 typical and 49 great, at a median 38x on $131M of revenue, with a median day-one move of +82%. The six-month line now ends exactly on the six-month price, with the lock-up dip leading into it.
- **Rich Uncle "breeds overspending"** is delivered by events (investor pressure to spend at high trust); the bots do not measure it.

## Played through the real interface, with no debug hook

`ui-nohook.js` (kept outside the demo) drives the page in headless Chromium with real clicks only: `window.__fm` is never read (a getter on it records any access, and none happened). `Math.random` is seeded before the page loads, so each seed picks a fixed game. Default settings: First-timer, Customer support, self-serve, Accelerator, default names. The player keeps the default weekday plan, puts Friday on Raise until the season's round closes and on Sell after it, prefers choices with better odds, avoids "sell the code", takes a bridge or layoffs when warned, picks the "To plan" hiring plan unless its forecast is marked short (then a safer one), and answers landing emergencies.

| Seeds | Width, motion | Endings |
|---|---|---|
| 11, 12, 13, 21 to 28 | 390, motion on | Sold 4 (two during the Series A season, two at The Exit), sold for parts 2, bankrupt 2, still private 2, walked away (morale) 1 |
| 31, 32 | 360, reduced motion | Sold for parts 1, bankrupt 1 |
| 23, 32 again | 360, reduced motion | The same endings as before (walked away, bankrupt) |

This player never rests, hires or changes Monday to Thursday, so it loses more often than the balanced bot (7 of 13, against 20% for balanced play in customer support). No run reached a listing, so the listing path was played from a saved game instead: the state of a real balanced game (seed 230651: Maya, Regretly, the refund-decision agent) one week before pricing, loaded into storage and resumed from the title screen. With motion on and with reduced motion, the run priced in the middle, rang the bell with a double tap (two real clicks 60 ms apart), watched the chart to the end and reached the score card: offer $2.10B (18.6x on $112.9M of revenue), day one $2.62B (+25%), six months $2.18B. The same save supplies screenshots 12 and 13; screenshot 14 is the final state of a real balanced game that went bankrupt. Reloading the page after the ending was decided (from the week report, from a decision, and before the bell) brought back "See how your run ended" and the same ending in all 13 runs where the check ran. In all 15 runs from a new game and 10 runs from saved listings (three other listing saves behaved the same): no page errors, no requests other than the page and Google Fonts, no dialogs, no horizontal scroll.

## How long a run takes

Measured in the same runs: every distinct line of four or more words that appeared on screen, counted once per run (folded "All changes" lines only if opened, which this player never does), and every tap.

| Run | Taps | Words on screen | Reading every word at 230 wpm, 2.5 s a tap | Skimming (half the words), 1.8 s a tap |
|---|---|---|---|---|
| Full run to The Exit | 136 to 157 | 4,350 to 4,500 (4,530 to 4,850 before the last cuts) | 24 to 26 minutes | about 14 minutes |
| Sold in season 3 | 116 to 124 | about 3,900 to 4,000 | about 22 minutes | about 12 minutes |

Setup accounts for about 410 of those words. The target was under 3,500 words and about 15 minutes. This round cut about 450 words from a full run (shorter dates, goal lines, Handbook pop-ups that show the title only, the fit line once fit is known), but a full run is still about 1,000 words over. Most of what is left is the inbox itself: event text, real headlines with their game effects, and colour notes. Getting under 3,500 would mean fewer events or headlines per week; that is a content decision, not made here.

## Invented names checked

Quick web searches for each name; none matched a well-known real person or company unless noted.

- Characters: Hana Vos, Walt Pemberly, Della Strand, Tate Wexler, Ingrid Halloway, Dev Raman, Gordon Pike, Bea Ishikawa, Ezra Okoye, Callum Brodie, Noor Castell, Tamsin Gale, Leela Varma.
- Default founder names: Maya Reyes, Marcus Hale, Daniel Cho, Elsa Brandt, Sofia Marchetti, Jesse Park (common names; no famous match found).
- Companies and firms: Omnilith, Kilnworth Capital, Pellbrook Group, Halberd & Finch, Calloway Brothers, Brackwater Partners, Mothwing, Gristmill, Larkspur Health, Wickwork, Opaline, Pebblework, Tinfoil Labs, Quarrylane, Hallway, Saltmarsh, The Weekly Burn.
- Changed after checking: the paper was "Down Round" (a real newsletter and podcast), now "The Weekly Burn"; "Saltbox" (a real startup) became "Saltmarsh"; the default company "Untitled Labs" (a real funded startup studio) became "Name Pending".
- Kept with a note: "Firstly" (the rival) is also the name of a small iOS to-do app; not a well-known company.
