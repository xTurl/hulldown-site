# Hulldown website

Open `index.html` in a browser. The site uses static HTML, CSS and JavaScript with no build step. Text and gallery entries live in `js/i18n.js`. The two languages share the example battles in `js/sample.js`.

## Publish to GitHub Pages

Run `node scripts/version-assets.mjs` after changing styles, scripts, artwork or screenshots. Commit the updated HTML files with those changes. The script adds content-based versions to asset URLs so returning visitors get the matching styles and scripts. It does not change the app release number.

Use `node scripts/version-assets.mjs --check` to check the URLs without writing files. When testing a redesign, also load the previous site first and visit the new page in the same browser profile with caching enabled.

## Refresh the screenshots

Run `npm run package` in the Hulldown app repository to build the current Vue renderer. From this site's root, use Node 22+ with Playwright Core and a compatible Chromium browser. For example, on Linux with Chromium installed:

```sh
npm install --no-save --package-lock=false playwright-core
CHROME_PATH=/usr/bin/chromium node scripts/capture.mjs ../Hulldown/.vite/renderer/main_window
```

If Playwright Core is already installed elsewhere, skip the install and set `PLAYWRIGHT_PATH` to the absolute path of its package directory. The renderer path above is the default when the repositories are siblings.

The script opens the built renderer in Chromium, supplies a fictional account from `scripts/demo.mjs`, and blocks requests outside the local bundle. It does not open Electron, read game files or contact AI providers. The script captures all twelve views in English and Polish before writing any PNG. Inspect the screenshots and labels, then run the asset version script. Keep the sample data notice. Set SCREENSHOT_DIR to preview changes outside the public gallery.

## Layout review

The project copy of Excellence includes its own browser check. With Chrome or Chromium available, run:

```sh
CHROME_PATH=/usr/bin/chromium node .agents/skills/excellence/scripts/review.mjs "file://$PWD/index.html" /tmp/hulldown-review --widths 320,390,820,1280,1920,2560
```

Check both languages, the mobile menu, battle selection and the gallery with the keyboard. The site has no analytics tag. Language choices are remembered locally after a manual selection. Check both versions of [the privacy notice](privacy/index.html) whenever providers, storage or consent flows change. The copy of the app license in [license.txt](license.txt) should match Hulldown’s LICENSE.

## Fonts

The local WOFF2 assets are subsets of Open Sans Regular, Bold and Condensed ExtraBold 3.003. See [the SIL Open Font License](fonts/OFL.txt).

## Downloads

Hulldown publishes a stable version tag with `Hulldown-Setup.exe`, `hulldown-linux-x64-<version>.zip` and `SHA256SUMS` to [Hulldown-releases](https://github.com/xTurl/Hulldown-releases/releases). The links follow the latest stable release. Refresh the gallery version label only when you replace the screenshots.

Near the download section, `js/release.js` requests GitHub's latest release once per page load. Sizes use decimal MB and the date uses UTC. Both downloads and the release notes share a tag. Missing or incomplete files link to that release. If the API is unavailable, the Windows link points to the latest installer and the Linux link opens the latest release. Only v1.12.2 displays its specific Claude key warning.

With the same Chromium setup as above, check updates and failure cases offline or regenerate the social card after artwork changes.

```sh
CHROME_PATH=/usr/bin/chromium node scripts/check-release.mjs
CHROME_PATH=/usr/bin/chromium node scripts/share.mjs
```
