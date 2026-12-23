<div align="center">

<img src="./assets/logo.svg" width="84" height="84" alt="Ink Relief 墨岚琉璃 印章" />

# Ink Relief · 墨岚琉璃（DeepSeek Harness）

**极致黑白 3D 中国水墨画 × 24 帧手绘飞鹤 × 宣纸零色差液态玻璃（Web & Windows/macOS 桌面端全兼容）**

简体中文 | [English](./README.en.md) · **姐妹仓库（Google Antigravity）**：[`ink-relief-studio`](https://github.com/SpongeBaby-124/ink-relief-studio)（液态玻璃完整版） · [`ink-relief-agy`](https://github.com/SpongeBaby-124/ink-relief-agy)（原生 `/theme` 纯净版）

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-B22E28.svg)](./LICENSE)
[![npm](https://img.shields.io/npm/v/ink-relief-dsh?color=B22E28&label=npm)](https://www.npmjs.com/package/ink-relief-dsh)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-Web%20%26%20Desktop-14171A.svg)](https://github.com/deepseek-ai/dsh)

<br />

<img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-v11-slash-panel.png" alt="Ink Relief v1.1 同宣液态玻璃与调参面板" width="100%" />

</div>

---

## 24 帧手绘水墨远鹤动画预览

由 12 帧纯黑白灰手绘水墨原画经头喙配准 + OpenCV DIS 双向光流二倍插帧合成 **24 帧透明 WebP 精灵条**，四只远鹤高低错落、丝滑振翅掠过晴空：

<div align="center">
  <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/ink-cranes-24fps.gif" alt="24 帧手绘水墨飞鹤动画" width="86%" />
</div>

---

## 视觉与交互实拍（v1.1 同宣）

| Windows 桌面端 38px 标题栏兼容 · 左右同宣零色差液态玻璃侧边栏 | 暗色模式自动跟随 · 「夜岚玄墨」液态琉璃 |
| :---: | :---: |
| <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-v11-desktop-dualbar.png" alt="Windows 桌面端双栏零色差液态玻璃" width="100%" /> | <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-v11-dark.png" alt="夜岚玄墨暗色模式" width="100%" /> |

---

## 核心特性（v1.1.0 全面重构升级）

- **独立全屏 GPU 分卷舞台（彻底兼容 Web & Windows/macOS 桌面端）**：不再占用宿主 `.frame::before` 伪元素，彻底解决 Windows 桌面端标题栏导致壁纸被压扁及破坏拖拽的问题；脱离 CSS Modules 哈希类名强依赖，兼容官方桌面端与社区桌面壳层。
- **宣纸不动点零色差液态玻璃侧边栏**：按原画宣纸 `rgb(252, 253, 247)` 精确标定左右双栏滤镜（左 `contrast(0.72) brightness(1.16)`、右 `contrast(0.82) brightness(1.10)`），左右侧边栏与主画卷宣纸 **0 色差无缝衔接**，柔化焦墨悬崖不挡字，消除底部滚动白边与中部云雾裁切线。
- **0ms 锁相同曲线 GPU 避字动画**：展开右侧边栏且左栏收起时，左半画卷按 DSH 宿主同款过渡曲线（`var(--ds-transition-duration-slow) var(--ds-ease-in-out)`）纯 GPU 同步左移退避悬崖，右侧红日古松纹丝不动，零延迟、零果冻效应。
- **双层同骨架宋式幽兰寒梅花笺 + 破除 Nested Backdrop Root 截断**：视觉原画与烟墨/朱砂红梅光学底片分离，输入框采用 `::before` 独立玻璃托层，让挂在输入框内的 `/` 斜杠命令弹窗、模型选择器与二级子菜单 100% 穿透模糊底层页面。
- **双模糊控制栏解耦 & 6 滑块 `<1ms` 实时调参**：点击右下角朱砂 **「墨」** 方印可独立控制 **侧边栏模糊** 与 **输入框 / 弹窗模糊**（均支持 `0px` 瞬时彻底清澈并同步归零光学底片），全部 6 根滑块纯 CSS 变量驱动、零延迟跟手。
- **完整适配 `dsh-market` 主题契约**：覆写全部市场设计令牌与 `--dshm-sticky-bg` / `--dshm-stuck-bg` 透明底吸顶毛玻璃变量，支持亮暗双模式自动切换。
- **零外部运行时依赖**：纯原生 ESM 插件，不修改 DSH 任何源码，卸载即彻底还原。

---

## 快速安装

### 方式一：通过 `dsh-market` 插件市场一键安装（推荐）

在 DeepSeek Harness 中打开 **插件 → 插件市场 → 主题**，搜索 `ink-relief-dsh` 或 **墨岚琉璃** 一键安装并切换。

### 方式二：通过 npm / DSH 界面安装

- **DSH 桌面端 / Web 端界面**：打开 **插件 → 添加插件**，输入 `ink-relief-dsh` 点击安装并启用；
- **CLI（`dsh web`）**：

```bash
dsh plugin --profile web add ink-relief-dsh
```

### 方式三：从 GitHub 直接安装（免构建）

```bash
dsh plugin --profile web add github:SpongeBaby-124/ink-relief-dsh
```

> 或从 [Releases](https://github.com/SpongeBaby-124/ink-relief-dsh/releases/latest) 下载 `ink-relief-dsh-1.1.0.tgz` 离线安装：`dsh plugin --profile web add ./ink-relief-dsh-1.1.0.tgz`。

### 方式四：添加到 DSH 自定义索引源（Format-1）

在 DSH 中开启 **插件 → 实验性插件 → 自定义插件索引**，切换到 **发现 → 添加索引源**，粘贴：

```text
https://raw.githubusercontent.com/SpongeBaby-124/ink-relief-dsh/main/market/index.json
```

### 卸载

```bash
dsh plugin --profile web remove ink-relief-dsh
```

---

## 姐妹版本（Google Antigravity）

- **完整液态玻璃增强版（Ink Relief Studio · 墨岚琉璃）**：[`SpongeBaby-124/ink-relief-studio`](https://github.com/SpongeBaby-124/ink-relief-studio)
- **原生 `/theme` 纯净主题版**：[`SpongeBaby-124/ink-relief-agy`](https://github.com/SpongeBaby-124/ink-relief-agy)

---

## 开源许可与美术说明

- 源代码采用 [MITNC-1.0](./LICENSE)（`MIT + NO CLAUDE License`，自定义 SPDX：`LicenseRef-MITNC-1.0`）。
- 3D 山水画卷、手绘飞鹤关键帧与双层宋式幽兰寒梅花笺为 AI 辅助绘制，并经人工构图精修、像素透明去背、头喙模板配准、OpenCV DIS 双向光流插帧与双层光学分色二次制作。
