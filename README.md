# 🍎 Helix Jump: The Fruit Crave

A nostalgic arcade-style Helix Jump game with retro chiptune music, collectible fruits, and exciting power-ups!

## 🎮 [Play Now!](https://hagay-ladany.github.io/HelixJump_TheFruitCrave)

---

## 📖 About

Helix Jump: The Fruit Crave is a browser-based 3D arcade game built with Three.js. Guide your bouncing orange down the helix tower, collect fruits, avoid hazards, and beat your best score!

## ✨ Features

- **6 Unique Levels** - Each with distinct themes, colors, and challenges
- **Power-ups & Collectibles**:
  - 🍎 Apple - Restores 1 life (max 5)
  - 🍌 Banana - Increases speed and jump height
  - 🍫 Chocolate - Adds 5 seconds to timer
  - 💎 Diamond - Drill through enemies temporarily
- **Hazards to Avoid**:
  - 🪳 Cockroach - Reduces speed and jump height
  - 🤢 Rotten Food - Slows movement
  - 👻 Ghosts, 🦇 Bats, 👹 Monsters
- **Retro Chiptune Soundtrack** - Original XM and MOD tracks, including a countdown cue for the last 10 seconds. The finale reprises level 5.
- **High Scores** - View the top 15 runs stored in this browser. The hosted build also attempts to sync submitted scores to the configured Apps Script endpoint.
- **Difficulty Modes** - Easy, Medium, and Hard with score multipliers
- **PWA Support** - Install on mobile for app-like experience

## 🎯 How to Play

1. **Rotate the tower** by dragging/swiping left or right
2. **Collect fruits** to gain power-ups and points
3. **Avoid hazards** - red platforms and enemies will hurt you!
4. **Complete levels** before time runs out
5. **Save your score** to the leaderboard

## 🕹️ Controls

| Platform | Action |
|----------|--------|
| **Mouse** | Click and drag to rotate |
| **Touch** | Swipe left/right to rotate |
| **Keyboard** | Arrow keys or A/D to rotate |

## 🛠️ Development

### Prerequisites
- Any modern web browser
- A local web server (for development)

### Running Locally

1. Clone the repository:
```bash
git clone https://github.com/Hagay-Ladany/HelixJump_TheFruitCrave.git
cd HelixJump_TheFruitCrave
```

2. Start a local server:
```bash
# Using Python
python -m http.server 8080

# Using Node.js (npx)
npx serve .
```

3. Open `http://localhost:8080` in your browser. Press Play to start the music. Music and effects can be muted independently. Press P or Esc to pause.

### Browser smoke test

With the server running, use Python and Playwright in a second terminal.

```bash
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
```

The test checks desktop and mobile layouts, steering, restart, level transitions, the bonus stage and end screens. It samples the music gain output with a Web Audio analyser to catch silent playback. It never submits scores.


### Project Structure
```
HelixJump_TheFruitCrave/
├── index.html          # Main game file
├── js/                 # JavaScript libraries
│   ├── three.min.js    # Three.js 3D engine
│   ├── audio-synth.js  # Tracker playback and synthesized sound effects
│   ├── arcade-art.js   # Three.js models and textures
│   ├── landscape.js    # Stage scenery
│   └── showcase.js     # Animated title artwork
├── css/styles.css      # Menu, controls and HUD
├── fonts/              # Lilita One and its license
├── chiptune2/          # Chiptune music player
├── sound/              # Game music tracks
├── images/             # Sprites and backgrounds
└── site.webmanifest    # PWA manifest
```

## 🎵 Credits

- **Typeface**: Lilita One by Juan Montoreano (SIL Open Font License, see `fonts/OFL.txt`)
- **Game Development**: Hagay Ladany
- **3D Engine**: [Three.js](https://threejs.org/)
- **Music Player**: [libopenmpt](https://lib.openmpt.org/libopenmpt/)
- **Music Tracks**: Various chiptune artists (see `sound/original.names`)

## 📄 License

This project is for educational and entertainment purposes.

## 📝 Improvement Suggestions

See [IMPROVEMENTS.md](IMPROVEMENTS.md) for a comprehensive list of suggested enhancements and optimizations.

---

Made with ❤️ by Hagay Ladany
