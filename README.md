<div align="center">

<img src="./assets/logo.svg" width="84" height="84" alt="Ink Relief 墨岚浮山 印章" />

# Ink Relief · 墨岚浮山（DeepSeek Harness）

**极致黑白 3D 中国水墨画 × 24 帧手绘飞鹤 × 单一无缝真·高斯毛玻璃**

简体中文 | [English](./README.en.md) · **姐妹仓库（Google Antigravity 版）**：[`SpongeBaby-124/ink-relief-agy`](https://github.com/SpongeBaby-124/ink-relief-agy)

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-B22E28.svg)](./LICENSE)
[![npm](https://img.shields.io/npm/v/ink-relief-dsh?color=B22E28&label=npm)](https://www.npmjs.com/package/ink-relief-dsh)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-Web%20%26%20Desktop-14171A.svg)](https://github.com/deepseek-ai/dsh)

<br />

<img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-hero-clean.jpg" alt="Ink Relief 沉浸无顶栏全貌" width="100%" />

</div>

---

## 24 帧手绘水墨远鹤动画预览

由 12 帧纯黑白灰手绘水墨原画经头喙配准 + OpenCV DIS 双向光流二倍插帧合成 **24 帧透明 WebP 精灵条**，四只远鹤高低错落、丝滑振翅掠过晴空：

<div align="center">
  <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/ink-cranes-24fps.gif" alt="24 帧手绘水墨飞鹤动画" width="86%" />
</div>

---

## 视觉与交互实拍

| 单一无缝真·高斯毛玻璃侧边栏（零双日错位 · 零果冻效应 · 自动避字） | `/` 斜杠菜单真·高斯毛玻璃（单层绵密柔化 · 文字锐利清晰） |
| :---: | :---: |
| <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-frosted-rightbar.jpg" alt="毛玻璃右侧边栏" width="100%" /> | <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-slash-glass-menu.jpg" alt="毛玻璃斜杠菜单" width="100%" /> |

| 右下角朱砂「墨」方印 · 实时可视化调参面板 | 自动跟随系统暗色 · 「夜岚玄墨」深色水墨模式 |
| :---: | :---: |
| <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-seal-panel.jpg" alt="朱砂墨印实时调参面板" width="100%" /> | <img src="https://github.com/SpongeBaby-124/ink-relief-dsh/releases/download/media/dsh-dark-night-ink.jpg" alt="夜岚玄墨暗色模式" width="100%" /> |

---

## 核心特性

- **单一无缝全屏 3D 焦墨山水画卷**：冷白宣纸（`#FBFCF7`）迎撞 3D 斧劈焦墨山崖、左侧绝壁静态斗笠行者、右侧苍劲古松、右上角手绘朱砂旭日与右下朱砂小印。画卷唯一绑定在应用底层框架，展开/收起左右侧边栏 **0ms 零果冻效应、绝无双日错位**。
- **纯正高斯毛玻璃（`backdrop-filter: blur()`）**：左右侧边栏、`/` 命令面板、模型选择器、右键菜单与设置弹窗统一采用单层均匀高斯毛玻璃，无缝穿透虚化同一幅水墨画卷。
- **24 帧手绘水墨飞鹤逐帧动画**：纯 CSS `steps(24, end)` 流畅驱动，自动尊重系统 `prefers-reduced-motion` 无障碍设置。
- **宋式手绘幽兰远山寒梅花笺**：底部 `30%` 轻透宣玉输入框衬以手绘宋式水墨幽兰、远山与三点朱砂寒梅。
- **沉浸式自动隐藏顶栏 & 零遮字布局保护**：平时顶栏自动隐入画卷不横切山崖与红日，鼠标移至屏幕顶部约 `76px` 区域平滑浮现；默认隐藏窗口化右侧「环境」悬浮栏并在展开右侧边栏时自动右移正文避让左翼黑崖。
- **明暗双模式自适应 + 右下角朱砂「墨」印调参**：点击右下角朱砂「墨」字方印可实时开关飞鹤/花笺/顶栏隐藏，并拖动调节毛玻璃模糊度（`0–36px`）、毛玻璃不透明度与输入框透度。
- **零外部运行时依赖**：纯原生 ESM 代码，不修改 DSH 任何源码，卸载即彻底还原。

---

## 快速安装

### 方式一：通过 npm 一行直装（推荐）

```bash
dsh plugin --profile web add ink-relief-dsh
```

> 或在 DSH 桌面端 / Web 端界面中打开 **设置 → 插件 → 添加插件**，输入 `ink-relief-dsh` 直接安装。

### 方式二：从 GitHub 直接安装（纯 JS 零构建权限）

```bash
dsh plugin --profile web add github:SpongeBaby-124/ink-relief-dsh
```

> 或从 [Releases](https://github.com/SpongeBaby-124/ink-relief-dsh/releases/latest) 下载 `ink-relief-dsh-1.0.0.tgz` 后离线安装：`dsh plugin --profile web add ./ink-relief-dsh-1.0.0.tgz`。

### 方式三：添加到 DSH「发现」插件索引（Format-1）

在 DSH 中开启 **插件 → 实验性插件 → 自定义插件索引**，切换到 **发现 → 添加索引源**，粘贴以下地址即可卡片式浏览与一键安装：

```text
https://raw.githubusercontent.com/SpongeBaby-124/ink-relief-dsh/main/market/index.json
```

安装完成后重启 `dsh web`（或桌面端）并刷新页面即可生效。点击右下角朱砂 **「墨」** 字方印即可微调所有视觉参数。

### 卸载

```bash
dsh plugin --profile web remove ink-relief-dsh
```

---

## 姐妹版本（Google Antigravity）

如果你同时使用 **Google Antigravity (AGY)**，欢迎安装同系列原生 `/theme` 主题插件：

- 仓库地址：[`SpongeBaby-124/ink-relief-agy`](https://github.com/SpongeBaby-124/ink-relief-agy)
- 一行安装：`agy plugin install https://github.com/SpongeBaby-124/ink-relief-agy`

---

## 开源许可与美术说明

- 源代码采用 [MITNC-1.0](./LICENSE)（`MIT + NO CLAUDE License`，自定义 SPDX：`LicenseRef-MITNC-1.0`）。
- 3D 山水画卷、手绘飞鹤关键帧与宋式幽兰寒梅花笺为 AI 辅助绘制，并经人工构图精修、像素透明去背、头喙模板配准与 OpenCV DIS 双向光流插帧二次制作。
