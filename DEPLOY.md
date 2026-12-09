# Deploy

## Preview locally
Animations load from `assets/lottie/preview.dat`, which browsers block on `file://`.
Run a local server in the repo folder and open http://localhost:8000:

    python3 -m http.server 8000

GoatCounter skips localhost, so local previews are not counted.

## Publish
GitHub Pages serves the `main` branch. Changes go through a pull request; Roman merges it
and the site updates within a minute or two at https://zeltrium.com.

## Free 5
A plain download, no email: `downloads/zeltrium-free-5.zip`. Its files are copied unchanged from
`products\pack-1-ui-30\release\zeltrium-ui-micro-interactions-v1.1` (json and lottie, dark and light,
for success, error, copy, checkbox, refresh) plus its own README.txt and LICENSE.txt.
The link to the full pack in those two files is https://zeltrium.com/full, so the visits show up in GoatCounter.
When the pack changes, rebuild the zip from the release folder and keep that link.

## Analytics (GoatCounter)
`assets/js/goatcounter-count.js` is loaded on every page and reports to
https://zeltrium.goatcounter.com. Click events come from `data-goatcounter-click`:
`download-free-5`, `custom-pill`, `gumroad-nav`, `gumroad-buy`, `custom-brief`, `custom-linkedin`, `about-brief`,
`about-linkedin`, `contact-mail`, `contact-linkedin` and the `behance-*` links. Visits from the free pack's
files show up as the page `/full/`.
If you change what is collected, update section 4 of `privacy.html`.

## Changing animations
Replace a file in the pack, then rebuild `assets/lottie/preview.dat`: brand-recolored,
XOR-encoded with the key in script.js, base64.
