# Deploy

## Preview locally
Animations load from `assets/lottie/ui.txt` and `ai.txt`, and the hero chat from `assets/rive/`; browsers block both on `file://`.
Run a local server in the repo folder and open http://localhost:8000:

    python3 -m http.server 8000

GoatCounter skips localhost, so local previews are not counted.

## Publish
GitHub Pages serves the `main` branch. Changes go through a pull request; Roman merges it
and the site updates within a minute or two at https://zeltrium.com.

## Free 5
A plain download, no email: `downloads/zeltrium-free-5.zip`. Its files are copied unchanged from
`products\pack-1-ui-30\release\zeltrium-ui-micro-interactions-v2.0` (json and lottie, dark and light,
for success, error, copy, like, refresh) plus its own README.txt, LICENSE.txt and previews; built by
`products\free-5\scripts\build_free5_v2.0.py`. The file name stays `zeltrium-free-5.zip`, so the button and the count keep working.
The link to the packs in those two files is https://zeltrium.com/full: GoatCounter counts it, then it forwards to `#pricing`.
When the pack changes, rebuild the zip with that script and keep that link.

## Analytics (GoatCounter)
`assets/js/goatcounter-count.js` is loaded on every page and reports to
https://zeltrium.goatcounter.com. Click events come from `data-goatcounter-click`:
`download-free-5`, `custom-pill`, `nav-pricing`, `gumroad-ai`, `gumroad-bundle`, `gumroad-ui`, `custom-brief`, `custom-linkedin`, `about-brief`,
`about-linkedin`, `contact-mail`, `contact-linkedin` and the `behance-*` links. Visits from the free pack's
files show up as the page `/full/`.
If you change what is collected, update section 4 of `privacy.html`.

## Changing animations
Replace a file in a pack, then rebuild `assets/lottie/ui.txt` or `ai.txt`: the dark set,
XOR-encoded with the key in script.js, base64.

## Hero chat (Rive)
`hero.js` plays two Rive files from `assets/rive/`: `ai_status.riv` (artboard `ai_status`, state machine `status`,
view model `AiStatus`, enum `stage`: idle | thinking | searching | typing) and `ai_send_stop.riv` (artboard `ai_send_stop`,
state machine `send_stop`, view model `SendStop`, booleans `isGenerating` and `isReady`). The Rive runtime (`rive.js` +
`rive.wasm`, MIT) is our copy and loads a second after the page, or at once when the chat is touched.
To swap an animation, export a new .riv under the same name with the same names inside.

## Live AI persona (Rive)
`persona.js` plays `assets/rive/ai_persona.riv` in the "Live · Rive" block before Custom work: artboard `ai_persona`,
state machine `persona`, view model `AiPersona`, enum `stage` (idle | listening | thinking | speaking) and number `level`
**0–100** (in ai_voice the same name is 0–1). It loads when the block comes near the screen and shares the runtime with the chat.
By default it plays a short conversation by itself. "Talk to it" turns the mic on, only on click, with echoCancellation,
noiseSuppression and autoGainControl off; the page measures loudness in the browser and sends nothing. The mic stops on a
second click, when the block leaves the screen or the tab is hidden. Smoothing rise / fall: listening 40 / 250 ms,
speaking 180 / 450 ms; thinking starts after 1.1 s of silence. With the mic on, the AI answers out loud:
`assets/audio/persona-answer-1…3.mp3` (voice af_heart, open Kokoro model, Apache 2.0) play in turn after thinking, and
`level` follows the loudness of that audio; "Sound on / off" mutes it. The mic scale adapts to the device (room noise
floor and voice peak are tracked), because phone mics without browser processing come in much quieter. `persona-placeholder.png` is the idle frame shown until
Rive loads: re-shoot it when the file changes. If you change how the mic is used, update section 7 of `privacy.html`.

## Background (dots)
`bg.js` draws a field of dots behind the home page, on the page itself, so it scrolls with the content (a fixed canvas,
only the visible screen is drawn). Dots near the pointer grow and brighten, the nearest three turn Signal; the spot
trails the pointer a little and the dots fade over about 0.7 s. On phones the finger plays the pointer while it touches
the screen. Nothing runs while nothing moves. Numbers to tune are at the top of the file (grid 28 px, reach 160 px)
and in the two easing lines (trail 0.16, fade 0.07 / 0.08).

## Free files for dev.to
`free/like.json` (dark set) and `free/like-light.json` (light set) are linked from the dev.to lessons: keep these paths.
