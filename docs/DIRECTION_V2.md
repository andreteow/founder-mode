# Founder Mode v2: visual direction (approved by the owner 16 Dec 2026)

Owner's verdict on v1: art, game screens, pitch page and overall feel all looked AI-made. Target: elegant, refined, the work of a professional game studio.
Rejected looks, never drift back to them: dark violet dashboard, 1970s sticker album, 1930s crate label, navy sports app.
Approved frames (the bar): `.impeccable/mocks/decision/r1-office.png` (home) and `r1-daylight.png` (people). Their flaws are not law: no Apple or any real logo, no stray tagline, no wrong hair on Hana.

## THESIS
Your company is a place, not a dashboard. Home is one miniature office, lit like an architectural model, that visibly fills up and moves from kitchen table to headquarters. When a person needs you the camera leaves the model and you are standing in California daylight in front of them. Refused: cards-on-dark dashboard, portrait-in-a-circle inbox.

## TWO REGISTERS, ONE LIGHT
1. MODEL (home, team, office growth, time skip): museum-grade isometric cutaway. Real materials: pale oak, white plaster, plants, steel. Soft daylight from upper left, one soft shadow. Adults in modern clothes, small and believable. Sits on a full-bleed flat season colour with no box around it.
2. DAYLIGHT (events, conversations, founder select, endings, pitch hero): contemporary painting of California. Large calm flat shapes, hard clean shadows, matte, few details, big empty areas left for text. Adults with specific faces and understated expressions, about waist-up or full figure, never grinning at camera.
3. LEDGER (company numbers, market, term sheets, payouts): no pictures. Season colour or white, big numerals, hairlines, exact alignment. Quiet is the luxury here.

## COLOUR
Season colour owns the whole ground: S1 sage #7D8471 family; S2 sky #9CCBE3 family; S3 stucco pink #E9BDB0 family; S4 cypress #24463A family. Workers tune exact values for contrast (body text 4.5:1). Constants: ink #16261F, paper white #FAFBF8, pool teal #1F6F68 for the primary action, coral #E4583C only for danger or "needs you". Never purple, neon, glow, glass blur, gradient text, or cream as the main ground.

## TYPE
One refined contemporary sans from Google Fonts with true tabular figures and real weight range, used at strong size contrast (large numerals, light captions). Not Inter, DM Sans, IBM Plex, Space Grotesk, Outfit, Plus Jakarta, Instrument. No monospace. No tiny all-caps tracked labels as a habit. Nothing under 14px anywhere, including tab labels, units, captions, legal lines and chart labels; supporting text 15px or more; body 17px on phones.
Wordmark: FOUNDER MODE gets a drawn SVG lockup used identically in game, pitch and trailer.

## COMPONENTS
- Figures strip: Cash, Runway, ARR, Health, Morale in fixed places; only values change. Tap for the cause.
- People signal in the office with a small white marker above their head; tapping it, or the person bar beneath, opens the conversation.
- One sheet of paper white at the bottom of home carries whoever needs you, then the five days. No card inside a card, no bordered box per row, no pill on everything.
- Days: five equal cells with a drawn icon set (one stroke weight, custom, consistent) plus the overtime weekend, quieter.
- Continue: always the same place, one shape.
- Conversations: full-bleed painting, person's name and role, their words set large, choices as full-width rows with odds in plain sight; the result replaces the choices in place.

## MOTION (studio grammar)
Week advance: daylight sweeps across the model, days tick Mon to Fri, figures roll with their causes. Home to conversation: the model zooms toward the person and cuts to the painting. Growth: new desks and people settle into place. Season change: ground colour turns. Endings are staged scenes. Ease out, 150 to 600 ms, skippable by tap; reduced motion gets cuts.

## SOUND
Starts only after a tap, mute always visible, preference kept. Soft wood, paper, room tone, bell. No arcade beeps.

## FIXED
Game rules, numbers, odds, balance and engine files do not change. Character names and roles, dry voice, sourced news and its labels stay. No invented claims on the pitch page. 360px wide minimum, 48px tap targets with at least 8px between neighbours, keyboard, screen reader, reduced motion.

## FINISH
unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## MOBILE READABILITY (owner requirement, 16 Dec 2026; a release gate for game and pitch)
No text or control may be too small to read or tap on a phone.
- Sizes are measured as rendered at 360x740, 390x844 and 430x932, not read from the CSS. Minimums: text 14px, supporting 15px, body 17px, key figures 22px, inputs 16px or more (stops iOS zoom).
- Every tappable thing is at least 48x48px including its hit area, 8px clear of its neighbour. This includes day cells, speech markers, back, sound, dots, links and table rows.
- Text contrast at least 4.5:1 on the real painting or ground behind it. No light grey for anything a player needs.
- If it does not fit, remove, split or scroll. Never shrink. No text baked into pictures or screenshots that must be read on a phone.
- Main actions within thumb reach, clear of the home bar and notch. Still usable with text enlarged to 130%.
- An automated check walks every screen and fails on any breach; its result is reported.

## GROUNDS UNDER PAINTINGS (decision after the independent review, 17 Dec 2026)
The words sit on a light, quiet ground that belongs to the painting, as in the approved comp r1-daylight.png, not on a loud flat block.
- Each painting has a hand-set `ground` colour: a light, low-saturation tone taken from a wall, pavement, ledge or table in the part of the picture the player sees. Text on it is ink. Dark grounds only for night or stage scenes (event-burnout, event-demo-day, accountant), where they carry the mood.
- The painting is cropped at its own natural edge (ledge, table, kerb) and meets the ground softly. No hard colour cut, no visible strip, no milky wash over a face.
- Neighbouring scenes should not jump between strong colours. Colour comes from the picture, not from the panel.
- Season grounds on the office screens are unchanged.
