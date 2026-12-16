# Pitch page: what the owner must supply

The page leaves these topics out on purpose. Nothing is shown for them until you provide the real thing.

## Campaign
- Funding goal.
- Reward tiers and prices, including the price of the game itself.
- Campaign dates (launch, end, expected delivery).
- The campaign link. There is a marked spot for a "Back it" button near the end of `index.html` (search for `BACKING LINK`).

## People and contact
- Team: who is making the game, with names and roles you are happy to publish.
- Contact: an email or social account for backers and press.

## Legal checks
- Trademark check on the name "Founder Mode" before the campaign launches. The name appears only in the page `<title>` and the header wordmark, so it is easy to change.
- A legal view on using real company names. The page names real companies in two ways: as incumbents in the eight problem spaces (for example Waymo, DoorDash, Harvey, GitHub Copilot) and in three real headlines with source links (Cursor and SpaceX, Nvidia, Harvey), plus Brex and Capital One in the sale-price example. No real company or person is given an invented action, quote or scandal.
- Invented names: the page uses the demo's own cast and companies (Hana Vos, Walt Pemberly, Della Strand of Kilnworth Capital, Tate Wexler of Firstly, Ingrid Halloway of Omnilith, Dev Raman, Gordon Pike of Pellbrook Group, Bea Ishikawa, the five hires, the league companies) and the sample company "Regretly", which also appears in the demo screenshots. Quick web searches found no real company with these names, but a proper trademark search was not done.

## Optional, if you want them
- A short gameplay video (60 to 90 seconds).
- A newsletter or wishlist sign-up, with the service you want to use.

## How the page is put together (for reference)
- The page is `pitch/index.html`. The six screenshots in `pitch/shots/` come from `demo/screenshots/`.
- `build-release.sh` (in the project folder) builds the folder to publish, `release/`: the page, its screenshots and the playable demo in `release/play/`. Run it again after any change to the page or the demo. If the game's names, numbers or screenshots change, the page's example run and league table may need the same change.
