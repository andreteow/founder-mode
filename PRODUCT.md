# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: people who enjoy management simulations and startup culture, playing one-handed on a phone in short sittings. Secondary: crowdfunding backers deciding whether to fund the full game, who read the pitch page and try the demo.

## Product Purpose
Founder Mode is a mobile-first web simulation in which you play an AI startup founder in Silicon Valley, from kitchen table to a sale, an IPO or a cardboard box. The score is what the company sells or lists for and what the founder takes home. Success: a backer plays a whole run, learns something true about startups, and wants a second run.

## Positioning
Every win sends a bill. Each good result creates a named, traceable cost that a named person brings to you later. Numbers have the depth of a football management sim; the story is a startup comedy played completely straight.

## Operating Context
A run is four seasons with time skips, about 20 minutes. Each week the player places five days (plus an optional weekend) across ten actions, answers an inbox of decisions, presses Continue, and sees every change with its cause. Other screens: company numbers, team and hiring, a league table of rivals, term sheets, season review, time skip, IPO chart, score card.

## Capabilities and Constraints
- Plain HTML, CSS and JavaScript with no build step. `demo/js/sim.js` is a seeded, DOM-free engine with unit tests and balance bots; a visual redesign must not change game rules, numbers or balance.
- Published as a private Claude artifact: own files and Google Fonts only; no alerts, downloads or popups.
- 6 founders, 8 problem spaces, 61 events, 26 sourced real news items, 25 founder lessons.
- Undecided, never to be invented: funding goal, reward tiers, prices, dates, campaign link, team, contact.

## Brand Commitments
- Name: Founder Mode (not trademark-checked).
- Voice: real, with dry humour. Nobody lectures the player.
- Original world: no imitation of any TV show or existing game, and neither is named.
- Real companies and people appear only in sourced, factual news, as existing competitors, or as authors of linked lessons. Invented events, quotes, deals and scandals attach only to invented characters and companies.
- Pay once. No in-game purchases, timers or streaks.
- Owner's verdict on version 1 (16 Dec 2026): the art, game screens, pitch page and overall feel all looked AI-made. All artwork is to be redrawn; character names and roles stay. The result should be elegant, refined, and look like the work of a professional game studio. Sound effects and a trailer are wanted.

## Evidence on Hand
- Playable demo in `demo/`; real screenshots; balance record in `demo/BALANCE.md`.
- Sourced news in `research/real-news.json`; startup facts in `research/startup-reality.md`.
- None exist and none may be fabricated: testimonials, press, player numbers, backers, awards.

## Product Principles
1. Every number belongs to a person and has a visible cause.
2. Odds are shown before they are rolled.
3. One more week should be worth wanting, never nagged for.
4. Real is marked as real; invented is marked as invented.
5. Depth is one tap away, not all on one screen.

## Accessibility & Inclusion
Readable at 360 px wide, touch targets of at least 44 px, keyboard and screen-reader usable, reduced-motion respected, colour never the only signal. Sound starts only after a tap and can be muted.
