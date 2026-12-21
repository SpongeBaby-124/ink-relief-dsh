/**
 * Ink Relief · 墨岚浮山 — DeepSeek Harness 浏览器端皮肤插件（v1.0.0 单一无缝画卷 × 真高斯毛玻璃）
 *
 * 架构定型：
 * 1. 全屏唯一无缝画卷（.pI_x6G_frame::before 承载唯一一张完整 ink-relief-chat.jpg + 24 帧飞鹤动画）：
 *    - 绝对只有一轮朱砂红日、一棵古松，彻底杜绝双日与左右错位；
 *    - 画卷纹丝不动、侧边栏作为真正的毛玻璃面板在其上方丝滑滑出/收起，0ms 彻底零果冻效应！
 * 2. 纯正明显的高斯毛玻璃（侧边栏 + 全部弹出菜单统一材质）：
 *    - 右侧边栏 / 左侧边栏均采用真 backdrop-filter 高斯毛玻璃直接虚化下方同一幅水墨画卷，边界无缝连续；
 *    - `/` 命令菜单、模型下拉框、设置弹窗统一采用单层绵密高斯毛玻璃（默认 16px 模糊 + 44% 磨砂透度）。
 * 3. 右栏展开正文零遮挡 + 窗口化「环境」栏治理：
 *    - 归零 --dsh-chat-end-inset 并默认隐藏右侧「环境」悬浮栏；
 *    - 当左栏收起且右栏展开时，通过纯 CSS 弹性左留白将聊天正文稳稳留在左崖与右栏之间的纯白宣纸画心，绝不挡字。
 * 4. 30% 宣玉宋式幽兰寒梅花笺输入框 + 明暗双模式自适应 + 右下角朱砂「墨」方印实时面板。
 */
window.__ModuleLoader__.load({
  id: 'ink-relief-dsh',
  factory: () => {
    const module = { exports: {} };
    const exports = module.exports;

    const VERSION = '1.0.0';
    const STORAGE_KEY = 'inkReliefThemeSettingsV7';
    const IDS = Object.freeze({
      style: '__ink-relief-style__',
      uiStyle: '__ink-relief-ui-style__',
      btn: '__ink-relief-seal-btn__',
      panel: '__ink-relief-panel__',
    });

    const DEFAULTS = Object.freeze({
      enabled: true,
      cranes: true,
      stationery: true,
      hideAside: true,   // 默认隐藏窗口化「环境」悬浮栏
      autoHideTop: true, // 默认沉浸式自动隐藏顶栏（鼠标悬停屏幕最顶部时优雅显现，彻底告别顶部切痕）
      blur: 16,          // 高斯毛玻璃模糊半径 (px)
      glassAlpha: 44,    // 弹出框与侧边栏毛玻璃磨砂不透明度 (%)
      inputAlpha: 30,    // 输入框宣玉不透明度 (%)
    });

    function clampNum(v, min, max, fallback) {
      const n = Number(v);
      if (!Number.isFinite(n)) return fallback;
      return Math.min(max, Math.max(min, Math.round(n)));
    }

    function loadSettings() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return { ...DEFAULTS };
        const parsed = JSON.parse(raw);
        return {
          enabled: parsed.enabled !== false,
          cranes: parsed.cranes !== false,
          stationery: parsed.stationery !== false,
          hideAside: parsed.hideAside !== false,
          autoHideTop: parsed.autoHideTop !== false,
          blur: clampNum(parsed.blur, 0, 36, DEFAULTS.blur),
          glassAlpha: clampNum(parsed.glassAlpha, 12, 88, DEFAULTS.glassAlpha),
          inputAlpha: clampNum(parsed.inputAlpha, 10, 92, DEFAULTS.inputAlpha),
        };
      } catch {
        return { ...DEFAULTS };
      }
    }

    function saveSettings(s) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      } catch {
        // 忽略受限存储异常
      }
    }

    /**
     * 生成单一无缝全屏水墨画卷、纯正高斯毛玻璃与动态正文避字样式。
     */
    function buildThemeCss(cfg) {
      const blurPx = `${cfg.blur}px`;
      const sideBlurPx = `${Math.min(40, Math.round(cfg.blur * 1.25))}px`;
      const glassA = (cfg.glassAlpha / 100).toFixed(2);
      const sideA = Math.min(0.86, cfg.glassAlpha / 100 + 0.04).toFixed(2);
      const leftSideA = Math.min(0.88, cfg.glassAlpha / 100 + 0.14).toFixed(2);
      const glassDarkA = Math.min(0.86, cfg.glassAlpha / 100 + 0.18).toFixed(2);
      const inputA = (cfg.inputAlpha / 100).toFixed(2);
      const inputDarkA = Math.min(0.86, cfg.inputAlpha / 100 + 0.14).toFixed(2);
      const bubbleA = Math.min(0.82, Math.max(0.42, cfg.inputAlpha / 100 + 0.22)).toFixed(2);
      const modalLightA = Math.min(0.84, cfg.glassAlpha / 100 + 0.24).toFixed(2);
      const modalDarkA = Math.min(0.90, cfg.glassAlpha / 100 + 0.30).toFixed(2);

      // 全屏唯一画卷（含唯一红日 + 唯一古松 + 斗笠行者）+ 24 帧飞鹤动画
      const bgLayers = cfg.cranes
        ? `url('/ink-relief/ink-cranes-layer.svg'), url('/ink-relief/ink-relief-chat.jpg')`
        : `url('/ink-relief/ink-relief-chat.jpg')`;
      const bgPos = cfg.cranes ? `center center, center center` : `center center`;
      const bgSize = cfg.cranes ? `cover, cover` : `cover`;
      const bgRepeat = cfg.cranes ? `no-repeat, no-repeat` : `no-repeat`;

      const stationeryBlock = cfg.stationery
        ? `
/* 底部输入框精准锚定宋式手绘幽兰远山寒梅花笺（不设 isolation，确保菜单毛玻璃 100% 穿透采样） */
body.ink-relief-active [data-composer-seat] {
  position: relative !important;
  isolation: auto !important;
  overflow: visible !important;
}
body.ink-relief-active [data-composer-seat]::before {
  content: "" !important;
  position: absolute !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 2px !important;
  height: 204px !important;
  background-image: url('/ink-relief/composer-stationery.webp') !important;
  background-repeat: no-repeat !important;
  background-position: center bottom !important;
  background-size: min(92%, 690px) auto !important;
  opacity: 0.82 !important;
  pointer-events: none !important;
  z-index: 0 !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-composer-seat]::before {
  filter: invert(0.92) hue-rotate(180deg) brightness(0.85) !important;
  opacity: 0.64 !important;
}
body.ink-relief-active [data-composer-card] {
  position: relative !important;
  z-index: 1 !important;
  isolation: auto !important;
}`
        : '';

      const asideBlock = cfg.hideAside
        ? `
body.ink-relief-active [data-chat-aside] [data-session-panel],
body.ink-relief-active [data-chat-aside] [data-session-panel-probe] {
  display: none !important;
}`
        : `
body.ink-relief-active [data-chat-aside] [data-session-panel] {
  background: rgba(248, 249, 245, ${glassA}) !important;
  backdrop-filter: blur(${blurPx}) saturate(145%) !important;
  -webkit-backdrop-filter: blur(${blurPx}) saturate(145%) !important;
  box-shadow: 0 12px 32px rgba(16, 18, 20, 0.10), 0 0 0 1px rgba(24, 28, 32, 0.12) !important;
}`;

      return `
/* ==========================================================================
   Ink Relief · 墨岚浮山 v${VERSION} — 单一无缝全屏画卷 × 纯正明显高斯毛玻璃
   ========================================================================== */

/* 1. 核心语义令牌与纯正高斯毛玻璃变量 */
body.ink-relief-active {
  background: #FBFCF7 !important;
  --ink-blur: ${blurPx};
  --ink-side-blur: ${sideBlurPx};
  --ink-glass-alpha: ${glassA};
  --ink-input-alpha: ${inputA};

  /* 弹出菜单纯正磨砂毛玻璃（均匀柔和、不洗白、不双层叠加） */
  --dsw-menu-surface-fill: rgba(248, 249, 245, ${glassA}) !important;
  --dsw-menu-backdrop-filter: blur(${blurPx}) saturate(150%) !important;
  --dsw-specific-menu: rgba(248, 249, 245, ${glassA}) !important;
  --dsw-alias-menu-group-header-fill: transparent !important;

  /* 浅色极白冷宣 × 徽墨 × 传统国画矿彩语义令牌 */
  --dsw-alias-bg-base: transparent !important;
  --dsw-alias-bg-layer-1: rgba(251, 252, 247, 0.50) !important;
  --dsw-alias-bg-layer-2: rgba(244, 245, 240, 0.66) !important;
  --dsw-alias-bg-layer-3: rgba(238, 240, 234, 0.76) !important;
  --dsw-alias-bg-module-platform: rgba(243, 244, 239, 0.58) !important;
  --dsw-alias-bg-overlay: rgba(248, 249, 245, ${glassA}) !important;

  --dsw-alias-label-primary: #101214 !important;
  --dsw-alias-label-secondary: #343A42 !important;
  --dsw-alias-label-tertiary: #525A64 !important;
  --dsw-alias-label-caption: #606872 !important;
  --dsw-alias-link: #1D4E6B !important;

  --dsw-alias-brand-primary: #14171A !important;
  --dsw-alias-brand-text: #14171A !important;
  --dsw-alias-button-primary-fill: #14171A !important;
  --dsw-alias-button-primary-hover: #262C33 !important;
  --dsw-alias-button-primary-dimmed: rgba(20, 23, 26, 0.26) !important;
  --dsw-alias-button-info-fill: rgba(20, 23, 26, 0.08) !important;
  --dsw-alias-button-info-hover: rgba(20, 23, 26, 0.14) !important;
  --dsw-alias-state-business-primary: #1F2933 !important;
  --dsw-alias-state-business-tertiary: rgba(20, 23, 26, 0.07) !important;
  --dsw-alias-state-success-primary: #1F6347 !important;
  --dsw-alias-state-warn-primary: #925312 !important;
  --dsw-alias-state-error-primary: #B22E28 !important;

  --dsw-alias-border-l1: rgba(24, 28, 32, 0.10) !important;
  --dsw-alias-border-l2: rgba(24, 28, 32, 0.18) !important;
  --dsw-alias-border-l3: rgba(24, 28, 32, 0.13) !important;
  --dsw-alias-border-l4: rgba(24, 28, 32, 0.24) !important;

  --dsw-specific-sidebar-fill: rgba(246, 247, 243, ${leftSideA}) !important;
  --dsw-specific-sidebar-glass-fill: rgba(246, 247, 243, ${leftSideA}) !important;
  --dsw-specific-sidebar-wash-top: rgba(246, 247, 243, 0.72) !important;
  --dsw-specific-sidebar-wash-bottom: rgba(246, 247, 243, 0.72) !important;

  --dsw-specific-input-major: rgba(243, 244, 239, ${inputA}) !important;
  --dsw-specific-bubble: rgba(248, 249, 245, ${bubbleA}) !important;
  --dsw-specific-bubble-highlight: rgba(250, 251, 247, 0.84) !important;

  --dsw-specific-selector: rgba(248, 249, 245, ${glassA}) !important;
  --dsw-alias-hovercard-bg: rgba(248, 249, 245, ${glassA}) !important;
  --dsw-alias-toast-bg: rgba(248, 249, 245, 0.78) !important;

  --dsw-alias-markdown-code-block: rgba(243, 244, 240, 0.68) !important;
  --dsw-alias-markdown-code-block-banner: rgba(236, 238, 232, 0.80) !important;
  --dsw-alias-markdown-inline-code: rgba(24, 28, 32, 0.06) !important;
  --dsw-alias-card-fill: rgba(255, 255, 255, 0.56) !important;
  --dsw-alias-card-fill-hover: rgba(255, 255, 255, 0.78) !important;
  --dsw-alias-settings-card-fill: rgba(250, 251, 247, 0.68) !important;
}

/* 深色「夜岚玄墨」令牌同步（完整月白前景与银丝细边，确保暗夜高对比锐利可读） */
body.ink-relief-active[data-ds-dark-theme] {
  background: #0F1115 !important;
  color: #EEF0EA !important;
  --ink-glass-alpha: ${glassDarkA};
  --ink-input-alpha: ${inputDarkA};
  --dsw-menu-surface-fill: rgba(22, 25, 31, ${glassDarkA}) !important;
  --dsw-menu-backdrop-filter: blur(${blurPx}) saturate(150%) !important;
  --dsw-specific-menu: rgba(22, 25, 31, ${glassDarkA}) !important;
  --dsw-alias-menu-group-header-fill: transparent !important;
  --dsw-alias-bg-base: transparent !important;
  --dsw-alias-bg-layer-1: rgba(20, 23, 28, 0.56) !important;
  --dsw-alias-bg-layer-2: rgba(26, 30, 36, 0.70) !important;
  --dsw-alias-bg-layer-3: rgba(34, 39, 47, 0.78) !important;
  --dsw-alias-bg-module-platform: rgba(22, 26, 32, 0.62) !important;
  --dsw-alias-bg-overlay: rgba(22, 25, 31, ${glassDarkA}) !important;

  --dsw-alias-label-primary: #F0F2EC !important;
  --dsw-alias-label-secondary: #C6CBD3 !important;
  --dsw-alias-label-tertiary: #9AA2AE !important;
  --dsw-alias-label-caption: #828B97 !important;
  --dsw-alias-link: #7DB6DB !important;

  --dsw-alias-brand-primary: #EEF0EA !important;
  --dsw-alias-brand-text: #EEF0EA !important;
  --dsw-alias-button-primary-fill: #E8EAE4 !important;
  --dsw-alias-button-primary-hover: #FFFFFF !important;
  --dsw-alias-button-primary-dimmed: rgba(232, 234, 228, 0.28) !important;
  --dsw-alias-button-info-fill: rgba(255, 255, 255, 0.10) !important;
  --dsw-alias-button-info-hover: rgba(255, 255, 255, 0.16) !important;
  --dsw-alias-state-business-primary: #E6E9E2 !important;
  --dsw-alias-state-business-tertiary: rgba(255, 255, 255, 0.08) !important;
  --dsw-alias-state-success-primary: #5DC49B !important;
  --dsw-alias-state-warn-primary: #E6AD5C !important;
  --dsw-alias-state-error-primary: #EF7A72 !important;

  --dsw-alias-border-l1: rgba(255, 255, 255, 0.10) !important;
  --dsw-alias-border-l2: rgba(255, 255, 255, 0.16) !important;
  --dsw-alias-border-l3: rgba(255, 255, 255, 0.13) !important;
  --dsw-alias-border-l4: rgba(255, 255, 255, 0.24) !important;

  --dsw-specific-sidebar-fill: rgba(18, 21, 26, 0.66) !important;
  --dsw-specific-sidebar-glass-fill: rgba(18, 21, 26, 0.66) !important;
  --dsw-specific-sidebar-wash-top: rgba(18, 21, 26, 0.76) !important;
  --dsw-specific-sidebar-wash-bottom: rgba(18, 21, 26, 0.76) !important;

  --dsw-specific-input-major: rgba(22, 26, 32, ${inputDarkA}) !important;
  --dsw-specific-bubble: rgba(28, 32, 40, 0.68) !important;
  --dsw-specific-bubble-highlight: rgba(38, 44, 54, 0.84) !important;

  --dsw-specific-selector: rgba(22, 25, 31, ${glassDarkA}) !important;
  --dsw-alias-hovercard-bg: rgba(22, 25, 31, ${glassDarkA}) !important;
  --dsw-alias-toast-bg: rgba(22, 25, 31, 0.84) !important;

  --dsw-alias-card-fill: rgba(30, 35, 44, 0.56) !important;
  --dsw-alias-card-fill-hover: rgba(42, 48, 60, 0.74) !important;
  --dsw-alias-settings-card-fill: rgba(24, 28, 35, 0.74) !important;
  --dsw-alias-markdown-code-block: rgba(20, 23, 28, 0.72) !important;
  --dsw-alias-markdown-code-block-banner: rgba(28, 32, 39, 0.84) !important;
  --dsw-alias-markdown-inline-code: rgba(255, 255, 255, 0.08) !important;
}

/* ==========================================================================
   2. 全屏唯一无缝水墨画卷（挂载于 .pI_x6G_frame::before，0ms 彻底零果冻、绝无双日错位！）
   ========================================================================== */
body.ink-relief-active .pI_x6G_frame {
  position: relative !important;
  background: #FBFCF7 !important;
  isolation: auto !important;
}
body.ink-relief-active[data-ds-dark-theme] .pI_x6G_frame {
  background: #0F1115 !important;
}

/* 全应用唯一的一张完整水墨画卷（红日、古松、斗笠行者 100% 空间连续无缝） */
body.ink-relief-active .pI_x6G_frame::before {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  z-index: 0 !important;
  pointer-events: none !important;
  background-color: #FBFCF7 !important;
  background-image: ${bgLayers} !important;
  background-position: ${bgPos} !important;
  background-size: ${bgSize} !important;
  background-repeat: ${bgRepeat} !important;
  opacity: 0.98 !important;
}
body.ink-relief-active[data-ds-dark-theme] .pI_x6G_frame::before {
  filter: invert(0.92) hue-rotate(180deg) brightness(0.72) contrast(1.08) !important;
  opacity: 0.92 !important;
}

/* 三列均位于画卷之上，中间列完全透明，左右侧边栏以真正的高斯毛玻璃无缝覆盖同一张画卷！ */
body.ink-relief-active .pI_x6G_sidebarCol,
body.ink-relief-active .pI_x6G_centerCol,
body.ink-relief-active [data-rightbar-col] {
  position: relative !important;
  z-index: 1 !important;
}

body.ink-relief-active .pI_x6G_centerCol,
body.ink-relief-active .pI_x6G_mainPanel,
body.ink-relief-active :is(
  .wSkVaW_root,
  [data-phase="hero"],
  [data-phase="active"],
  [data-phase="settling"],
  [data-conversation-scroll],
  [data-chat-flow],
  [data-chat-history]
) {
  background: transparent !important;
  isolation: auto !important;
}

/* 对话顶栏：彻底移除横切山崖与红日的别扭模糊横条！
   默认采用沉浸式自动隐藏（平时完全隐身，画卷 100% 完整贯通到顶边；鼠标滑至最顶部即优雅显现全部按钮） */
body.ink-relief-active .wSkVaW_header {
  ${cfg.autoHideTop ? `
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  z-index: 25 !important;
  opacity: 0 !important;
  background: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border-bottom-color: transparent !important;
  transition: opacity 0.2s ease, background 0.2s ease !important;
` : `
  background: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border-bottom-color: transparent !important;
  text-shadow: 0 0 8px rgba(251, 252, 247, 0.95), 0 0 14px rgba(251, 252, 247, 0.9) !important;
`}
}
${cfg.autoHideTop ? `
body.ink-relief-active .wSkVaW_header:hover,
body.ink-relief-active .wSkVaW_header:focus-within {
  opacity: 1 !important;
  background: rgba(251, 252, 247, 0.72) !important;
  backdrop-filter: blur(14px) saturate(140%) !important;
  -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
  border-bottom-color: rgba(24, 28, 32, 0.08) !important;
}
body.ink-relief-active[data-ds-dark-theme] .wSkVaW_header:hover,
body.ink-relief-active[data-ds-dark-theme] .wSkVaW_header:focus-within {
  background: rgba(18, 21, 26, 0.76) !important;
  border-bottom-color: rgba(255, 255, 255, 0.09) !important;
}
body.ink-relief-active .EvIC1a_scroll {
  padding-top: 28px !important;
}` : `
body.ink-relief-active[data-ds-dark-theme] .wSkVaW_header {
  text-shadow: 0 0 8px rgba(15, 17, 21, 0.95), 0 0 14px rgba(15, 17, 21, 0.9) !important;
}`}

/* ==========================================================================
   3. 左右侧边栏：纯正、明显、无缝衔接的真实高斯毛玻璃！
   ========================================================================== */
body.ink-relief-active .pI_x6G_sidebarCol {
  background: rgba(247, 248, 244, ${leftSideA}) !important;
  backdrop-filter: blur(var(--ink-side-blur)) saturate(145%) !important;
  -webkit-backdrop-filter: blur(var(--ink-side-blur)) saturate(145%) !important;
  border-right: 1px solid rgba(24, 28, 32, 0.09) !important;
}
body.ink-relief-active [data-rightbar-col] {
  background: rgba(247, 248, 244, ${sideA}) !important;
  backdrop-filter: blur(var(--ink-side-blur)) saturate(145%) !important;
  -webkit-backdrop-filter: blur(var(--ink-side-blur)) saturate(145%) !important;
  border-left: 1px solid rgba(24, 28, 32, 0.10) !important;
  box-shadow: -8px 0 28px rgba(16, 18, 20, 0.06) !important;
}
body.ink-relief-active [data-rightbar-col] > * {
  background-color: transparent !important;
}
body.ink-relief-active[data-ds-dark-theme] .pI_x6G_sidebarCol {
  background: rgba(18, 21, 26, ${glassDarkA}) !important;
  border-right-color: rgba(255, 255, 255, 0.09) !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-rightbar-col] {
  background: rgba(18, 21, 26, ${glassDarkA}) !important;
  border-left-color: rgba(255, 255, 255, 0.09) !important;
}

/* 右侧边栏内卡片：温润宣白半透卡片，在明显毛玻璃底景上精致清晰 */
body.ink-relief-active [data-rightbar-col] button:not([aria-label]) {
  background: rgba(255, 255, 255, 0.60) !important;
  box-shadow:
    0 4px 16px rgba(16, 18, 20, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.85),
    0 0 0 1px rgba(24, 28, 32, 0.09) !important;
  transition: background 0.16s ease, box-shadow 0.16s ease !important;
}
body.ink-relief-active [data-rightbar-col] button:not([aria-label]):hover {
  background: rgba(255, 255, 255, 0.80) !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-rightbar-col] button:not([aria-label]) {
  background: rgba(34, 39, 48, 0.62) !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.30), 0 0 0 1px rgba(255, 255, 255, 0.10) !important;
}

/* ==========================================================================
   4. 零挡字布局保护：
      - 彻底归零窗口化「环境」栏对正文的挤压；
      - 当左侧边栏收起且右侧边栏展开时，自动向右微让左崖宽度，使正文稳居左崖与右毛玻璃之间的纯白宣纸！
   ========================================================================== */
body.ink-relief-active [data-conversation-content],
body.ink-relief-active [data-conversation-content]:has([data-session-panel-reserve]),
body.ink-relief-active .EvIC1a_frame,
body.ink-relief-active .EvIC1a_root {
  --dsh-chat-end-reserve: 0px !important;
  --dsh-chat-end-inset: 0px !important;
  --dsh-chat-end-inset-resolved: 0px !important;
  padding-inline-end: 0px !important;
}
${asideBlock}

/* 常态下保底安全边距 */
body.ink-relief-active .EvIC1a_scroll {
  padding-left: max(calc(var(--dsh-composer-side-clearance, 0px) + 16px), 40px) !important;
  padding-right: max(calc(var(--dsh-composer-side-clearance, 0px) + 16px), 40px) !important;
}

/* 左栏收起 + 右栏展开时：左翼黑崖暴露约 185px，而右栏边上是整片纯白宣纸（原古松已被右毛玻璃柔和盖住），
   因此自动把正文、输入框与花笺同步右移入纯白画心中央，垂直对齐且 100% 不碰左边黑崖、零果冻！ */
body.ink-relief-active .pI_x6G_frame[data-sidebar-collapsed]:not([data-rightbar-collapsed]) .EvIC1a_scroll {
  padding-left: clamp(44px, 16vw, 224px) !important;
  padding-right: 28px !important;
}
body.ink-relief-active .pI_x6G_frame[data-sidebar-collapsed]:not([data-rightbar-collapsed]) [data-composer-seat] {
  padding-left: clamp(44px, 16vw, 224px) !important;
  padding-right: 28px !important;
}
body.ink-relief-active .pI_x6G_frame[data-sidebar-collapsed]:not([data-rightbar-collapsed]) [data-composer-seat]::before {
  left: clamp(44px, 16vw, 224px) !important;
  right: 28px !important;
}

/* ==========================================================================
   5. 底部 30% 宣玉输入框 + 全弹窗纯正明显高斯毛玻璃
   ========================================================================== */
body.ink-relief-active [data-composer-card] {
  background: var(--dsw-specific-input-major) !important;
  box-shadow:
    0 12px 30px -10px rgba(20, 23, 26, 0.14),
    0 2px 8px rgba(20, 23, 26, 0.05),
    0 0 0 1px rgba(24, 28, 32, 0.16) !important;
  transition: box-shadow 0.2s ease, background 0.2s ease !important;
}
body.ink-relief-active [data-composer-card]:focus-within {
  box-shadow:
    0 14px 36px -10px rgba(20, 23, 26, 0.18),
    0 2px 10px rgba(20, 23, 26, 0.07),
    0 0 0 1px rgba(20, 23, 26, 0.28) !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-composer-card] {
  box-shadow:
    0 14px 34px -8px rgba(0, 0, 0, 0.45),
    0 0 0 1px rgba(255, 255, 255, 0.14) !important;
}

/* MenuSurface 家族（含 / 命令菜单、模型选择器、右键菜单）：纯正单层绵密高斯毛玻璃 */
body.ink-relief-active [data-menu-material="translucent"] {
  background: transparent !important;
  box-shadow:
    0 16px 44px rgba(16, 18, 20, 0.15),
    0 2px 10px rgba(16, 18, 20, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.78),
    0 0 0 1px rgba(24, 28, 32, 0.14) !important;
}
body.ink-relief-active [data-menu-material="translucent"] > [aria-hidden="true"]:first-child {
  background: var(--dsw-menu-surface-fill) !important;
  backdrop-filter: var(--dsw-menu-backdrop-filter) !important;
  -webkit-backdrop-filter: var(--dsw-menu-backdrop-filter) !important;
}
body.ink-relief-active [data-menu-backing] {
  background: transparent !important;
}
body.ink-relief-active [data-trigger-menu]::after {
  background: linear-gradient(to bottom, transparent, rgba(248, 249, 245, 0.28)) !important;
}
body.ink-relief-active [data-trigger-menu] button[aria-selected="true"],
body.ink-relief-active [data-trigger-menu] button:hover {
  background: rgba(255, 255, 255, 0.52) !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-menu-material="translucent"] {
  box-shadow:
    0 18px 48px rgba(0, 0, 0, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    0 0 0 1px rgba(255, 255, 255, 0.13) !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-trigger-menu] button[aria-selected="true"],
body.ink-relief-active[data-ds-dark-theme] [data-trigger-menu] button:hover {
  background: rgba(255, 255, 255, 0.12) !important;
}

body.ink-relief-active :is(
  [data-menu-popup]:not([data-menu-material]),
  [data-model-menu]:not([data-menu-material]),
  [role="menu"]:not([data-menu-material]),
  [role="listbox"]:not([data-menu-material])
) {
  background: var(--dsw-menu-surface-fill) !important;
  backdrop-filter: var(--dsw-menu-backdrop-filter) !important;
  -webkit-backdrop-filter: var(--dsw-menu-backdrop-filter) !important;
  box-shadow:
    0 16px 44px rgba(16, 18, 20, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.78),
    0 0 0 1px rgba(24, 28, 32, 0.14) !important;
}

body.ink-relief-active :is(
  [data-shortcut-modal="settings"],
  [role="dialog"],
  [role="alertdialog"]
):not(#${IDS.panel}) {
  background: rgba(248, 249, 245, ${modalLightA}) !important;
  backdrop-filter: blur(var(--ink-side-blur)) saturate(150%) !important;
  -webkit-backdrop-filter: blur(var(--ink-side-blur)) saturate(150%) !important;
  box-shadow:
    0 22px 58px rgba(16, 18, 20, 0.16),
    inset 0 1px 0 rgba(255, 255, 255, 0.78),
    0 0 0 1px rgba(24, 28, 32, 0.14) !important;
}
body.ink-relief-active[data-ds-dark-theme] :is(
  [data-shortcut-modal="settings"],
  [role="dialog"],
  [role="alertdialog"]
):not(#${IDS.panel}) {
  background: rgba(20, 23, 29, ${modalDarkA}) !important;
  box-shadow:
    0 22px 60px rgba(0, 0, 0, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.12),
    0 0 0 1px rgba(255, 255, 255, 0.12) !important;
}

body.ink-relief-active pre,
body.ink-relief-active [data-step-process-body] {
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
${stationeryBlock}
`;
    }

    function buildUiCss() {
      return `
#${IDS.btn} {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 6200;
  width: 34px;
  height: 34px;
  border-radius: 7px;
  border: 1.5px solid rgba(178, 46, 40, 0.72);
  background: rgba(251, 252, 247, 0.86);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: #B22E28;
  font-family: "KaiTi", "STKaiti", "Songti SC", "SimSun", serif;
  font-size: 16px;
  font-weight: 700;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(178, 46, 40, 0.16), inset 0 0 0 1px rgba(178, 46, 40, 0.22);
  transition: transform 0.15s ease, background 0.18s ease, box-shadow 0.18s ease;
  user-select: none;
}
#${IDS.btn}:hover {
  transform: translateY(-1px) scale(1.04);
  background: #B22E28;
  color: #FBFCF7;
  box-shadow: 0 6px 18px rgba(178, 46, 40, 0.28);
}
#${IDS.btn}.open {
  background: #B22E28;
  color: #FBFCF7;
}
#${IDS.panel} {
  position: fixed;
  right: 16px;
  bottom: 58px;
  z-index: 6201;
  width: 286px;
  max-width: calc(100vw - 32px);
  padding: 16px 18px;
  border-radius: 14px;
  border: 1px solid rgba(24, 28, 32, 0.14);
  background: rgba(248, 249, 245, 0.62);
  backdrop-filter: blur(20px) saturate(150%);
  -webkit-backdrop-filter: blur(20px) saturate(150%);
  box-shadow: 0 18px 48px rgba(16, 18, 20, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.80);
  color: #101214;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 13px;
  display: none;
  box-sizing: border-box;
}
body[data-ds-dark-theme] #${IDS.panel} {
  background: rgba(22, 25, 31, 0.72);
  border-color: rgba(255, 255, 255, 0.14);
  color: #ECEEE9;
  box-shadow: 0 20px 54px rgba(0, 0, 0, 0.55);
}
#${IDS.panel}.open { display: block; }
#${IDS.panel} .ink-p-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(24, 28, 32, 0.10);
}
body[data-ds-dark-theme] #${IDS.panel} .ink-p-head {
  border-bottom-color: rgba(255, 255, 255, 0.10);
}
#${IDS.panel} .ink-p-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 14px;
  letter-spacing: 0.04em;
}
#${IDS.panel} .ink-p-badge {
  font-size: 11px;
  font-weight: 600;
  color: #B22E28;
  border: 1px solid rgba(178, 46, 40, 0.4);
  border-radius: 4px;
  padding: 1px 5px;
}
#${IDS.panel} .ink-p-close {
  background: none;
  border: 0;
  color: inherit;
  opacity: 0.55;
  font-size: 18px;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 6px;
  line-height: 1;
}
#${IDS.panel} .ink-p-close:hover { opacity: 1; background: rgba(24, 28, 32, 0.07); }
#${IDS.panel} .ink-row { margin-top: 11px; }
#${IDS.panel} .ink-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 9px;
}
#${IDS.panel} .ink-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  opacity: 0.82;
  margin-bottom: 5px;
}
#${IDS.panel} .ink-val {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: #B22E28;
}
#${IDS.panel} input[type="range"] {
  width: 100%;
  accent-color: #14171A;
  cursor: pointer;
  margin: 0;
}
body[data-ds-dark-theme] #${IDS.panel} input[type="range"] {
  accent-color: #D25B54;
}
#${IDS.panel} input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: #B22E28;
  cursor: pointer;
}
#${IDS.panel} .ink-foot {
  margin-top: 14px;
  padding-top: 10px;
  border-top: 1px solid rgba(24, 28, 32, 0.10);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  opacity: 0.72;
}
body[data-ds-dark-theme] #${IDS.panel} .ink-foot {
  border-top-color: rgba(255, 255, 255, 0.10);
}
#${IDS.panel} .ink-reset {
  background: rgba(24, 28, 32, 0.07);
  border: 1px solid rgba(24, 28, 32, 0.16);
  color: inherit;
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 11px;
  cursor: pointer;
}
#${IDS.panel} .ink-reset:hover {
  background: #14171A;
  color: #FBFCF7;
}
`;
    }

    function mountController() {
      let cfg = loadSettings();
      let panelOpen = false;

      const legacyStage = document.getElementById('__ink-relief-stage__');
      if (legacyStage) legacyStage.remove();

      let uiStyleEl = document.getElementById(IDS.uiStyle);
      if (!uiStyleEl) {
        uiStyleEl = document.createElement('style');
        uiStyleEl.id = IDS.uiStyle;
        uiStyleEl.textContent = buildUiCss();
        document.head.appendChild(uiStyleEl);
      }

      let themeStyleEl = document.getElementById(IDS.style);
      if (!themeStyleEl) {
        themeStyleEl = document.createElement('style');
        themeStyleEl.id = IDS.style;
        document.head.appendChild(themeStyleEl);
      }

      let btnEl = document.getElementById(IDS.btn);
      if (!btnEl) {
        btnEl = document.createElement('button');
        btnEl.id = IDS.btn;
        btnEl.type = 'button';
        btnEl.title = '墨岚浮山 · 水墨毛玻璃设置';
        btnEl.setAttribute('aria-label', '墨岚浮山主题设置');
        btnEl.textContent = '墨';
        document.body.appendChild(btnEl);
      }

      let panelEl = document.getElementById(IDS.panel);
      if (!panelEl) {
        panelEl = document.createElement('div');
        panelEl.id = IDS.panel;
        panelEl.setAttribute('role', 'dialog');
        panelEl.setAttribute('aria-label', '墨岚浮山设置');
        panelEl.innerHTML = `
          <div class="ink-p-head">
            <div class="ink-p-title"><span>墨岚浮山</span><span class="ink-p-badge">v${VERSION}</span></div>
            <button type="button" class="ink-p-close" data-ink-close aria-label="关闭">×</button>
          </div>
          <label class="ink-toggle-row"><span>启用水墨主题</span><input type="checkbox" data-ink-k="enabled" /></label>
          <label class="ink-toggle-row"><span>24 帧水墨飞鹤动画</span><input type="checkbox" data-ink-k="cranes" /></label>
          <label class="ink-toggle-row"><span>宋式幽兰寒梅花笺</span><input type="checkbox" data-ink-k="stationery" /></label>
          <label class="ink-toggle-row"><span>隐藏右侧「环境」悬浮栏</span><input type="checkbox" data-ink-k="hideAside" /></label>
          <label class="ink-toggle-row"><span>自动隐藏顶栏（悬停显现）</span><input type="checkbox" data-ink-k="autoHideTop" /></label>
          <div class="ink-row">
            <div class="ink-label"><span>毛玻璃模糊度</span><span class="ink-val" data-ink-v="blur"></span></div>
            <input type="range" min="0" max="36" step="1" data-ink-k="blur" />
          </div>
          <div class="ink-row">
            <div class="ink-label"><span>毛玻璃不透明度</span><span class="ink-val" data-ink-v="glassAlpha"></span></div>
            <input type="range" min="12" max="88" step="1" data-ink-k="glassAlpha" />
          </div>
          <div class="ink-row">
            <div class="ink-label"><span>输入框不透明度</span><span class="ink-val" data-ink-v="inputAlpha"></span></div>
            <input type="range" min="10" max="92" step="1" data-ink-k="inputAlpha" />
          </div>
          <div class="ink-foot">
            <span>Ink Relief · 无缝零果冻</span>
            <button type="button" class="ink-reset" data-ink-reset>恢复默认</button>
          </div>
        `;
        document.body.appendChild(panelEl);
      }

      function applyState() {
        if (cfg.enabled) {
          document.body.classList.add('ink-relief-active');
          themeStyleEl.textContent = buildThemeCss(cfg);
        } else {
          document.body.classList.remove('ink-relief-active');
          themeStyleEl.textContent = '';
        }

        for (const el of panelEl.querySelectorAll('[data-ink-k]')) {
          const k = el.getAttribute('data-ink-k');
          if (el.type === 'checkbox') el.checked = Boolean(cfg[k]);
          else el.value = String(cfg[k]);
        }
        const vBlur = panelEl.querySelector('[data-ink-v="blur"]');
        const vGlass = panelEl.querySelector('[data-ink-v="glassAlpha"]');
        const vInp = panelEl.querySelector('[data-ink-v="inputAlpha"]');
        if (vBlur) vBlur.textContent = `${cfg.blur}px`;
        if (vGlass) vGlass.textContent = `${cfg.glassAlpha}%`;
        if (vInp) vInp.textContent = `${cfg.inputAlpha}%`;
      }

      function setOpen(next) {
        panelOpen = next;
        panelEl.classList.toggle('open', panelOpen);
        btnEl.classList.toggle('open', panelOpen);
      }

      const onBtnClick = (e) => {
        e.stopPropagation();
        setOpen(!panelOpen);
      };
      const onPanelInput = (e) => {
        const t = e.target;
        if (!(t instanceof HTMLInputElement)) return;
        const k = t.getAttribute('data-ink-k');
        if (!k) return;
        cfg = {
          ...cfg,
          [k]: t.type === 'checkbox' ? t.checked : Number(t.value),
        };
        saveSettings(cfg);
        applyState();
      };
      const onPanelClick = (e) => {
        const t = e.target;
        if (!(t instanceof HTMLElement)) return;
        if (t.hasAttribute('data-ink-close')) {
          setOpen(false);
        } else if (t.hasAttribute('data-ink-reset')) {
          cfg = { ...DEFAULTS };
          saveSettings(cfg);
          applyState();
        }
      };
      const onDocClick = (e) => {
        if (!panelOpen) return;
        if (panelEl.contains(e.target) || btnEl.contains(e.target)) return;
        setOpen(false);
      };
      const onKeyDown = (e) => {
        if (panelOpen && e.key === 'Escape') setOpen(false);
      };

      btnEl.addEventListener('click', onBtnClick);
      panelEl.addEventListener('input', onPanelInput);
      panelEl.addEventListener('change', onPanelInput);
      panelEl.addEventListener('click', onPanelClick);
      document.addEventListener('click', onDocClick);
      document.addEventListener('keydown', onKeyDown);

      applyState();

      return () => {
        btnEl.removeEventListener('click', onBtnClick);
        panelEl.removeEventListener('input', onPanelInput);
        panelEl.removeEventListener('change', onPanelInput);
        panelEl.removeEventListener('click', onPanelClick);
        document.removeEventListener('click', onDocClick);
        document.removeEventListener('keydown', onKeyDown);
        document.body.classList.remove('ink-relief-active');
        themeStyleEl.remove();
        uiStyleEl.remove();
        btnEl.remove();
        panelEl.remove();
      };
    }

    exports.name = 'ink-relief-dsh-client';
    exports.inject = [];
    exports.apply = function apply(ctx) {
      const dispose = mountController();
      ctx.effect(() => dispose, 'ink-relief-dsh: single seamless scroll & frosted glass');
    };

    return module.exports;
  },
});
