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

The script opens the built renderer in Chromium, supplies a fictional account from `scripts/demo.mjs`, and blocks requests outside the local bundle. It does not open Electron, read game files or contact AI providers. All nine views must render before any PNG is written. Check the resulting images and labels after UI changes. Keep the preview notice while the installer differs from the screenshots.

## Layout review

The project copy of Excellence includes its own browser check. With Chrome or Chromium available, run:

```sh
CHROME_PATH=/usr/bin/chromium node .agents/skills/excellence/scripts/review.mjs "file://$PWD/index.html" /tmp/hulldown-review --widths 320,390,820,1280,1920,2560
```

Check both languages, the mobile menu, battle selection and the gallery with the keyboard. The site has no analytics tag. Language choices are remembered locally after a manual selection. Check both versions of [the privacy notice](privacy/index.html) whenever providers, storage or consent flows change. The copy of the app license in [license.txt](license.txt) should match Hulldown’s LICENSE.

## Fonts

The local WOFF2 assets are subsets of Open Sans Regular, Bold and Condensed ExtraBold 3.003. See [the SIL Open Font License](fonts/OFL.txt).

## Installer details

The app's release workflow publishes a stable version tag with an uploaded `Hulldown-Setup.exe` to [Hulldown-releases](https://github.com/xTurl/Hulldown-releases/releases). No website edit is needed for routine releases. A local version bump, a draft or a manual CI artifact does not update the page.

As the download section approaches the viewport, `js/release.js` requests GitHub's latest release once per page load. The size uses decimal MB and the date uses UTC. The installer and release notes both link to that tag. With no API response, the static latest-release links remain available. If GitHub reports a release without a finished installer, visitors get the releases list. Only the affected v1.12.2 build displays the specific Claude key warning.

With the same Chromium setup as above, check updates and failure cases offline or regenerate the social card after artwork changes.

```sh
CHROME_PATH=/usr/bin/chromium node scripts/check-release.mjs
CHROME_PATH=/usr/bin/chromium node scripts/share.mjs
```
