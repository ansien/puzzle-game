# Pocket Tidy

[Play Pocket Tidy](https://andries.io/puzzle-game/)

For a standalone desktop copy, run `npm ci` and `node build.cjs`, then open **Pocket Tidy.html**. A browser may limit progress storage for local files.

## Install on iPhone

Use the hosted HTTPS game address, not the ZIP or the desktop HTML file. In Safari, tap Share (or open the page menu and tap Share), choose **Add to Home Screen**, turn on **Open as Web App** if available, then tap **Add**. Launch the new icon once while connected. The game caches its files and saves progress locally on that device. If the action is missing, check Edit Actions in the share sheet.

[Apple's instructions](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios)

## Web and Android

Visit the hosted link in a modern browser. Tap **Install** above Undo or in the pause menu for the installation guide. Both shortcuts hide when the game detects an installation. Progress and best times are stored per browser and device.

## Play

Tap to collect. Hold an item until it lifts, then drag it to a green ring to uncover things underneath. Releasing without a green ring puts it back. Moving items uses no tray space and works with Undo.

Open Pause → Settings to balance music and sound effects or skip a track. The sliders save on this device. Reset audio restores 30% music and 100% effects.

Select objects matching either goal. The tray holds other items until their category appears. Filling it pauses play until you undo or replay. Two extra spaces unlock after levels 2 and 4. Pinch or use the wheel to zoom, then drag. The bulb reveals an item. Three hints are free per run, then each reveal adds 15 seconds. The timer starts on your first move. Complete a room in five minutes for three stars or seven minutes for two.

Choose the level name to replay an unlocked room with a shuffled layout. The 60 named rooms span five chapters. Each room has its own inventory drawn from 108 collectible categories. Upgrading from a six-room version keeps unlocked levels, best scores and audio preferences, and deals a new pile for an unfinished room. Later stages increase variety and pile size. Saved times and stars are personal bests.

## Publish and maintain

The rooms use a fixed orthographic Three.js camera. `dist/isometric.js` defines the surfaces and checks placement using model footprints. `dist/interior.js` builds the furnishings and `dist/models.js` builds the collectibles. `dist/world.js` handles GPU rendering, shadows, outlines and picking. The software renderer in `dist/mesh.js` also renders the item previews and runs the board when WebGL 2 is unavailable. Pinch or use the wheel to adjust zoom from 1× to 3×. The game remembers the zoom level until you change it.

Run `node build.cjs` after updating Three.js to refresh the bundled library and standalone file. Run `node atlas.cjs` to regenerate the room gallery and collectible sheet in `review`. The gallery uses the software renderer. Earlier saved layouts are repacked on load, keeping collected items, tray contents and undo history.

The contents of **dist** are the complete static site, including the game source. Each push to `main` runs the game checks and runs `node publish.cjs` to package **dist** into **site** for GitHub Pages. Each release has content-derived URLs for the assets and service worker. Online launches check for the latest page. Offline launches use the last fully cached release. [Open the updated game](https://andries.io/puzzle-game/play.html) if an older installation keeps showing the original version.

For local development, run `python -m http.server 8242 --bind 127.0.0.1 --directory dist` from this folder. Visit http://127.0.0.1:8242/ on that computer. For a production preview, run `node publish.cjs` and serve **site** instead. Run `node check.cjs` to validate the rules and asset list. Run `npm ci` and `node build.cjs` to regenerate the PNG icons and desktop HTML. The static game has no build-time dependencies at runtime.

Graphics and synthesized sounds are original. Baloo 2 and Nunito font licenses are included. No APK files, proprietary scripts, extracted audio or gameplay frames ship in the game.
