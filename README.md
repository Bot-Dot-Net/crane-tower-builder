# Crane Tower Builder

![Crane Tower Builder cover](assets/cover.png)

**How high can you build before the tower gives up?**

Crane Tower Builder is a 3D physics-based construction arcade game. Operate a tower crane carrying concrete blocks on a swinging cable, time each release, and stack the tallest stable skyscraper you can before wind, sway, and bad alignment bring it down.

## Play online

Play the published browser version on itch.io:

**https://minyrow.itch.io/crane-tower-builder**

## Features

- Pendulum cable physics — the hanging block swings with real momentum, preserved on release
- Wind and gusts that strengthen as the tower grows
- Tower sway, structural stress, and collapse
- Four modes: Endless, Challenge, Time Attack, and Sandbox
- Dust, camera shake, and synthesized sound effects
- Coins, best height/score, unlocks, and settings saved in the browser between visits
- Keyboard, mouse, and touch controls

## Controls

| Action | Control |
| --- | --- |
| Move crane trolley | `A` / `D` or `←` / `→` |
| Shorten / lengthen cable | `W` / `S` |
| Drop block | `Space` |
| Restart | `R` |
| Pause | `Esc` |
| Touch | On-screen controls and dragging |

## Run locally

The full game is contained in `index.html`, so there is no build step.

Open `index.html` directly in a modern browser, or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project structure

```text
.
├── index.html        # Complete playable game
├── assets/
│   └── cover.png     # Cover art
└── README.md
```

## Technology

- Three.js for 3D rendering
- JavaScript physics for pendulum motion, stacking, wind, sway, and collapse
- HTML5 Canvas/WebGL, CSS, and Web Audio
- Browser `localStorage` for saved progress and settings

## AI disclosure

This game was developed with AI assistance for code, content, and cover art.

## License

No license has been specified yet.
