<div align="center">

<img src="./assets/logo.svg" width="84" height="84" alt="Ink Relief Vermilion Seal" />

# Ink Relief · 墨岚琉璃 (DeepSeek Harness)

**Stark Black-and-White 3D Chinese Ink-Wash × 24-Frame Hand-Painted Cranes × Zero-Color-Shift Liquid Glass (Web & Windows/macOS Desktop)**

[简体中文](./README.md) | English · **Sister Repos (Google Antigravity)**: [`ink-relief-studio`](https://github.com/SpongeBaby-124/ink-relief-studio) (Liquid Glass) · [`ink-relief-agy`](https://github.com/SpongeBaby-124/ink-relief-agy) (Native `/theme`)

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-B22E28.svg)](./LICENSE)
[![npm](https://img.shields.io/npm/v/ink-relief-dsh?color=B22E28&label=npm)](https://www.npmjs.com/package/ink-relief-dsh)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-Web%20%26%20Desktop-14171A.svg)](https://github.com/deepseek-ai/dsh)

<br />

<img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-v11-slash-panel.png" alt="Ink Relief v1.1 Liquid Glass & Live Tuner" width="100%" />

</div>

---

## 24-Frame Hand-Painted Ink Cranes Animation

Built from 12 monochrome sumi-e keyframes aligned via head/beak template matching and 2× interpolated with OpenCV DIS optical flow into a **24-frame transparent WebP sprite strip**:

<div align="center">
  <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/ink-cranes-24fps.gif" alt="24-Frame Ink Cranes Animation" width="86%" />
</div>

---

## Visual Highlights (v1.1)

| Windows Desktop 38px Titlebar · Zero-Color-Shift Dual Liquid Glass Sidebars | Automatic Dark Mode ("Night Ink Mountain") |
| :---: | :---: |
| <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-v11-desktop-dualbar.png" alt="Desktop Dual Liquid Glass Sidebars" width="100%" /> | <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-v11-dark.png" alt="Night Ink Dark Mode" width="100%" /> |

---

## Features (v1.1.0 Complete Overhaul)

- **Dedicated Full-Bleed GPU Split-Scroll Canvas (Full Web & Windows/macOS Desktop Support)**: Renders on an independent fixed canvas instead of hijacking `.frame::before`, resolving Windows titlebar clipping & drag-region bugs and removing fragile CSS-module hash coupling.
- **Zero-Color-Shift Xuan-Paper Liquid Glass Sidebars**: Fixed-point calibrated to the scroll's exact Xuan-paper base `rgb(252, 253, 247)` (`contrast(0.72) brightness(1.16)` left / `contrast(0.82) brightness(1.10)` right), keeping text razor-sharp over dark cliffs with zero color seams or scroll-fade stripes.
- **0ms Phase-Locked GPU Text-Avoidance Motion**: When opening the right sidebar with the left collapsed, only the left cliff smoothly glides out on the GPU using DSH's exact transition curve (`var(--ds-transition-duration-slow) var(--ds-ease-in-out)`) while the vermilion sun and pine stay rock-solid.
- **Dual-Layer Optical Song Stationery Composer & Nested Backdrop Root Fix**: Separates visual orchid/plum artwork from the glass-refraction optical underlay, and moves composer glass onto `::before` so `/` command popups, model pickers, and nested submenus blur the page behind them cleanly.
- **Independent Dual Blur Sliders & `<1ms` 6-Slider Live Tuner**: Click the bottom-right vermilion **"墨"** seal to control **Sidebar Blur** and **Composer / Popup Blur** independently (including true `0px` crisp clarity), all driven directly via CSS custom properties with zero stylesheet rebuild lag.
- **Full `dsh-market` Theming Contract**: Overrides all market design tokens plus `--dshm-sticky-bg` / `--dshm-stuck-bg` for clean transparent-wallpaper scrolling, with full light & dark mode support.
- **Zero External Runtime Dependencies**: Pure ESM plugin; non-invasive and cleanly removable.

---

## Installation

### Option 1: Install from `dsh-market` (Recommended)

Open **Plugins → Market → Themes** inside DeepSeek Harness, search for `ink-relief-dsh` or **Ink Relief**, and install with one click.

### Option 2: Install via npm / DSH UI

- **DSH Desktop / Web UI**: Open **Plugins → Add plugin**, enter `ink-relief-dsh`, and click **Install**.
- **CLI (`dsh web`)**:

```bash
dsh plugin --profile web add ink-relief-dsh
```

### Option 3: Install directly from GitHub (No build scripts required)

```bash
dsh plugin --profile web add github:SpongeBaby-124/ink-relief-dsh
```

> Or download `ink-relief-dsh-1.1.0.tgz` from [Releases](https://github.com/SpongeBaby-124/ink-relief-dsh/releases/latest) and run `dsh plugin --profile web add ./ink-relief-dsh-1.1.0.tgz`.

### Option 4: Add as a DSH Custom Plugin Index (Format-1)

Enable **Plugins → Experimental → Custom plugin indexes**, open **Discover → Add index source**, and paste:

```text
https://raw.githubusercontent.com/SpongeBaby-124/ink-relief-dsh/main/market/index.json
```

### Uninstall

```bash
dsh plugin --profile web remove ink-relief-dsh
```

---

## Sister Editions (Google Antigravity)

- **Liquid Glass Studio Edition**: [`SpongeBaby-124/ink-relief-studio`](https://github.com/SpongeBaby-124/ink-relief-studio)
- **Native `/theme` Edition**: [`SpongeBaby-124/ink-relief-agy`](https://github.com/SpongeBaby-124/ink-relief-agy)

---

## License & Art Attribution

- Code is licensed under [MITNC-1.0](./LICENSE) (`MIT + NO CLAUDE License`, `LicenseRef-MITNC-1.0`).
- The 3D ink-wash landscape, crane keyframes, and dual-layer Song stationery artwork are AI-assisted illustrations post-processed with manual composition cleanup, pixel-level alpha matting, template registration, OpenCV DIS optical-flow frame interpolation, and dual-channel optical separation.
