# lxgpodcast.com

Splash page for The League of Extraordinary Gentlemen Podcast (LXG Podcast).

- `index.html` – the page
- `img/` – the gold LXG logo
- `latest.json` – the newest episode, refreshed every hour by a GitHub Action from the "League Episodes" YouTube playlist
- `CNAME` – points GitHub Pages at lxgpodcast.com

## Go live
1. Settings > General > Danger Zone > Change visibility > Public (free GitHub Pages needs a public repo).
2. Settings > Pages > Source: Deploy from a branch, `main`, `/ (root)`.
3. At your domain registrar, point lxgpodcast.com at GitHub Pages: four A records for `@` → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153, and a CNAME record for `www` → djdreamer524.github.io.
4. Back in Settings > Pages, once the domain check passes, tick "Enforce HTTPS".
5. Actions tab > "Update latest episode" > Run workflow, to load the newest episode right away.

## Photos
Drop host photos in `img/` and fill in `PHOTOS` near the bottom of `index.html`.
