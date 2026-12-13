# Crane Tower Builder

![Crane Tower Builder cover](assets/cover.png)

**How high can you build before the tower gives up?**

Crane Tower Builder is a 3D physics-based construction arcade game. Operate a tower crane carrying concrete blocks on a swinging cable, time each release, and stack the tallest stable skyscraper you can before wind, sway, and bad alignment bring it down.

## Play online

- **GitHub Pages:** https://bot-dot-net.github.io/crane-tower-builder/
- **itch.io:** https://minyrow.itch.io/crane-tower-builder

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

## Clone and run locally

```bash
git clone https://github.com/Bot-Dot-Net/crane-tower-builder.git
cd crane-tower-builder
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

There is no package install or build step for development. The game uses plain
HTML, CSS, and JavaScript files, so edit a file and refresh the browser to see
your change.

## Make changes

The source is split by game system so contributors do not need to edit one
large HTML file:

```text
.
├── index.html                 # Page markup, HUD, and menus
├── css/
│   └── styles.css             # All styling
├── js/
│   ├── save.js                # Saved progress and settings
│   ├── config-state.js        # Constants, levels, and game state
│   ├── audio.js               # Synthesized music and sound effects
│   ├── wind.js                # Wind and gusts
│   ├── scene.js               # Three.js scene and construction site
│   ├── crane.js               # Crane, cable visuals, guide, particles
│   ├── stability.js           # Tower stability model
│   ├── physics.js             # Pendulum, falling blocks, collisions
│   ├── game.js                # Modes, scoring, spawning, collapse
│   ├── camera.js              # Camera movement
│   ├── ui.js                  # HUD, menus, challenges, settings
│   ├── input.js               # Keyboard, touch, drag, buttons
│   └── main.js                # Boot sequence and game loop
├── vendor/
│   └── three.min.js           # Bundled Three.js library
├── assets/
│   └── cover.png              # Cover art
├── tools/
│   └── build_single_file.py   # Builds the itch.io single-file version
├── dist/
│   └── crane-tower-builder.html
└── LICENSE                    # MIT License
```

For example, change wind behaviour in `js/wind.js`, block physics in
`js/physics.js`, scoring and modes in `js/game.js`, or the look of the menus
in `css/styles.css`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the fork, branch, test, and pull
request workflow.

## Build the single-file version

itch.io uses one self-contained HTML file. After changing the source, rebuild
it with:

```bash
python3 tools/build_single_file.py
```

This writes `dist/crane-tower-builder.html`, with the CSS, game JavaScript,
and Three.js bundled into that one file.

## Technology

- Three.js for 3D rendering
- JavaScript physics for pendulum motion, stacking, wind, sway, and collapse
- HTML5 Canvas/WebGL, CSS, and Web Audio
- Browser `localStorage` for saved progress and settings

## AI disclosure

This game was developed with AI assistance for code, content, and cover art.

## License

Crane Tower Builder is released under the [MIT License](LICENSE). You may use,
copy, modify, merge, publish, distribute, sublicense, and sell copies of the
game, provided the copyright and permission notices are included.
