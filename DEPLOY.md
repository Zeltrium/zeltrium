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

## Free files for dev.to
`free/like.json` (dark set) and `free/like-light.json` (light set) are linked from the dev.to lessons: keep these paths.
