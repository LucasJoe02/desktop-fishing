# 🎣 Fishing Widget

A passive fishing game that lives in the corner of your screen. The fisherman casts his line and fishes on his own — you just click when something bites.

The widget floats above all other windows and is fully click-through when you're not hovering over it, so it never interrupts your workflow.

![Night fishing widget with animated bobber]

---

## Features

- **Passive gameplay** — the fisherman fishes by himself; no input needed until a bite
- **10 fish species** across 5 rarity tiers, each with a realistic size range
- **Persistent collection** — your catches are saved between sessions
- **Always on top** — sits over every other app without blocking clicks
- **Multi-monitor support** — drag the widget to any screen via the status bar

---

## Running the game

**Prerequisites:** [Node.js](https://nodejs.org) (v18 or later)

```bash
# 1. Install dependencies (first run only)
cd fishing
npm install

# 2. Launch
npm start
```

The widget appears in the bottom-right corner of your primary display. No dock icon is shown.

---

## How to play

| What you see | What to do |
|---|---|
| Bobber bobbing gently | Wait — the fisherman is fishing |
| Bobber bouncing rapidly | Getting close — a fish is nibbling |
| **"Fish on! Click!"** + flashing `!` | **Click anywhere on the widget** to reel it in |
| Catch card appears | See what you caught — name, length, and rarity |
| "Got away! 😢" | You missed the 8–12 second window — cast again |

---

## Fish species

| Species | Rarity | Size range |
|---|---|---|
| Bluegill | Common | 4 – 10 in |
| Yellow Perch | Common | 6 – 14 in |
| Common Carp | Uncommon | 14 – 30 in |
| Largemouth Bass | Uncommon | 10 – 24 in |
| Channel Catfish | Uncommon | 12 – 28 in |
| Rainbow Trout | Rare | 8 – 20 in |
| Northern Pike | Rare | 18 – 40 in |
| Walleye | Rare | 12 – 28 in |
| Atlantic Salmon | Epic | 20 – 36 in |
| Lake Sturgeon | Legendary | 36 – 72 in |

---

## Controls

| Control | Action |
|---|---|
| **Click** (on bite) | Reel in the fish |
| **📖 button** | Open / close your fish collection |
| **✕ button** | Quit |
| **Drag status bar** | Move the widget to any monitor |

---

## Fish collection

Click the 📖 button to open your logbook. It shows every species you've caught, sorted by rarity, along with the longest specimen and total catch count for each. The panel opens beside the widget on whatever monitor it's currently on.

Your collection is saved automatically to:

- **macOS:** `~/Library/Application Support/fishing/fishing-collection.json`
- **Windows:** `%APPDATA%\fishing\fishing-collection.json`
- **Linux:** `~/.config/fishing/fishing-collection.json`

---

## Project structure

```
fishing/
├── main.js              # Electron main process — windows, IPC, data persistence
├── package.json
└── renderer/
    ├── index.html       # Game window
    ├── styles.css       # Game styles and animations
    ├── game.js          # Game logic and state machine
    ├── collection.html  # Fish collection panel
    ├── collection.css   # Collection panel styles
    └── collection.js    # Collection panel logic
```
