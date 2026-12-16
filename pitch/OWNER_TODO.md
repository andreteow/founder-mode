# Pitch page: what the owner must supply or confirm

The page leaves these out on purpose. Nothing is shown for them, not even a placeholder, until the real thing exists.

## Campaign facts (none are on the page)
- Funding goal.
- Reward tiers and prices, including the price of the game. The page says "Pay once. Own the whole game." but gives no price.
- Campaign dates: launch, end, expected delivery.
- The campaign link. There is no "Back it" button yet. When the link exists, the natural places are under "Pay once. Own the whole game." in the "What exists today" section, and beside "Play the demo" at the close.
- Team: who is making the game, with the names and roles you are happy to publish.
- Contact: an email or social account for backers and press.

## Claims to confirm before the page goes public
- "Free to play in your browser, with no sign-up" and "A run takes about 20 minutes". Taken from the demo's own description; please time a real run.
- "What backing builds": the full game with every week playable and no time skips between seasons; many more events with choices that come back later; more markets; scenarios that start mid-crisis. Carried over from version 1 of the page. Confirm this is still the plan.
- "There are no in-game purchases and no subscription, no timers or energy, no streak guilt and no hidden odds." These are promises. Keep them only if they are true of the finished game.
- Counts on the page, checked against `demo/js/content.js` on 16 December 2026: 6 founders, 8 markets, 13 named people, 26 real headlines, 12 invented headlines, 25 founder lessons, 4 offices with rents of $0, $900, $14,000 and $70,000 a month. If the game changes, these lines must change too.
- The eight season moments, the people's lines and the news effects are quoted word for word from `demo/js/events.js` and `demo/js/content.js`. Three game texts are shortened where they hold a run-specific value: the term sheet value, Ingrid's price and the board's split line. If the game's wording changes, update the page.

## Legal checks
- Trademark check on the name "Founder Mode".
- A legal view on real company names. The page names real companies only in sourced facts: Amazon (NBC News), SpaceX and Cursor (Crunchbase News), Nvidia (Fortune), Harvey (Harvey), and Capital One and Brex in the sale example (Banking Dive). No real company or person is given an invented action, quote or scandal.
- Invented names used on the page: Hana Vos, Walt Pemberly, Della Strand of Kilnworth Capital, Tate Wexler of Firstly, Ingrid Halloway of Omnilith, Gordon Pike of Pellbrook Group, Ezra Okoye, Noor Castell, Callum Brodie, Bea Ishikawa. No proper trademark or name search has been done.

## Trailer and screens (in place)

The page reads `pitch/media/media.js` to know which optional files exist. Anything set to `false` stays hidden, so the page never asks for a missing file and never shows an empty box. Today every switch is `true`.

### Trailer
`pitch/media/` holds the final `trailer.mp4` (vertical, 1080 x 1920, 42 seconds, about 14 MB), `trailer-poster.webp` and `trailer.vtt`. Its section appears straight after the opening painting, under the line "Watch one run. Then play your own." On phones the film fills nearly the whole screen; on computers it stands tall beside that line and a "Play the demo" button. It plays muted when at least half of it is on screen, pauses when it leaves, and has Pause, Sound and Captions buttons.

- The film carries its own words on screen, so captions start off. Turned on, they show only the sound in words (for example "[One low piano note rings out.]"), on the bottom line, clear of the film's own words.
- "Read the trailer as text" under the film lists every line, words and sound, for screen readers.
- When it ends it stays on its last frame. "Play the demo" and "Watch again" sit inside the bottom fifth of the picture, under "What would you do?", the wordmark and "Play the demo.", and it does not start again by itself. On narrow phones "Watch again" is a round replay button with the same name for screen readers.
- With reduced motion turned on it does not play by itself and shows the poster with a play button.
- If the film is ever re-cut, keep its words above the bottom fifth of the last frame.

### Screens from the demo
Six real screens of the final game, shown under the payout calculator, in a sideways strip with arrows. On a phone each screen is nearly the full width so it can be read.

| File | Source | Caption on the page |
|---|---|---|
| `pitch/shots/home.webp` | `demo/screenshots/v2/08-office.png` | Home: your office, your numbers and who needs you. |
| `pitch/shots/conversation.webp` | `demo/screenshots/v2/10-conversation.png` | A conversation. Hana asks; you pick the answer. |
| `pitch/shots/week-plan.webp` | `demo/screenshots/v2/12-day-picker.png` | The week plan. You choose what each day goes to. |
| `pitch/shots/term-sheets.webp` | Captured from the game on 17 December 2026 (the project's bot, run 120, end of the first season): Walt Pemberly and friends, and a syndicate of angels | Two term sheets side by side: valuation, preference, board seat and the odds it closes. |
| `pitch/shots/league-table.webp` | `demo/screenshots/v2/19-market.png` | The league table. Every company's estimated value, and which way it moved. |
| `pitch/shots/ipo-chart.webp` | `demo/screenshots/v2/26-ipo-day.png` | Going public: the offer price, day one and six months later. |

All are 780 x 1688 (the game at 390 x 844, 2x), WebP at quality 82, 31 to 78 KB each, loaded only when scrolled near. If the game's screens change, recapture them at the same size and check each caption (in `pitch/js/pitch.js`, the list called SHOTS) against the new picture.

## Publishing
`build-release.sh` was written for version 1. It copies only `pitch/index.html` and `pitch/shots/*.webp`, and it rewrites `src="art/` to point at the game's art. For this page it must instead:
- copy `pitch/index.html` and the folders `pitch/css`, `pitch/js`, `pitch/art`, `pitch/media` and `pitch/shots` to the release root;
- drop the line that rewrites `src="art/` (the page has its own art in `pitch/art`, and uses `srcset` too);
- keep copying the game to `release/play/`, because every "Play the demo" button opens `play/index.html`.

On a computer with a mouse, "Play the demo" opens the game in a frame on the page, with "Open full screen" and "Close". On phones and tablets it opens the full game.

## Art on this page
The people slides show each painting down to its own edge (a ledge, table or kerb), then a light ground with the words on it. The ground colours and edges are the game's own, copied from `FM.artGrounds` in `demo/js/art-manifest.js` on 17 December 2026. One edge differs on purpose: Hana's full-length portrait is cut at 0.63 of its height, just under her feet, where the game cuts at 0.74; the page's cards are shorter than the game's screen, and the lower cut would leave an empty band of pavement. If the game's grounds change, copy them into the matching `data-gr` (colour) and `data-edge` (cut) in `pitch/index.html`.

Every picture in `pitch/art/` is a copy or a smaller copy of a file in `art/v2/web/`; `pitch/art/manifest.json` lists the source of each one.
