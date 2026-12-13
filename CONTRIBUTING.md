# Contributing to Crane Tower Builder

Thanks for helping build the tower higher.

## Set up your copy

1. Fork this repository on GitHub.
2. Clone your fork:

   ```bash
   git clone https://github.com/YOUR-USERNAME/crane-tower-builder.git
   cd crane-tower-builder
   ```

3. Create a branch for your change:

   ```bash
   git checkout -b my-change
   ```

4. Start a local server:

   ```bash
   python3 -m http.server 8000
   ```

5. Open `http://localhost:8000` and test your change.

There is no package install or build step for normal development. Edit the
files in `css/` and `js/`, then refresh the browser.

## Where things live

- `index.html` — page markup, HUD, and menus
- `css/styles.css` — all styling
- `js/save.js` — saved coins, records, unlocks, and settings
- `js/config-state.js` — constants, levels, block types, and game state
- `js/audio.js` — synthesized music and sound effects
- `js/wind.js` — wind and gusts
- `js/scene.js` — Three.js scene, environment, and construction site
- `js/crane.js` — crane, cable visuals, guide, dust, and particles
- `js/stability.js` — tower stability model
- `js/physics.js` — trolley, pendulum, falling blocks, and collisions
- `js/game.js` — modes, scoring, spawning, drops, and collapse flow
- `js/camera.js` — camera movement
- `js/ui.js` — HUD, menus, challenges, settings, and shop
- `js/input.js` — keyboard, touch, drag, and buttons
- `js/main.js` — boot sequence and game loop
- `vendor/three.min.js` — bundled Three.js library; please do not edit it by hand

The JavaScript files are plain browser scripts loaded in order by
`index.html`. They intentionally share global game objects such as `G`,
`Wind`, `Physics`, and `UI`, so no bundler is needed.

## Before opening a pull request

- Play at least one Endless run and drop several blocks.
- Check pause/resume and restarting.
- Check the layout at a phone-sized width if you changed UI or controls.
- If you changed gameplay code, rebuild the single-file release:

  ```bash
  python3 tools/build_single_file.py
  ```

- Commit with a short message explaining the change, push your branch, and
  open a pull request against `main`.
