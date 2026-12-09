# zeltrium.com

Static site for Zeltrium: motion for digital products (UI states, Lottie and hero animations for SaaS, AI and mobile apps) and Lottie packs. Hosted on GitHub Pages (custom domain in `CNAME`).

- `index.html` — the page: hero, before/after, the 30-animation pack, code, recolor, free 5 (plain download), full pack, custom work, selected work with quotes, who's behind it, FAQ. Custom work and the about block lead to a brief by email or to LinkedIn
- `packs.html` — forwards old links (`/packs.html#free` and so on) to the same section on the home page
- `full/` — `zeltrium.com/full`, the link inside the free pack's README and LICENSE: counted by GoatCounter, then forwards to Gumroad
- `styles.css`, `script.js` — styles and behaviour; `mail.js` — shows the address with a Copy button after an email button is clicked (for visitors without a mail app)
- `imprint.html`, `privacy.html`, `contact.html`, `license.html` — legal and info pages
- `assets/lottie/preview.dat` — all 30 animations for the on-page previews (pack dark set), lightly encoded, not a download
- `assets/js/lottie_light.min.js` — lottie-web light player (MIT, see `lottie-web-LICENSE.md`)
- `assets/js/goatcounter-count.js` — our copy of GoatCounter's count.js (ISC): no screen width, no localStorage
- `assets/work/` — clips (WebM + MP4), posters and the portrait (`ui30` and `ai-states` are cut from the Behance case videos)
- `assets/fonts/` — Bricolage Grotesque, Onest, JetBrains Mono, Latin subset (SIL OFL)
- `assets/brand/`, `assets/icons/` — logo, symbol, favicons, Open Graph image (`og-packs.png`)
- `downloads/zeltrium-free-5.zip` — the free 5 from pack v1.1: success, error, copy, checkbox, refresh
- `free/` — files for dev.to lessons

No cookies and nothing stored in the browser. The only outside request: GoatCounter counts visits
and clicks without storing IP addresses. Contact: hello@zeltrium.com.
