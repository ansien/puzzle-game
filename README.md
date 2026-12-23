# Pocket Tidy

[Play Pocket Tidy](https://andries.io/puzzle-game/)

For a standalone desktop copy, use Node.js 26 and run `npm ci` and `node build.cjs`, then open **Pocket Tidy.html**. A browser may limit progress storage for local files.

## Install on iPhone

Use the hosted HTTPS game address, not the ZIP or the desktop HTML file. In Safari, tap Share (or open the page menu and tap Share), choose **Add to Home Screen**, turn on **Open as Web App** if available, then tap **Add**. Launch the new icon once while connected. The game caches its files and saves progress locally on that device. If the action is missing, check Edit Actions in the share sheet.

[Apple's instructions](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios)

## Web and Android

Visit the hosted link in a modern browser. Tap **Install** above Undo or in the pause menu for the installation guide. Both shortcuts hide when the game detects an installation. Progress and best times are stored per browser and device.

## Play

During play, press **Shift+N** to skip to the next room without recording a score. The last room wraps to level 1.

Swipe or drag sideways to search the whole room. The arrows below the goals also move the view, and the mint bar shows which part of the room is visible. On desktop you can use the left and right arrow keys or a horizontal trackpad gesture.

Clear the tops of piles first. Tap a buried item to highlight its cover. Tap a free item to collect it, or hold to peek underneath and drag it to the matching goal or the tray. Releasing elsewhere puts it back. A broad cover can reveal two items at once.

Finish either goal to bring in the category shown under **Next**. Its items leave the tray automatically.

**Next** shows how many you need. Store the whole set to turn the card mint and chain two goals together. Try a double discovery by uncovering two matching items, or a perfect clear by emptying a tray with just one slot left. Seven matching pickups in a row charge the vacuum. Tap **Sweep** to collect up to five exposed matches. You get free sweeps with 12 or fewer items left. Sweeps leave starred items for you and count as a single move for Undo.

Each goal adds to the scenery. Look for a glowing treasure chest after clearing 40% of a room. Tap it to search a hiding place, unwrap a parcel, combine supplies, catch a traveler or light up the sky, depending on the chapter. Every fifth room has an extra three-step party task. These optional activities pause the clock and are also available from Pause and the results screen. Visit **Pause → Album** to see your discoveries.

**Pause → Home** opens Pip and Poppy’s house. Swipe to explore and pinch to zoom. Each finished room adds three decorations and each discovery adds another. Drag a treasure onto the floor or furniture, or select it and tap a clear spot. Select a placed treasure to move it or pack it up. Change the wallpaper, unlock a puppy and choose a party shirt after 15 wins. Finish Midnight Gala to throw the party at home.

Tap a piece in the room or choose **Furniture** to rearrange the house. Drag a piece or select it and tap the floor. **Rotate** turns it clockwise by 90° and keeps it selected for another turn. If the new direction needs more room, tap a clear spot or use **Find space**. Treasures on top move and turn with the furniture. A check mark means the piece is already in the room.

Drag the big plant or lamp directly, or tap one and choose **Pack up**. Other freestanding decorations, including Pip, the duck and teddy, work like treasures. You can pack furniture with its treasures and undo changes while arranging. The coffee table stays available for the birthday cake and can move anywhere it fits.

Each different room you finish counts toward 15 furniture rewards. The striped pouf, reading chair and paint easel unlock after 1, 3 and 5 rooms. Tap a new reward on the victory screen to place it immediately, or find it later in the furniture tray. The tray shows your next milestone.

Open Pause → Settings to balance music and sound effects or skip a track. The sliders save on this device. Reset audio restores 30% music and 100% effects. On supported devices you can also turn on **Haptics** here. Vibration starts off.

Quick matches build a melody. Watch for the last empty tray slot to turn amber. When a new goal arrives, stored matches fly to it automatically. Tap **Skip** or press Escape to go straight to your stars after finishing a room. The game follows your device’s reduced motion preference.

Select objects matching either goal. The tray holds other items until their category appears. Filling it pauses play until you undo or replay. Two extra spaces unlock after levels 2 and 4. Pinch or use the wheel to zoom, then drag. The bulb suggests a match or a cover to store. If no safe route remains, it recommends Undo. Three hints are free per run, then each reveal adds 15 seconds. The timer starts on your first move. Complete a room in five minutes for three stars or seven minutes for two.

Choose the level name to replay an unlocked room with a shuffled layout. The 60 named rooms span five chapters. Sunny Study starts with 28 items. Each of the next eight rooms adds eight items. From room 10 onward, layouts grow by one item per room. The first two rooms can be solved using just one tray slot. New layouts have 8–27 categories drawn from 194 collectibles. Find two to seven of each regular item. The room keeps six signature categories and rotates the rest on replay. Look for piles on the picnic blanket, gym mats, hotel sofa and even the drum kit. Upgrading keeps unlocked levels, best scores and audio preferences. Untouched early layouts get the smaller piles. A game already in progress keeps its layout. Choose **New layout** in Pause to switch immediately. Saved times and stars are personal bests.

Help Poppy plan Pip’s surprise birthday party. At least once every three rooms, you’ll find one or two items marked with gold stars. Clear both regular goals before collecting them. Look for a birthday cake at Dawn Bakery and two medals at Fit Club. Each win reveals another story page. Open the level list and choose **Read the story** to revisit completed rooms in that chapter.

## Development

Use Node.js 26 and run `npm ci` in this directory. The checked-in files in `public/` are the HTML, CSS, fonts, audio, install images and manifest. Edit those and the modules in `src/`. Rebuild after changes. The generated folders `dist/`, `site/` and `review/` are ignored by Git.

| Command | Result |
| --- | --- |
| `npm run build` | Bundle the browser game, render the icons, generate the offline file list and write Pocket Tidy.html |
| `python -m http.server 8242 --bind 127.0.0.1 --directory dist` | Serve the built game at http://127.0.0.1:8242/ |
| `npm test` | Build and check packaging, saves, room layout, meshes, rendering and game rules |
| `npm run test:drag` | Start a disposable test server. Open the printed URL and then append `?software` to exercise both renderers. Each page reports PASS or a failure |
| `npm run format` | Format source, tests, styles, HTML and JavaScript tools |
| `npm run build:site` | Build and validate the versioned Pages release in `site/` |
| `node atlas.cjs` | Generate the interactive room gallery and contact sheets in `review/` |
| `node review.cjs` | Render a smaller set of sample rooms and item variants |

### Where to make changes

- `src/main.js` starts the game and registers the service worker. `src/app.js` connects the active run, undo history, timer and UI commands.
- `src/game/catalog.js` lists the rooms in level order. Append rooms to preserve saved level numbers. Each line contains a title, scene settings and inventory separated by pipes. The first six items always appear. The first two available items are the preferred opening goals. Keep pages in `src/game/story.js` in level order. Give at least one page in every three an `item` from that room and a `prompt` for the final pickup. Add a `single` label such as `Cake` for one pickup. Otherwise the room ends with two. A deal that repeatedly tumbles apart can use flatter items from the same inventory instead. Add chapter labels as needed.
- `src/game/rooms.js` defines each plan in floor coordinates. Use a unique layout key in the catalog. Furniture tops can hold piles, and blocked footprints reserve space for scenery. `src/render/environments.js`, `furnishings.js` and `landmarks.js` draw the settings, playable furniture and scenery.
- `src/game/collectibles.js` defines persistent numeric item IDs by array position. Append new names, add their meshes in `src/render/models.js` and review their size and handling in `src/game/placement.js`.
- `src/game/piles.js` builds the cover relationships and sets tray pressure. `src/game/placement.js` places each pile as a group and preserves its geometry on resize.
- `src/game/rules.js` owns deals, moves, hints, scoring and board migrations. The solver tries the prerequisites of each active goal and verifies the minimum peak tray use. `src/game/progress.js` validates saved runs and undo entries. Keep the existing storage key when migrating saves.
- `src/game/physics.js` uses Cannon-es to drop and settle each pile independently at 90 simulation steps per second. Objects can roll, slide and tip. After each drop, the game samples the visible mesh surfaces for contact and checks tray pressure against the resulting covers. It retries an opening that loses its intended puzzle when items fall off. Saves retain settled poses. Both renderers play the same trajectories unless reduced motion is enabled.
- `src/render/` contains the camera, mesh primitives, furnishings, WebGL renderer, software fallback and preview renderer. The tests and gallery import these same modules.
- `src/ui/` owns board layout, gestures, touch assistance, HUD, dialogs, installation and audio. Resolve media through `asset()` so standalone and hosted builds work alike.

The optional `score.py` script regenerates the three music files in `public/` using Python, NumPy, SciPy and FFmpeg on PATH.

### Publishing

Pushes to main run formatting and game checks before packaging and deploying to GitHub Pages. Each release has content-derived URLs for the assets and service worker. Online launches check for the latest page. Offline launches use the last fully cached release. [Open the updated game](https://andries.io/puzzle-game/play.html) if an older installation keeps showing the original version.

Graphics and synthesized sounds are original. The Pixelify Sans font license is included. No APK files, proprietary scripts, extracted audio or gameplay frames ship in the game.
