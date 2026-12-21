<div align="center">

<img src="./assets/logo.svg" width="84" height="84" alt="Ink Relief Vermilion Seal" />

# Ink Relief · 墨岚浮山 (DeepSeek Harness)

**Stark Black-and-White 3D Chinese Ink-Wash × 24-Frame Hand-Painted Cranes × Seamless Gaussian Frosted Glass**

[简体中文](./README.md) | English · **Sister Repo (Google Antigravity)**: [`SpongeBaby-124/ink-relief-agy`](https://github.com/SpongeBaby-124/ink-relief-agy)

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-B22E28.svg)](./LICENSE)
[![npm](https://img.shields.io/npm/v/ink-relief-dsh?color=B22E28&label=npm)](https://www.npmjs.com/package/ink-relief-dsh)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-Web%20%26%20Desktop-14171A.svg)](https://github.com/deepseek-ai/dsh)

<br />

<img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-hero-clean.jpg" alt="Ink Relief Immersive Full View" width="100%" />

</div>

---

## 24-Frame Hand-Painted Ink Cranes Animation

Built from 12 monochrome sumi-e keyframes aligned via head/beak template matching and 2× interpolated with OpenCV DIS optical flow into a **24-frame transparent WebP sprite strip**:

<div align="center">
  <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/ink-cranes-24fps.gif" alt="24-Frame Ink Cranes Animation" width="86%" />
</div>

---

## Visual Highlights

| Seamless Frosted-Glass Right Sidebar (Zero Jelly Effect · Smart Text Avoidance) | True Gaussian Frosted-Glass `/` Command Menu |
| :---: | :---: |
| <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-frosted-rightbar.jpg" alt="Frosted Glass Right Sidebar" width="100%" /> | <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-slash-glass-menu.jpg" alt="Frosted Glass Slash Menu" width="100%" /> |

| Vermilion Seal Live Tuner Panel (Bottom-Right) | Automatic Dark Mode ("Night Ink Mountain") |
| :---: | :---: |
| <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-seal-panel.jpg" alt="Live Seal Tuner Panel" width="100%" /> | <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-dark-night-ink.jpg" alt="Night Ink Dark Mode" width="100%" /> |

---

## Features

- **Single Seamless Full-Bleed 3D Ink-Wash Scroll**: Crisp rice-paper white (`#FBFCF7`) paired with sculpted charcoal cliffs, a lone straw-hat traveler on the left ledge, an ancient pine on the right, a hand-painted vermilion sun, and a corner seal stamp. Anchored once on the root frame for **zero jelly lag and zero duplicated sun artifacts** when toggling sidebars.
- **True Gaussian Frosted Glass (`backdrop-filter: blur()`)**: Unified single-layer frosted glass across both sidebars, `/` slash command menus, model selectors, context menus, and modals—smoothly blurring the exact ink landscape beneath.
- **24-Frame Flying Ink Cranes**: Smooth CSS `steps(24, end)` animation that respects `prefers-reduced-motion`.
- **Song-Style Orchid & Plum Stationery Composer**: A 30%-opacity translucent composer anchored over delicate hand-painted Song-dynasty ink orchids, distant hills, and crimson plum blossoms.
- **Immersive Auto-Hide Header & Zero-Overlap Reading Layout**: The top bar fades cleanly out of the way so the cliffs and sun reach the top edge unbroken, gliding back into view on top-edge hover. Automatically clears the left cliff when the right sidebar opens and hides the floating environment card by default.
- **Light & Dark Auto-Adaptation + Live Vermilion Seal Panel**: Click the vermilion **"墨"** seal at the bottom right to toggle animations/chrome and live-tune blur radius (`0–36px`), glass opacity, and composer opacity.
- **Zero External Runtime Dependencies**: Pure ESM plugin; non-invasive and cleanly removable.

---

## Installation

### Option 1: Install from npm via DSH CLI (Recommended)

```bash
dsh plugin --profile web add ink-relief-dsh
```

> Or inside DSH Desktop / Web UI: go to **Settings → Plugins → Add plugin**, enter `ink-relief-dsh`, and click **Install**.

### Option 2: Install directly from GitHub (No build scripts required)

```bash
dsh plugin --profile web add github:SpongeBaby-124/ink-relief-dsh
```

> Or download `ink-relief-dsh-1.0.0.tgz` from [Releases](https://github.com/SpongeBaby-124/ink-relief-dsh/releases/latest) and run `dsh plugin --profile web add ./ink-relief-dsh-1.0.0.tgz`.

### Option 3: Add as a DSH Custom Plugin Index (Format-1)

Enable **Plugins → Experimental → Custom plugin indexes**, open **Discover → Add index source**, and paste:

```text
https://raw.githubusercontent.com/SpongeBaby-124/ink-relief-dsh/main/market/index.json
```

Restart `dsh web` (or DSH Desktop) and refresh to activate.

### Uninstall

```bash
dsh plugin --profile web remove ink-relief-dsh
```

---

## Sister Edition (Google Antigravity)

Using **Google Antigravity (AGY)** as well? Get the matching native `/theme` plugin:

- Repository: [`SpongeBaby-124/ink-relief-agy`](https://github.com/SpongeBaby-124/ink-relief-agy)
- Install via CLI: `agy plugin install https://github.com/SpongeBaby-124/ink-relief-agy`

---

## License & Art Attribution

- Code is licensed under [MITNC-1.0](./LICENSE) (`MIT + NO CLAUDE License`, `LicenseRef-MITNC-1.0`).
- The 3D ink-wash landscape, crane keyframes, and Song-style stationery artwork are AI-assisted illustrations post-processed with manual composition cleanup, pixel-level alpha matting, template registration, and OpenCV DIS optical-flow frame interpolation.
