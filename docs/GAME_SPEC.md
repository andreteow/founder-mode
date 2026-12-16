# Founder Mode: demo rules (v1)

Evidence: research/game-design.md, research/startup-reality.md, research/real-news.json. Where this file gives a number it is a starting value: tune it to hit the balance targets in section 12.

## 1. Promise
A workplace comedy about a tech startup, with the data depth of a football management sim, on your phone. You create a founder, name a company, and take it from a kitchen table to bankruptcy, a sale or an IPO in 10 to 15 minutes.

Pillars, in priority order:
1. One more week: every Continue resolves something and opens something.
2. Every win sends a bill, but progress is kept.
3. True numbers, dry voice. The joke is how straight it is played.
4. People, not spreadsheets: each number belongs to someone with an agenda.
5. You learn by consequence. Every result names its cause.

Hard nos: timers, energy, streak guilt, paid boxes, hidden odds, lecturing pop-ups, sign-up walls.

## 2. Shape of a run
About 24 playable weeks in four seasons, with time skips between them. Full game plays every week; the demo says so once, lightly.

| Season | Weeks | Date | Theme |
|---|---|---|---|
| 1 Kitchen Table | 7 | from 5 Jan 2026 | find anyone who cares |
| 2 Seed | 7 | about 7 months later | the win that sends a bill |
| 3 Series A | 6 | about 14 months later | grown-ups arrive, the giant notices |
| 4 The Exit | 4 | about 3 years later | sell, list or collapse |

Each season ends with a **finale** (a choice) and a **season review** (board letter, press clipping, league table, art of the new office). Then a **montage** skips time: ARR is multiplied by 1x to 8x depending on product-market fit, product, technical debt, team and morale, with the reasons listed. Cash burns during the montage but the player always lands with at least 6 weeks of runway or an explicit emergency choice. Players who do not raise continue on revenue (bootstrapped): smaller, slower, but they keep the equity.

## 3. Setup (under 60 seconds, all pre-filled, skippable with "Surprise me")
1. **Founder**: pick one of 6 backgrounds. Edit name and company name.
2. **Problem space**: 8 cards with Cost, Competition, Speed, Upside as 1-5 pips, real incumbents named, one-line warning. Transportation, Food and drink, Fashion, Games, Healthcare, Legal, Developer tools, Customer support.
3. **Product**: 3 original ideas per space, and how you sell it: self-serve, enterprise or done-for-you service.
4. **Difficulty = starting cash**: Rich Uncle $1,000,000, Accelerator $125,000 (default), Ramen $1,000. On Ramen, a Freelance action pays the bills and eats your days.

Founder attributes out of 20: Vision, Coding, Selling, Pitching, Network, Grit. Total about 66 each.

| Background (art file) | Strong | Weak | Trait |
|---|---|---|---|
| First-timer (founder-first-timer) | Grit, Vision | Network | Naive Optimism: first failure each season costs no morale |
| Second-time founder (founder-repeat) | Pitching, Network | Grit | Scar Tissue: sees one hidden consequence per season |
| Ex big tech (founder-bigtech) | Coding, Network | Selling | Golden Handcuffs: higher living costs, better hires |
| PhD dropout (founder-researcher) | Vision, Coding | Pitching, Selling | Actually, It's Novel: research pays double, explaining it does not |
| Ex-banker (founder-banker) | Pitching, Selling | Coding | Deck Native: fundraising days are stronger, product days weaker |
| College hacker (founder-dropout) | Coding, Grit | Network, Pitching | No Off Switch: overtime costs less health until it suddenly does not |

## 4. The weekly turn
1. **Inbox** (home): 2 to 4 items. Some are decisions that must be answered, some are news or colour. Senders are characters with portraits.
2. **Plan the week**: the founder has 5 days. Tap actions to place days. Days 6 and 7 are overtime: allowed, cost health.
3. **Continue**: big, thumb reach, always the same place. Shows what still needs an answer if blocked.
4. **Week result**: short animated report, each change with its cause ("Churn up: nobody answered support"). Then the next inbox.

Last week's plan is pre-filled so a fast player can just adjust it.

| Action | Does | Driven by |
|---|---|---|
| Talk to users | Raises fit, narrows the fit range | Vision |
| Build | Raises product; a "Ship it dirty" toggle adds speed and technical debt | Coding + engineers |
| Research | Slow, builds a moat that blunts the giant and rivals | Vision |
| Sell | New customers now; depends on fit and product | Selling + sales |
| Market | Hype and users; costs cash | Vision + growth |
| Raise money | Fills an investor pipeline; only days spent here move it | Pitching + traction |
| Hire | Reveals candidates and narrows their rating ranges | Network |
| Network | Warm intros, rumours, future favours | Network |
| Rest | Health and morale | none |
| Freelance | Cash now, nothing else. Seasons 1 and 2 only | Selling/Coding |

The 1st day on an action is worth 100%, 2nd 80%, 3rd 55%, 4th 35%, then 20%. Start with six actions visible; the rest appear when first relevant.

## 5. Numbers the player sees
- Always on screen: Cash, Runway in weeks, ARR with weekly growth, Health, Morale, and a Default Alive / Default Dead badge.
- One tap away: product, fit (shown as a range until researched), technical debt, hype, investor trust, co-founder bond, reputation, gross margin, burn multiple, ownership.
- Two-sided failure: hype too low means nobody calls, too high means scrutiny and a backlash. Investor trust too high means they push you to spend.
- AI cost is real: every customer adds inference cost. Margin starts about 45 to 55% and moves with model-price news.

**Living costs**: choose a lifestyle, changeable any week. Own flat $6,000 a month; hacker house $3,000 with a health and morale cost; company couch $1,200 with a bigger one. Founder salary starts at zero and is a real decision after the first round.

## 6. Ways to lose
- Cash reaches zero. Always: 3 clear warnings first, and lifelines with a cost (bridge loan, layoffs, down round, sell the IP). The end screen names the root cause, not just "out of cash".
- Health reaches zero: you are out for two weeks; a second collapse ends the run as "stepped down". Treated with care, never as a joke about illness.
- Board removes you: very low trust after losing majority control. Gives an ending with a payout, not a blank failure.
- Morale zero: you quit.

## 7. Cast (all fictional)
| Role (art file) | Wants | Pressure they bring |
|---|---|---|
| Co-founder and CTO (cofounder-cto) | To build it properly | Equity, vision split, being ignored |
| Friendly investor (investor-friendly) | To be useful, honestly | Goes quiet exactly when needed |
| Shark investor (investor-shark) | Growth at any price | Terms, board seat, your job |
| Rival CEO (rival-ceo) | To be you, but earlier | Poaching, launches a day before you |
| Boss of the giant (giant-ceo) | To own it or end it | Copies you, then offers to buy you |
| Journalist (journalist) | The true story | Press when you want it and when you do not |
| Enterprise customer (enterprise-customer) | One small custom feature | Big cheque, bigger roadmap |
| Intern (intern) | A desk | Is always right, slightly too early |
| Staff: ml-engineer, sales-lead, designer, growth-marketer, ops-lead | Distinct salaries, ratings and one hidden trait each | Leave, burn out, or surprise you |

Choose original names, and check by quick search that no name matches a well-known real person or company. Nothing may resemble a character, company, plot or joke from any TV show.

**Memory**: characters keep a relationship score and remember named choices. At least 8 choices must come back in a later season, quoting what the player did.

## 8. Events
At least 45 original events, each with 2 to 3 choices, visible odds where luck is involved, immediate and delayed effects. Build on the ten story patterns in game-design.md section 7(a) and the conflict patterns in startup-reality.md section 4. Must include: co-founder clash, investor dispute, shareholder fight over a sale, a scandal that grows from an earlier shortcut, poaching, outage during a demo, the generous term sheet, the giant copying you, the giant's offer, burnout, a GPU bill, a key hire who does not fit, a pivot option.

Rules: no choice is plainly correct. Every scandal traces back to something the player chose. No event repeats in a run. Copy: inbox messages at most 45 words, choices at most 8 words.

## 9. Real news
- Items in real-news.json appear by in-game date, badged **Real headline**, with source and link. Their market effect is shown separately, badged **In the game**.
- News from montage periods appears as "While you were heads down".
- After 16 Dec 2026 the world is invented and badged **Imagined**. Imagined news uses only fictional companies.
- Never attach an invented action, quote, deal or scandal to a real company or person. Real companies never appear as event characters, buyers, investors or customers.

## 10. Money, rounds and exits
- Rounds: pre-seed SAFE, Seed, Series A, growth. Two or three offers trading valuation against terms: dilution, 1x versus 2x preference, board seat. Typical dilution 19.5%, 18%, 14%. Valuations anchored to startup-reality.md section 2.1 and moved by traction and market mood.
- Term sheets can collapse. Say the odds.
- **Acquisition**: show the headline price, then a waterfall: investors' preference, staff, you.
- **IPO** (needs about $100M ARR, healthy growth, trust and clean books): four weeks of bankers, roadshow, an old choice resurfacing, then setting the price. Player rings the bell; a live share-price line draws over about 12 seconds for day one, then the six months to lock-up expiry. Use section 6.4 ranges. Show value at offer, day-one close and six months.
- **Keep going private** is a valid quieter ending.

**High score** = company value at exit (day-one close for an IPO, headline price for a sale). Beside it: what you personally took home, share kept, and what it cost (health, friendships, morale). Title and one-line epitaph generated from the run.

## 11. What brings players back
- League table of 12 startups, 11 fictional, moving every week, rival one place away where possible.
- Founder's Handbook: each lesson unlocks when you live it, with a one-line takeaway and a source link. 25 to collect.
- Every run unlocks something, win or lose. Nothing essential is locked.
- Daily run: the same seed for everyone that day.
- Local hall of fame and a copyable text result with a spoiler-free grid of weeks.
- Autosave every week, with a natural stopping point at each season review.

## 12. Balance targets (checked by simulated runs, 1,000+ per strategy, default difficulty)
- Random play: 55 to 75% lose; under 3% IPO.
- Sensible balanced play: 20 to 35% lose, 45 to 60% sell, 12 to 25% IPO.
- Any single-action strategy does clearly worse than balanced play.
- No founder or space wins more than about 1.6 times as often as the weakest with the same play.
- Median run 22 to 26 weeks. No cash death without three earlier warnings.
- Ramen is clearly harder; Rich Uncle is easier but breeds overspending.

## 13. Look and feel
- Dark near-black violet dashboard, violet for the player and primary action, teal for good, coral for bad, amber for warning; never colour alone. Illustrated cast carries the warmth.
- Phone first at 360 to 430 px wide; on a desktop, a centred phone-width game with a side panel for the league table and stats.
- Inbox, Company, Team, Market, You: five fixed tabs at the bottom, Continue above them, never moving.
- Touch targets 44 px or more, body text 16 px, nothing under 12 px, figures tabular. Text never hides a number.
- Juice: numbers count up, portraits react, the office upgrades, confetti only for real wins. Optional sound, off by default. Respect reduced motion.
