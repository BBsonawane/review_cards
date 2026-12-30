# Review cards
Edit before selling: `YourBrand` (index.html), `WHATSAPP` and `₹XXX` (index.html).

## Setup
1. GitHub: create a repo, then Add file > Upload files. Drag in `public`, `functions`, `schema.sql`, `README.md`. Commit.
2. Cloudflare: Workers & Pages > create a **Pages** project > connect the repo. Build command empty, output directory `public`.
3. Storage & databases > D1 > create `cards-db` (location: Asia-Pacific). In its Console, run `schema.sql`.
4. Pages project > Settings > Bindings > add D1: name `DB`, database `cards-db`.
5. Settings > Variables and secrets > add secret `ADMIN_PASSWORD` (letters and numbers, long).
6. Deployments > retry the latest deployment.

## Use
Open `/admin` (username `admin`). Create cards, download QR, write "Copy card link" to the NFC chip, then paste the shop's review link and Save.

Print QR codes only from your final domain: open `/admin` on that domain first. Test each card before locking its chip.
