# zeltrium.com

Static site for Zeltrium: two packs of 30 Lottie micro-interactions (UI and AI), live AI states in Rive, and custom motion for SaaS, AI and mobile apps. Hosted on GitHub Pages (custom domain in `CNAME`).

- `index.html` — the page: hero with a live AI chat (Rive), both packs with tabs, code, recolor, pricing (AI, bundle, UI on Gumroad), free 5 (plain download), live AI persona (Rive, optional microphone), custom work, selected work, who's behind it, FAQ. Custom work and the about block lead to a brief by email or to LinkedIn
- `packs.html` — forwards old links (`/packs.html#free` and so on) to the same section on the home page
- `full/` — `zeltrium.com/full`, the link inside the free pack's README and LICENSE: counted by GoatCounter, then forwards to the price cards (`#pricing`)
- `styles.css`, `script.js` — styles and behaviour; `hero.js` — the hero chat; `persona.js` — the live AI persona; `bg.js` — the dot field behind the page; `mail.js` — shows the address with a Copy button after an email button is clicked (for visitors without a mail app)
- `imprint.html`, `privacy.html`, `contact.html`, `license.html` — legal and info pages
- `assets/lottie/ui.txt`, `ai.txt` — the dark sets of both packs for the on-page previews, lightly encoded, not a download
- `assets/rive/` — `ai_status.riv` and `ai_send_stop.riv` for the hero chat, `ai_persona.riv` and its still `persona-placeholder.png` for the live block, `assets/audio/` — its spoken answers (Kokoro, Apache 2.0), and the Rive runtime (`rive.js`, `rive.wasm`, MIT, see `LICENSE-rive.md`)
- `assets/js/lottie_light.min.js` — lottie-web light player (MIT, see `lottie-web-LICENSE.md`)
- `assets/js/goatcounter-count.js` — our copy of GoatCounter's count.js (ISC): no screen width, no localStorage
- `assets/work/` — clips (WebM + MP4), posters and the portrait (`ui30` and `ai-states` are cut from the Behance case videos)
- `assets/fonts/` — Bricolage Grotesque, Onest, JetBrains Mono, Latin subset (SIL OFL)
- `assets/brand/`, `assets/icons/` — logo, symbol, favicons, Open Graph image (`og-packs.png`)
- `downloads/zeltrium-free-5.zip` — the free 5 from UI pack v2.0: success, error, copy, like, refresh
- `free/` — files for dev.to lessons (`like.json`, `like-light.json`: keep the paths)

No cookies and nothing stored in the browser. The only outside request: GoatCounter counts visits
and clicks without storing IP addresses. Contact: hello@zeltrium.com.
