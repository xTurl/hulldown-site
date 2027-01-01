# Hulldown website

Open `index.html` in a browser. The site uses static HTML, CSS and JavaScript with no build step. Text and gallery entries live in `js/i18n.js`. The wallet, garage, reserves and credit history in the gallery are fictional. The two languages share the example battles in `js/sample.js`.

## Publish to GitHub Pages

Run `node scripts/version-assets.mjs` after changing styles, scripts, artwork or screenshots. Commit the updated HTML files with those changes. The script adds content-based versions to asset URLs so returning visitors get the matching styles and scripts. It does not change the app release number.

Use `node scripts/version-assets.mjs --check` to check the URLs without writing files. When testing a redesign, also load the previous site first and visit the new page in the same browser profile with caching enabled.

## Refresh the screenshots

Run `npm run package` in the Hulldown app repository to build the current Vue renderer. From this site's root, use Node 22+ with Playwright Core, Sharp and a compatible Chromium browser. For example, on Linux with Chromium installed:

```sh
npm install --no-save --package-lock=false playwright-core sharp
CHROME_PATH=/usr/bin/chromium node scripts/capture.mjs ../Hulldown/.vite/renderer/main_window
```

If Playwright Core is already installed elsewhere, install only Sharp and set `PLAYWRIGHT_PATH` to the absolute path of its package directory. The renderer path above is the default when the repositories are siblings.

Each capture produces a lossless WebP for the gallery and a matching PNG fallback. Commit both formats together. The script opens the built renderer in Chromium with a fictional account and blocks requests outside the local bundle. The default run captures seventeen views in English and Polish and keeps the existing equipment guide and three map reports. Set `SCREENSHOT_DIR` to preview changes outside the public gallery.

With `WOT_DIR` set, the Bourrasque guide uses Hulldown’s own reader to load equipment, role and perk icons from local game packages. The script checks that every displayed icon loads before saving the gallery. You can also supply `SETUP_ICONS_FILE` to refresh the guide from a local JSON object matching the app's `getSetupIcons()` result (icon keys mapped to PNG data URLs). Keep that file outside the site repository.

### Coach on the map

To refresh all twenty-one views, set `WOT_DIR` to the WoT client folder containing `res/packages`. The app source defaults to the sibling Hulldown repository. Set `HULLDOWN_SOURCE` to use another checkout with its locked dependencies installed.

```sh
WOT_DIR="/path/to/World of Tanks/eu" CHROME_PATH=/usr/bin/chromium node scripts/capture.mjs
```

The Redshire example uses the last battle in the sample session. The route, team positions, platoon, HP readings, gun directions and events are fictional. Hulldown reads the local map and elevation and computes the terrain advice for shot 10. The timeline zooms in 2× at 3:41. The tracked E 50 M has 412 of 2,050 HP left. The amber STB-1 is a platoon mate. Coach flags the loss of nearby support at 4:09, before the IS-7 hit at 4:22. The script reads no player profiles or replays and writes only the rendered screenshots.

Check both languages, the gallery captions and the map dimensions in `js/main.js` after map or UI changes. Update the version in both gallery captions in `index.html` and `scripts/demo.mjs` together. Check the equipment review date and figures in `js/i18n.js`, then run the asset version script.

## Layout review

The project copy of Excellence includes its own browser check. With Chrome or Chromium available, run:

```sh
CHROME_PATH=/usr/bin/chromium node .agents/skills/excellence/scripts/review.mjs "file://$PWD/index.html" /tmp/hulldown-review --widths 320,390,820,1280,1920,2560
```

Run `CHROME_PATH=/usr/bin/chromium node scripts/check-gallery.mjs` to test gallery loading and keyboard navigation with delayed requests. Check both languages, the mobile menu and battle selection. Language choices are remembered locally after a manual selection. Check both versions of [the privacy notice](privacy/index.html) whenever providers, storage or consent flows change. The copy of the app license in [license.txt](license.txt) should match Hulldown’s LICENSE.

## Website analytics

Before publishing, open [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/get-started/) and choose **Manage site** for hulldown.app. Select **Enable with JS Snippet installation** and save with **Update**. Keep proxying enabled for aggregate traffic statistics. Verify that neither page contains an automatically injected beacon in the HTML response. Automatic injection runs independently of consent. The script policy on both pages allows the manual URL and blocks the currently used versioned injection URL as a fallback.

On the public site, `js/analytics.js` loads the beacon after opt-in using the public site token. The footer allows withdrawal and the preference is shared across tabs. Run `CHROME_PATH=/usr/bin/chromium node scripts/check-analytics.mjs` to check both pages offline.

## Fonts

The local WOFF2 assets are subsets of Open Sans Regular, Bold and Condensed ExtraBold 3.003. See [the SIL Open Font License](fonts/OFL.txt).

## Downloads

Hulldown publishes a stable version tag with `Hulldown-Setup.exe`, `hulldown-linux-x64-<version>.AppImage`, `hulldown-linux-x64-<version>.zip` and `SHA256SUMS` to [Hulldown-releases](https://github.com/xTurl/Hulldown-releases/releases). The links follow the latest stable release. Each Linux format has a separate link and size. If a file is missing, its link opens the release page. Refresh the gallery version label only when you replace the screenshots.

Near the download section, `js/release.js` requests GitHub's latest release once per page load. Sizes use decimal MB and the date uses UTC. Downloads, checksums and release notes share a tag. Missing or incomplete files link to that release. If the API is unavailable, the Windows link points to the latest installer and the Linux and checksum links open the latest release. The Claude warning applies to v1.12.2. The unsigned installer notice appears for v1.17.1 and for releases whose notes include a line starting with `The Windows installer is unsigned.` Check both languages before publishing.

With the same Chromium setup as above, check updates and failure cases offline or regenerate the social card after artwork changes.

```sh
CHROME_PATH=/usr/bin/chromium node scripts/check-release.mjs
CHROME_PATH=/usr/bin/chromium node scripts/share.mjs
```
