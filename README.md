[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/zzzz814/aurelia-vale-open-world-game/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/zzzz814/aurelia-vale-open-world-game/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

# Aurelia Vale — Courier of the Sunken Crown

![A courier on horseback overlooking Bellflower and Azuremere](screenshots/01-cover.jpg)

A sealed letter washes up in Bellflower. Carry it across an island of pine woods, golden fields and mountain passes to wake the Sunken Crown.

## Play

Serve the `game/` directory with a local static server. For example, from the repository root run `python3 -m http.server 8000 --directory game --bind 127.0.0.1` and open [the game](http://127.0.0.1:8000/) in desktop Chrome with WebGL enabled. Everything loads locally. There is no install or build step.

Click to play. Follow the golden dashes to Elder Oren in the village square and press **E**. The six deliveries take you from Bellflower to Tidewatch, Honeywind Mill, Echo Ruins, Highsun Keep and the Crown Shrine. Each handoff lights the next beacon.

Bracken waits by the stable just southeast of the square. Find the sailboat at the pier east of town. Ride across Cedar Bridge to reach the highlands. Gold diamonds on the map mark the 24 sun shards. Walk, ride or sail close to collect them. After the summit celebration, choose **Explore the vale** to keep searching.

Look for turquoise mountain symbols on the compass as you travel. Visit eight scenic viewpoints to record their names on the world map. One is out on Azuremere, so take the sailboat. The counter beside your shards tracks discoveries for the current journey.

Sprinting and galloping use the stamina bar at the bottom of the screen. Ease off Shift to recover. If the bar runs out, you slow down briefly while it refills. Sailing costs no stamina.

## Controls

| Input | Action |
| --- | --- |
| W A S D | Move relative to the camera or steer the sailboat |
| Shift | Sprint or gallop |
| Space | Jump on foot or horseback |
| Mouse drag | Orbit the camera |
| Mouse wheel | Zoom |
| E | Talk or hand over a delivery |
| F | Mount, dismount, board or step ashore near land |
| M | Open or close the world map |
| Esc / P | Pause or resume. Restart is available in the pause menu |
| B / speaker button | Toggle sound |

The map faces north. **H** marks your horse and **S** marks the sailboat. Your arrow points in the direction you face.

## Captures and packaging

The four entries in [shots.json](shots.json) open playable scenes with a fixed starting view, seed and time of day. Append the query to the game URL. The cover, map, conversation and bridge captures are in [screenshots](screenshots/).

Run `node main.ts` with Node 22.18 or later. The packager copies the static game and four captures to `MAKEFUN_OUTPUT_DIR` (default `/output`) and writes the canonical `dossier.json` with the supplied helper.
