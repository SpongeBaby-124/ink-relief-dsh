/**
 * Ink Relief · 墨岚琉璃（v1.1.0）— DeepSeek Harness 浏览器与桌面端水墨液态玻璃引擎
 *
 * 与 Google Antigravity Ink Relief Studio (v2.6 同宣) 共享同一套光学标定与美学体系，
 * 并针对 DeepSeek Harness Web / Windows Desktop / macOS Desktop / 社区桌面壳层彻底重构：
 * 1. 独立全屏 GPU 分卷舞台（#__ink-relief-stage__ + #__ink-relief-cranes__）：
 *    - 绝不抢占宿主 `.frame::before`，根治 Windows 桌面端 `html[data-windows-titlebar]` 下壁纸被压扁至 36px 细条及破坏顶栏拖拽的缺陷；
 *    - 物理左右分卷（左崖斗笠行者 / 右红日古松）零缝拼合：展开右侧边栏且左栏收起时，仅左崖 GPU 平滑左移避让正文，右侧红日古松 0px 纹丝不动、零果冻效应。
 * 2. 脱离 CSS Modules 哈希类名强依赖：
 *    - 通过稳定 `data-*` 语义属性 + 运行时结构锚定（data-ink-frame / data-ink-sidebar / data-ink-center / data-ink-conv-header）
 *      兼容 DSH 各版本与第三方桌面壳层（.dshDesktopFrame / .dshDesktopSidebarSurface）。
 * 3. 宣纸不动点零色差液态玻璃（同宣标定）：
 *    - 按原画宣纸 rgb(252, 253, 247) (x_p = 0.9882) 精确校准左栏 contrast(0.72) brightness(1.16) 与右栏 contrast(0.82) brightness(1.10)，
 *      双栏与主内容区宣纸 0 色差无缝衔接、柔化黑崖不挡字、零文字矩形亮块、零蓝绿偏色。
 * 4. 双层同骨架宋式幽兰寒梅花笺 + 双模糊控制栏解耦：
 *    - 滑块 1「侧边栏模糊」专控左/右侧边栏；
 *    - 滑块 2「输入框 / 弹窗模糊」统一控制输入框、气泡、/ 斜杠命令、模型选择、子菜单与浮层弹窗，0px 瞬时彻底清澈并同步归零光学底片；
 *    - 完整覆写 dsh-market THEMING.md 全部设计令牌与 --dshm-sticky-bg / --dshm-stuck-bg 透明底契约。
 */
(function initInkReliefDsh(globalObj) {
  const VERSION = '1.1.0';
  const DISPLAY_BADGE = 'v1.1 同宣';
  const STORAGE_KEY = 'inkReliefThemeSettingsV10';
  const LEGACY_STORAGE_KEY = 'inkReliefThemeSettingsV7';

  const IDS = Object.freeze({
    style: '__ink-relief-style__',
    uiStyle: '__ink-relief-ui-style__',
    stage: '__ink-relief-stage__',
    bgLeft: '__ink-relief-bg-left__',
    bgRight: '__ink-relief-bg-right__',
    cranes: '__ink-relief-cranes__',
    svgDefs: '__ink-relief-svg-defs__',
    btn: '__ink-relief-seal-btn__',
    panel: '__ink-relief-panel__',
  });

  const DEFAULTS = Object.freeze({
    enabled: true,
    glassMode: 'liquid', // 'liquid' 纯净水墨液态玻璃 | 'frosted' 纯正高斯毛玻璃
    cranes: true,
    stationery: true,
    hideAside: true,     // 默认隐藏窗口化右侧「环境」悬浮栏，防挤压正文撞左崖
    autoHideTop: true,   // 默认自动隐藏对话顶栏（悬停显现）
    blur: 13,            // 滑块 1：侧边栏模糊 (左栏 / 右栏)，0–36px
    composerBlur: 12,    // 滑块 2：输入框 / 弹窗共用模糊 (/ · 模型 · 菜单 · 输入框)，0–24px
    refractionScale: 0,  // 边缘透镜折射（0 = 100% 原生硬件 GPU，零色偏、零多弹窗丢模糊）
    saturationPct: 118,  // 宣纸纯净色域封顶（防荧光黄绿与冷蓝边）
    sidebarAlpha: 24,    // 侧边栏透度 (%)
    popupAlpha: 18,      // 弹窗透度 (%)
    composerAlpha: 16,   // 输入框透度 (%)
  });

  function clampInt(v, min, max, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, Math.round(n)));
  }

  function normalizeSettings(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    return {
      enabled: src.enabled !== false,
      glassMode: src.glassMode === 'frosted' ? 'frosted' : 'liquid',
      cranes: src.cranes !== false,
      stationery: src.stationery !== false,
      hideAside: src.hideAside !== false,
      autoHideTop: src.autoHideTop !== false,
      blur: clampInt(src.blur, 0, 36, DEFAULTS.blur),
      composerBlur: clampInt(src.composerBlur, 0, 24, DEFAULTS.composerBlur),
      refractionScale: clampInt(src.refractionScale, 0, 24, DEFAULTS.refractionScale),
      saturationPct: clampInt(src.saturationPct, 100, 220, DEFAULTS.saturationPct),
      sidebarAlpha: clampInt(src.sidebarAlpha, 10, 88, DEFAULTS.sidebarAlpha),
      popupAlpha: clampInt(src.popupAlpha, 8, 92, DEFAULTS.popupAlpha),
      composerAlpha: clampInt(src.composerAlpha, 4, 90, DEFAULTS.composerAlpha),
    };
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return normalizeSettings(JSON.parse(raw));
      // 从旧版 V7 迁移开关偏好，同时升级到全新「同宣」液态玻璃默认光学参数
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const old = JSON.parse(legacyRaw);
        return normalizeSettings({
          ...DEFAULTS,
          enabled: old.enabled !== false,
          cranes: old.cranes !== false,
          stationery: old.stationery !== false,
          hideAside: old.hideAside !== false,
          autoHideTop: old.autoHideTop !== false,
        });
      }
      return { ...DEFAULTS };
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

  function calcOpticalInkOpacity(composerBlurPx) {
    const n = Number(composerBlurPx) || 0;
    if (n <= 0) return 0;
    return Number(Math.min(0.98, Math.pow(Math.min(1, n / 10), 0.78) * 0.98).toFixed(2));
  }

  function calcSideBlurPx(cfg) {
    if (cfg.blur <= 0) return 0;
    return cfg.glassMode === 'liquid'
      ? Math.min(28, Math.max(1, Math.round(cfg.blur * 0.92)))
      : Math.min(32, Math.max(1, Math.round(cfg.blur * 1.12)));
  }

  function calcCompLensScale(cfg) {
    if (cfg.glassMode !== 'liquid' || cfg.composerBlur <= 0 || cfg.refractionScale <= 0) return 0;
    return Math.max(0, Math.round(cfg.refractionScale * Math.min(1, cfg.composerBlur / 10)));
  }

  /**
   * 依据当前配置计算全套实时光学 CSS 变量（唯一真相源写入 document.documentElement，
   * 绝不在 body 上重复声明覆盖，保证全部 6 根滑块拖动时 0 次重写 <style>、0ms 实时生效！）。
   */
  function computeOpticalVars(rawCfg) {
    const cfg = normalizeSettings(rawCfg);
    const sideBlurNum = calcSideBlurPx(cfg);
    const sideBaseA = Math.max(0.10, Math.min(0.86, cfg.sidebarAlpha / 100));
    const popBaseA = Math.max(0.06, Math.min(0.76, cfg.popupAlpha / 100));
    const compBaseA = Math.max(0.04, Math.min(0.86, cfg.composerAlpha / 100));
    return {
      '--ink-side-blur': `${sideBlurNum}px`,
      '--ink-composer-blur': `${cfg.composerBlur}px`,
      '--ink-dialog-blur': `${Math.min(36, Math.max(14, Math.round(Math.max(cfg.blur, cfg.composerBlur) * 1.6)))}px`,
      '--ink-stationery-optical-opacity': String(calcOpticalInkOpacity(cfg.composerBlur)),

      '--ink-side-a': sideBaseA.toFixed(2),
      '--ink-side-top-a': Math.min(0.42, sideBaseA + 0.10).toFixed(2),
      '--ink-side-mid-a': Math.max(0.08, sideBaseA - 0.10).toFixed(2),
      '--ink-side-bot-a': Math.min(0.36, sideBaseA + 0.06).toFixed(2),
      '--ink-side-dark-a': Math.min(0.78, sideBaseA + 0.28).toFixed(2),
      '--ink-side-dark-mid-a': Math.max(0.24, Math.min(0.78, sideBaseA + 0.28) - 0.22).toFixed(2),

      '--ink-pop-a': popBaseA.toFixed(2),
      '--ink-pop-top-a': Math.min(0.38, popBaseA + 0.14).toFixed(2),
      '--ink-pop-mid-a': Math.max(0.04, popBaseA - 0.10).toFixed(2),
      '--ink-pop-bot-a': Math.min(0.56, popBaseA + 0.14).toFixed(2),
      '--ink-pop-frost-a': Math.min(0.86, popBaseA + 0.18).toFixed(2),
      '--ink-pop-dark-a': Math.min(0.80, popBaseA + 0.36).toFixed(2),
      '--ink-pop-dark-mid-a': Math.max(0.46, Math.min(0.80, popBaseA + 0.36) - 0.14).toFixed(2),

      '--ink-dialog-light-a': Math.max(0.86, Math.min(0.95, popBaseA + 0.68)).toFixed(2),
      '--ink-dialog-light-bot-a': Math.max(0.82, Math.max(0.86, Math.min(0.95, popBaseA + 0.68)) - 0.04).toFixed(2),
      '--ink-dialog-dark-a': Math.max(0.88, Math.min(0.95, popBaseA + 0.70)).toFixed(2),
      '--ink-dialog-dark-bot-a': Math.max(0.84, Math.max(0.88, Math.min(0.95, popBaseA + 0.70)) - 0.04).toFixed(2),

      '--ink-comp-a': compBaseA.toFixed(2),
      '--ink-comp-top-a': Math.min(0.30, compBaseA + 0.12).toFixed(2),
      '--ink-comp-mid-a': Math.max(0.03, compBaseA - 0.05).toFixed(2),
      '--ink-comp-mid2-a': Math.max(0.04, Math.max(0.03, compBaseA - 0.05) - 0.02).toFixed(2),
      '--ink-comp-bot-a': Math.min(0.26, compBaseA + 0.08).toFixed(2),
      '--ink-comp-dark-a': Math.min(0.74, compBaseA + 0.30).toFixed(2),
      '--ink-comp-dark-mid-a': Math.max(0.20, Math.min(0.74, compBaseA + 0.30) - 0.26).toFixed(2),
      '--ink-bubble-a': Math.min(0.76, Math.max(0.28, compBaseA + 0.18)).toFixed(2),
    };
  }

  /**
   * 构造完整液态玻璃 / 高斯毛玻璃样式表（纯函数，动态数值全部引用 <html> 级 CSS 变量）。
   */
  function buildThemeCss(rawCfg) {
    const cfg = normalizeSettings(rawCfg);
    if (!cfg.enabled) return '';

    const isLiquid = cfg.glassMode === 'liquid';
    const vars = computeOpticalVars(cfg);
    const sat = `${cfg.saturationPct}%`;
    const crystalSat = `${Math.min(130, cfg.saturationPct + 8)}%`;
    const popupSat = `${Math.min(126, cfg.saturationPct + 4)}%`;
    const sideSat = `${Math.min(124, cfg.saturationPct + 4)}%`;

    const usePopupLens = isLiquid && cfg.refractionScale > 0 && cfg.composerBlur > 0;
    const popupLensPrefix = usePopupLens ? 'url(#ink-relief-liquid-lens) ' : '';
    const compLensPrefix = usePopupLens ? 'url(#ink-relief-composer-lens) ' : '';

    // 宣纸不动点零色差滤镜（原画宣纸 rgb(252, 253, 247)，x_p = 0.9882）：
    // 左栏 c=0.72 → b=1.16（强柔化极黑悬崖不挡字，宣纸区误差 < 0.8）；
    // 右栏 c=0.82 → b=1.10（柔化底部黑松，宣纸区误差 < 0.9）；
    const sideBlurVar = `var(--ink-side-blur, ${vars['--ink-side-blur']})`;
    const compBlurVar = `var(--ink-composer-blur, ${vars['--ink-composer-blur']})`;
    const dialogBlurVar = `var(--ink-dialog-blur, ${vars['--ink-dialog-blur']})`;

    const leftSideBackdrop = cfg.blur <= 0
      ? 'none'
      : isLiquid
        ? `blur(${sideBlurVar}) contrast(0.72) brightness(1.16) saturate(${sideSat})`
        : `blur(${sideBlurVar}) contrast(0.78) brightness(1.12) saturate(${Math.min(122, cfg.saturationPct)}%)`;
    const rightSideBackdrop = cfg.blur <= 0
      ? 'none'
      : isLiquid
        ? `blur(${sideBlurVar}) contrast(0.82) brightness(1.10) saturate(${sideSat})`
        : `blur(${sideBlurVar}) contrast(0.84) brightness(1.08) saturate(${Math.min(122, cfg.saturationPct)}%)`;
    const darkSideBackdrop = cfg.blur <= 0
      ? 'none'
      : isLiquid
        ? `blur(${sideBlurVar}) saturate(${crystalSat}) contrast(1.06) brightness(1.02)`
        : `blur(${sideBlurVar}) saturate(${Math.min(125, cfg.saturationPct)}%)`;
    const popupBackdrop = cfg.composerBlur <= 0
      ? 'none'
      : isLiquid
        ? `${popupLensPrefix}blur(${compBlurVar}) saturate(${popupSat}) contrast(1.05) brightness(1.01)`
        : `blur(${compBlurVar}) saturate(${Math.min(122, cfg.saturationPct)}%)`;
    const compBackdrop = cfg.composerBlur <= 0
      ? 'none'
      : isLiquid
        ? `${compLensPrefix}blur(${compBlurVar}) saturate(${crystalSat}) contrast(1.06) brightness(1.01)`
        : `blur(${compBlurVar}) saturate(${Math.min(122, cfg.saturationPct)}%)`;
    const dialogBackdrop = `blur(${dialogBlurVar}) saturate(${Math.min(120, cfg.saturationPct)}%) brightness(1.01)`;

    // 左右侧边栏严格同源宣纸基底 rgb(252, 253, 247)：全部引用 --ink-*-a 实时变量，滑块 0ms 跟手！
    const lightSideBg = isLiquid
      ? `linear-gradient(166deg, rgba(252, 253, 247, var(--ink-side-top-a)) 0%, rgba(252, 253, 247, var(--ink-side-mid-a)) 42%, rgba(252, 253, 247, var(--ink-side-mid-a)) 72%, rgba(252, 253, 247, var(--ink-side-bot-a)) 100%)`
      : `rgba(252, 253, 247, var(--ink-side-a))`;
    const darkSideBg = isLiquid
      ? `linear-gradient(166deg, rgba(46, 52, 62, var(--ink-side-dark-a)) 0%, rgba(16, 19, 24, var(--ink-side-dark-mid-a)) 46%, rgba(26, 30, 38, var(--ink-side-dark-a)) 100%)`
      : `rgba(18, 21, 27, var(--ink-side-dark-a))`;

    const lightPopBg = isLiquid
      ? `linear-gradient(148deg, rgba(254, 254, 252, var(--ink-pop-top-a)) 0%, rgba(248, 248, 245, var(--ink-pop-mid-a)) 40%, rgba(246, 246, 243, var(--ink-pop-a)) 72%, rgba(253, 253, 250, var(--ink-pop-bot-a)) 100%)`
      : `rgba(249, 250, 246, var(--ink-pop-frost-a))`;
    const darkPopBg = isLiquid
      ? `linear-gradient(142deg, rgba(42, 46, 54, var(--ink-pop-dark-a)) 0%, rgba(20, 23, 28, var(--ink-pop-dark-mid-a)) 44%, rgba(30, 34, 40, var(--ink-pop-dark-a)) 100%)`
      : `rgba(21, 25, 32, var(--ink-pop-dark-a))`;

    const lightCompBg = isLiquid
      ? `linear-gradient(170deg, rgba(254, 254, 252, var(--ink-comp-top-a)) 0%, rgba(248, 248, 245, var(--ink-comp-mid-a)) 34%, rgba(246, 246, 242, var(--ink-comp-mid2-a)) 68%, rgba(253, 253, 250, var(--ink-comp-bot-a)) 100%)`
      : `rgba(247, 248, 244, var(--ink-comp-a))`;
    const darkCompBg = isLiquid
      ? `linear-gradient(170deg, rgba(48, 54, 66, var(--ink-comp-dark-a)) 0%, rgba(16, 19, 24, var(--ink-comp-dark-mid-a)) 46%, rgba(28, 33, 42, var(--ink-comp-dark-a)) 100%)`
      : `rgba(20, 24, 31, var(--ink-comp-dark-a))`;

    const lightDialogBg = `linear-gradient(155deg, rgba(253, 254, 251, var(--ink-dialog-light-a)) 0%, rgba(248, 249, 245, var(--ink-dialog-light-bot-a)) 100%)`;
    const darkDialogBg = `linear-gradient(155deg, rgba(22, 26, 34, var(--ink-dialog-dark-a)) 0%, rgba(15, 18, 24, var(--ink-dialog-dark-bot-a)) 100%)`;

    const rootVarsDecl = Object.entries(vars)
      .map(([k, v]) => `  ${k}: ${v};`)
      .join('\n');
    const opticalInkOpacity = vars['--ink-stationery-optical-opacity'];

    // 纯净中性水墨琉璃立体阴影与 45° 菲涅尔光学环（绝无蓝绿杂色）
    const lightPopShadow = isLiquid
      ? [
          '0 0 0 0.75px rgba(24, 28, 32, 0.12)',
          '0 2px 5px rgba(16, 18, 22, 0.06)',
          '0 14px 34px -6px rgba(16, 18, 22, 0.14)',
          '0 26px 58px -14px rgba(16, 18, 22, 0.16)',
          'inset 0 1.5px 0 rgba(255, 255, 255, 0.96)',
          'inset 0 2px 8px rgba(255, 255, 255, 0.54)',
          'inset 0 -2px 6px rgba(32, 36, 42, 0.11)',
          'inset 0 -1px 0 rgba(255, 255, 255, 0.86)',
        ].join(', ')
      : `0 0 0 0.75px rgba(18, 22, 26, 0.10), 0 14px 36px rgba(16, 18, 20, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.78)`;
    const darkPopShadow = isLiquid
      ? [
          '0 0 0 0.75px rgba(255, 255, 255, 0.18)',
          '0 2px 6px rgba(0, 0, 0, 0.34)',
          '0 16px 40px -6px rgba(0, 0, 0, 0.52)',
          '0 30px 68px -14px rgba(0, 0, 0, 0.58)',
          'inset 0 1.5px 0 rgba(255, 255, 255, 0.32)',
          'inset 0 10px 24px -12px rgba(255, 255, 255, 0.14)',
          'inset 0 -2px 6px rgba(255, 255, 255, 0.08)',
        ].join(', ')
      : `0 0 0 0.75px rgba(255, 255, 255, 0.13), 0 18px 46px rgba(0, 0, 0, 0.52)`;

    const lightCompShadow = isLiquid
      ? [
          '0 0 0 1px rgba(24, 28, 32, 0.14)',
          '0 2px 6px rgba(16, 18, 22, 0.08)',
          '0 14px 34px -6px rgba(16, 18, 22, 0.15)',
          '0 24px 52px -14px rgba(16, 18, 22, 0.13)',
          'inset 0 2px 1px rgba(255, 255, 255, 0.96)',
          'inset 0 5px 12px -4px rgba(255, 255, 255, 0.55)',
          'inset 0 -3px 8px -2px rgba(32, 36, 42, 0.15)',
          'inset 0 -1.5px 0 rgba(255, 255, 255, 0.92)',
        ].join(', ')
      : `0 0 0 0.75px rgba(18, 22, 26, 0.12), 0 8px 24px rgba(16, 18, 20, 0.08)`;
    const darkCompShadow = isLiquid
      ? [
          '0 0 0 0.75px rgba(255, 255, 255, 0.18)',
          '0 2px 5px rgba(0, 0, 0, 0.28)',
          '0 14px 36px -6px rgba(0, 0, 0, 0.46)',
          'inset 0 1.5px 0 rgba(255, 255, 255, 0.32)',
          'inset 0 12px 24px -12px rgba(255, 255, 255, 0.14)',
          'inset 0 -2px 6px rgba(255, 255, 255, 0.08)',
        ].join(', ')
      : `0 0 0 0.75px rgba(255, 255, 255, 0.13), 0 10px 28px rgba(0, 0, 0, 0.42)`;

    const lightRimGradient = `linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(190, 194, 196, 0.42) 24%, rgba(52, 56, 60, 0.22) 50%, rgba(186, 190, 192, 0.38) 76%, rgba(255, 255, 255, 0.96) 100%)`;
    const darkRimGradient = `linear-gradient(135deg, rgba(255, 255, 255, 0.56) 0%, rgba(210, 214, 220, 0.24) 26%, rgba(255, 255, 255, 0.08) 50%, rgba(210, 214, 220, 0.22) 76%, rgba(255, 255, 255, 0.44) 100%)`;
    const lightSideEdgeV = `linear-gradient(180deg, rgba(252, 253, 247, 0.96) 0%, rgba(190, 192, 188, 0.36) 24%, rgba(62, 64, 62, 0.18) 50%, rgba(186, 188, 184, 0.32) 76%, rgba(252, 253, 247, 0.92) 100%)`;
    const darkSideEdgeV = `linear-gradient(180deg, rgba(255, 255, 255, 0.56) 0%, rgba(210, 214, 220, 0.24) 24%, rgba(255, 255, 255, 0.08) 50%, rgba(210, 214, 220, 0.22) 76%, rgba(255, 255, 255, 0.42) 100%)`;

    const lightLeftSideShadow = isLiquid
      ? 'inset -2px 0 1px rgba(252, 253, 247, 0.92), inset -5px 0 12px -4px rgba(80, 84, 82, 0.10), 6px 0 22px -8px rgba(16, 18, 22, 0.11)'
      : 'inset -1px 0 0 rgba(252, 253, 247, 0.72), 4px 0 20px -8px rgba(16, 20, 26, 0.06)';
    const lightRightSideShadow = isLiquid
      ? 'inset 2px 0 1px rgba(252, 253, 247, 0.92), inset 5px 0 12px -4px rgba(80, 84, 82, 0.10), -6px 0 22px -8px rgba(16, 18, 22, 0.11)'
      : 'inset 1px 0 0 rgba(252, 253, 247, 0.78), -4px 0 20px -8px rgba(18, 20, 24, 0.06)';
    const darkSideShadow = isLiquid
      ? 'inset 1.5px 0 0 rgba(255, 255, 255, 0.28), inset 5px 0 14px -4px rgba(255, 255, 255, 0.10), inset 0 1.5px 0 rgba(255, 255, 255, 0.22), 0 0 32px rgba(0, 0, 0, 0.45)'
      : 'inset 1px 0 0 rgba(255, 255, 255, 0.08)';

    // 侧边栏通用选择器（稳定语义属性为主，彻底不靠单一构建哈希！）
    const leftSidebarSel =
      'body.ink-relief-active :is([data-ink-sidebar="left"], [data-ink-frame="1"] > :has([data-sidebar-scrollport]), [data-ink-frame="1"] > :has([data-sidebar-toggle]), .pI_x6G_sidebarCol, .dshDesktopSidebarSurface)';
    const rightSidebarSel =
      'body.ink-relief-active :is([data-rightbar-col], [data-ink-sidebar="right"])';
    const convHeaderSel =
      'body.ink-relief-active :is([data-ink-conv-header="1"], [data-conversation-content] :has(> [data-conversation-header-leading]), [data-phase] > :has(> [data-conversation-header-leading]), .wSkVaW_header)';

    const stationeryBlock = cfg.stationery
      ? `
/* ==========================================================================
   6B. 电影级双层同骨架光学分离宋式花笺（100% 同步 AGY v2.6 同宣）：
   - ::before (底层 A · 视觉原画层)：肉眼所见——左侧清淡清晰宋式幽兰 + 右侧清晰远山 + 右下红梅探露；
   - ::after  (底层 B · 烟墨灰 + 红梅光学底片)：严格锁死在输入框圆角内部参与 backdrop-filter 运算，
     当输入框模糊调至 0px 时归 0 彻底清澈锐利，正常模糊时折射出温润烟墨与朱砂红梅微晕！
   ========================================================================== */
body.ink-relief-active [data-composer-seat] {
  position: relative !important;
  isolation: auto !important;
  overflow: visible !important;
  background: transparent !important;
}
body.ink-relief-active [data-composer-seat] > * {
  position: relative !important;
  z-index: 2 !important;
}
body.ink-relief-active [data-composer-seat]::before {
  content: "" !important;
  position: absolute !important;
  left: var(--ink-card-l, 0px) !important;
  right: var(--ink-card-r, 0px) !important;
  bottom: var(--ink-card-b, 0px) !important;
  height: var(--ink-stationery-h, 214px) !important;
  background-image: url('/ink-relief/composer-stationery.webp') !important;
  background-repeat: no-repeat !important;
  background-position: center bottom !important;
  background-size: var(--ink-stationery-w, min(96%, 700px)) auto !important;
  opacity: 0.90 !important;
  -webkit-mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.72) 0%, #000 12%, #000 100%) !important;
  mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.72) 0%, #000 12%, #000 100%) !important;
  pointer-events: none !important;
  z-index: 0 !important;
}
body.ink-relief-active [data-composer-seat]::after {
  content: "" !important;
  position: absolute !important;
  top: var(--ink-card-t, auto) !important;
  right: var(--ink-card-r, 0px) !important;
  bottom: var(--ink-card-b, 0px) !important;
  left: var(--ink-card-l, 0px) !important;
  height: var(--ink-card-h, 96px) !important;
  border-radius: var(--ink-card-radius, 24px) !important;
  background-image: url('/ink-relief/composer-stationery-optical.webp') !important;
  background-repeat: no-repeat !important;
  background-position: center bottom !important;
  background-size: var(--ink-stationery-w, min(96%, 700px)) auto !important;
  opacity: var(--ink-stationery-optical-opacity, ${opticalInkOpacity}) !important;
  -webkit-mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.42) 0%, #000 14%, #000 100%) !important;
  mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.42) 0%, #000 14%, #000 100%) !important;
  pointer-events: none !important;
  z-index: 0 !important;
}
html[data-ink-comp-blur="zero"] body.ink-relief-active [data-composer-seat]::after {
  opacity: 0 !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-composer-seat]::before {
  filter: invert(0.92) hue-rotate(180deg) opacity(0.68) !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-composer-seat]::after {
  filter: invert(0.88) hue-rotate(180deg) !important;
  opacity: calc(var(--ink-stationery-optical-opacity, ${opticalInkOpacity}) * 0.45) !important;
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
  background: ${lightPopBg} !important;
  backdrop-filter: ${popupBackdrop} !important;
  -webkit-backdrop-filter: ${popupBackdrop} !important;
  box-shadow: ${lightPopShadow} !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-chat-aside] [data-session-panel] {
  background: ${darkPopBg} !important;
  box-shadow: ${darkPopShadow} !important;
}`;

    const headerBlock = cfg.autoHideTop
      ? `
${convHeaderSel} {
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
}
${convHeaderSel}:hover,
${convHeaderSel}:focus-within {
  opacity: 1 !important;
  background: linear-gradient(180deg, rgba(252, 253, 247, 0.88) 0%, rgba(252, 253, 247, 0.72) 100%) !important;
  backdrop-filter: blur(16px) saturate(${sat}) !important;
  -webkit-backdrop-filter: blur(16px) saturate(${sat}) !important;
  border-bottom-color: rgba(24, 28, 32, 0.08) !important;
}
body.ink-relief-active[data-ds-dark-theme] :is([data-ink-conv-header="1"], [data-conversation-content] :has(> [data-conversation-header-leading]), [data-phase] > :has(> [data-conversation-header-leading]), .wSkVaW_header):hover,
body.ink-relief-active[data-ds-dark-theme] :is([data-ink-conv-header="1"], [data-conversation-content] :has(> [data-conversation-header-leading]), [data-phase] > :has(> [data-conversation-header-leading]), .wSkVaW_header):focus-within {
  background: linear-gradient(180deg, rgba(16, 19, 24, 0.88) 0%, rgba(16, 19, 24, 0.74) 100%) !important;
  border-bottom-color: rgba(255, 255, 255, 0.09) !important;
}
body.ink-relief-active [data-conversation-scroll] {
  padding-top: 28px !important;
}`
      : `
${convHeaderSel} {
  background: linear-gradient(180deg, rgba(252, 253, 247, 0.88) 0%, rgba(252, 253, 247, 0.72) 100%) !important;
  backdrop-filter: blur(18px) saturate(${sat}) !important;
  -webkit-backdrop-filter: blur(18px) saturate(${sat}) !important;
  border-bottom-color: rgba(24, 28, 32, 0.07) !important;
}
body.ink-relief-active[data-ds-dark-theme] :is([data-ink-conv-header="1"], [data-conversation-content] :has(> [data-conversation-header-leading]), [data-phase] > :has(> [data-conversation-header-leading]), .wSkVaW_header) {
  background: linear-gradient(180deg, rgba(16, 19, 24, 0.88) 0%, rgba(16, 19, 24, 0.72) 100%) !important;
  border-bottom-color: rgba(255, 255, 255, 0.09) !important;
}`;

    return `
/* ==========================================================================
   Ink Relief · 墨岚琉璃 v${VERSION} (${cfg.glassMode.toUpperCase()} · 同宣光学引擎)
   ========================================================================== */

/* 1. 宿主语义令牌 + dsh-market 全令牌覆盖（浅色极白冷宣 × 徽墨 × 朱砂矿彩）
   重要：所有动态光学 --ink-* 变量只声明在 html[data-ink-relief="on"] 上，严禁在 body 上重复声明遮蔽！ */
html[data-ink-relief="on"] {
${rootVarsDecl}
  background-color: #FBFCF7 !important;
}
html[data-ink-relief="on"]:has(body[data-ds-dark-theme]) {
  background-color: #0F1115 !important;
}

body.ink-relief-active {
  background: transparent !important;

  /* 弹出菜单液态玻璃令牌（动态读取 <html> 级实时变量） */
  --dsw-menu-surface-fill: rgba(250, 251, 247, var(--ink-pop-a)) !important;
  --dsw-menu-backdrop-filter: ${popupBackdrop} !important;
  --dsw-specific-menu: rgba(250, 251, 247, var(--ink-pop-a)) !important;
  --dsw-alias-menu-group-header-fill: transparent !important;
  --dsw-alias-menu-icon: #343A42 !important;

  /* 透明底 + 浅宣层次背景 */
  --dsw-alias-bg-base: transparent !important;
  --dsw-alias-bg-layer-1: rgba(252, 253, 247, 0.56) !important;
  --dsw-alias-bg-layer-2: rgba(246, 247, 242, 0.72) !important;
  --dsw-alias-bg-layer-3: rgba(240, 241, 235, 0.80) !important;
  --dsw-alias-bg-mask-1: rgba(251, 252, 247, 0.48) !important;
  --dsw-alias-bg-module-platform: rgba(245, 246, 241, 0.64) !important;
  --dsw-alias-bg-overlay: rgba(250, 251, 247, var(--ink-pop-a)) !important;

  /* 文字与品牌 */
  --dsw-alias-label-primary: #0B0F14 !important;
  --dsw-alias-label-primary-foreground: #FBFCF7 !important;
  --dsw-alias-label-secondary: #343A42 !important;
  --dsw-alias-label-tertiary: #525A64 !important;
  --dsw-alias-label-caption: #606872 !important;
  --dsw-alias-label-dimmed: #7A828C !important;
  --dsw-alias-link: #1D4E6B !important;

  --dsw-alias-brand-primary: #14171A !important;
  --dsw-alias-brand-text: #14171A !important;
  --dsw-alias-button-primary-fill: #14171A !important;
  --dsw-alias-button-primary-hover: #262C33 !important;
  --dsw-alias-button-primary-dimmed: rgba(20, 23, 26, 0.26) !important;
  --dsw-alias-button-info-fill: rgba(20, 23, 26, 0.08) !important;
  --dsw-alias-button-info-hover: rgba(20, 23, 26, 0.14) !important;
  --dsw-alias-button-ghost-active-fill: rgba(178, 46, 40, 0.11) !important;
  --dsw-alias-button-ghost-active-border: rgba(178, 46, 40, 0.36) !important;
  --dsw-alias-button-tool-bar-fill: rgba(252, 253, 247, 0.56) !important;
  --dsw-alias-button-tool-bar-hover: rgba(255, 255, 255, 0.82) !important;

  --dsw-alias-interactive-bg-hover: rgba(20, 23, 26, 0.06) !important;
  --dsw-alias-interactive-bg-active: rgba(20, 23, 26, 0.11) !important;
  --dsw-alias-interactive-bg-hover-danger: rgba(178, 46, 40, 0.10) !important;

  --dsw-alias-state-business-primary: #1F2933 !important;
  --dsw-alias-state-business-tertiary: rgba(20, 23, 26, 0.07) !important;
  --dsw-alias-state-idle-primary: #6E7680 !important;
  --dsw-alias-state-success-primary: #1F6347 !important;
  --dsw-alias-state-success-tertiary: rgba(31, 99, 71, 0.12) !important;
  --dsw-alias-state-warn-primary: #925312 !important;
  --dsw-alias-state-warn-label: #7A440E !important;
  --dsw-alias-state-warn-tertiary: rgba(146, 83, 18, 0.12) !important;
  --dsw-alias-state-error-primary: #B22E28 !important;

  --dsw-alias-border-l1: rgba(24, 28, 32, 0.09) !important;
  --dsw-alias-border-l2: rgba(24, 28, 32, 0.16) !important;
  --dsw-alias-border-l3: rgba(24, 28, 32, 0.12) !important;
  --dsw-alias-border-l4: rgba(24, 28, 32, 0.22) !important;

  /* 宣纸同源侧边栏令牌（绝不发灰发黄，实时响应滑块变量） */
  --dsw-specific-sidebar-fill: rgba(252, 253, 247, var(--ink-side-a)) !important;
  --dsw-specific-sidebar-glass-fill: rgba(252, 253, 247, var(--ink-side-a)) !important;
  --dsw-specific-sidebar-wash-top: rgba(252, 253, 247, 0.52) !important;
  --dsw-specific-sidebar-wash-bottom: rgba(252, 253, 247, 0.52) !important;

  --dsw-specific-input-major: rgba(250, 251, 247, var(--ink-comp-a)) !important;
  --dsw-specific-bubble: rgba(252, 253, 247, var(--ink-bubble-a)) !important;
  --dsw-specific-bubble-highlight: rgba(254, 254, 251, 0.84) !important;
  --dsw-specific-selector: rgba(250, 251, 247, var(--ink-pop-a)) !important;
  --dsw-alias-hovercard-bg: rgba(250, 251, 247, var(--ink-pop-a)) !important;

  --dsw-alias-toast-bg: rgba(252, 253, 247, 0.86) !important;
  --dsw-alias-toast-label: #101214 !important;
  --dsw-alias-toast-action: #B22E28 !important;
  --dsw-alias-tooltip-bg: rgba(20, 23, 26, 0.88) !important;
  --dsw-alias-tooltip-label: #FBFCF7 !important;

  --dsw-alias-scrollbar-bg-l2: rgba(24, 28, 32, 0.18) !important;
  --dsw-alias-scrollbar-hover-l2: rgba(24, 28, 32, 0.34) !important;

  --dsw-alias-markdown-code-block: rgba(245, 246, 241, 0.70) !important;
  --dsw-alias-markdown-code-block-banner: rgba(238, 240, 234, 0.82) !important;
  --dsw-alias-markdown-inline-code: rgba(24, 28, 32, 0.06) !important;
  --dsw-alias-card-fill: rgba(252, 253, 247, 0.58) !important;
  --dsw-alias-card-fill-hover: rgba(255, 255, 253, 0.82) !important;
  --dsw-alias-settings-card-fill: rgba(252, 253, 247, 0.72) !important;
  --dsw-alias-settings-card-stroke: rgba(24, 28, 32, 0.12) !important;

  /* dsh-market 透明底壁纸主题契约（THEMING.md）：吸顶搜索行绝不透字打架 */
  --dshm-sticky-bg: rgba(252, 253, 247, 0.72) !important;
  --dshm-stuck-bg: rgba(252, 253, 247, 0.88) !important;
}

/* 深色「夜岚玄墨」全令牌同步 */
body.ink-relief-active[data-ds-dark-theme] {
  background: transparent !important;
  color: #EEF0EA !important;
  --dsw-menu-surface-fill: rgba(22, 25, 31, var(--ink-pop-dark-a)) !important;
  --dsw-menu-backdrop-filter: ${popupBackdrop} !important;
  --dsw-specific-menu: rgba(22, 25, 31, var(--ink-pop-dark-a)) !important;
  --dsw-alias-menu-group-header-fill: transparent !important;
  --dsw-alias-menu-icon: #C6CBD3 !important;

  --dsw-alias-bg-base: transparent !important;
  --dsw-alias-bg-layer-1: rgba(20, 23, 28, 0.60) !important;
  --dsw-alias-bg-layer-2: rgba(26, 30, 36, 0.72) !important;
  --dsw-alias-bg-layer-3: rgba(34, 39, 47, 0.80) !important;
  --dsw-alias-bg-mask-1: rgba(10, 12, 16, 0.62) !important;
  --dsw-alias-bg-module-platform: rgba(22, 26, 32, 0.68) !important;
  --dsw-alias-bg-overlay: rgba(22, 25, 31, var(--ink-pop-dark-a)) !important;

  --dsw-alias-label-primary: #F0F2EC !important;
  --dsw-alias-label-primary-foreground: #101214 !important;
  --dsw-alias-label-secondary: #C6CBD3 !important;
  --dsw-alias-label-tertiary: #9AA2AE !important;
  --dsw-alias-label-caption: #828B97 !important;
  --dsw-alias-label-dimmed: #727A86 !important;
  --dsw-alias-link: #7DB6DB !important;

  --dsw-alias-brand-primary: #EEF0EA !important;
  --dsw-alias-brand-text: #EEF0EA !important;
  --dsw-alias-button-primary-fill: #E8EAE4 !important;
  --dsw-alias-button-primary-hover: #FFFFFF !important;
  --dsw-alias-button-primary-dimmed: rgba(232, 234, 228, 0.28) !important;
  --dsw-alias-button-info-fill: rgba(255, 255, 255, 0.10) !important;
  --dsw-alias-button-info-hover: rgba(255, 255, 255, 0.16) !important;
  --dsw-alias-button-ghost-active-fill: rgba(210, 91, 84, 0.18) !important;
  --dsw-alias-button-ghost-active-border: rgba(210, 91, 84, 0.48) !important;
  --dsw-alias-button-tool-bar-fill: rgba(28, 33, 42, 0.60) !important;
  --dsw-alias-button-tool-bar-hover: rgba(40, 46, 58, 0.78) !important;

  --dsw-alias-interactive-bg-hover: rgba(255, 255, 255, 0.08) !important;
  --dsw-alias-interactive-bg-active: rgba(255, 255, 255, 0.14) !important;
  --dsw-alias-interactive-bg-hover-danger: rgba(239, 122, 114, 0.14) !important;

  --dsw-alias-state-business-primary: #E6E9E2 !important;
  --dsw-alias-state-business-tertiary: rgba(255, 255, 255, 0.08) !important;
  --dsw-alias-state-idle-primary: #8C95A2 !important;
  --dsw-alias-state-success-primary: #5DC49B !important;
  --dsw-alias-state-success-tertiary: rgba(93, 196, 155, 0.15) !important;
  --dsw-alias-state-warn-primary: #E6AD5C !important;
  --dsw-alias-state-warn-label: #F0C47F !important;
  --dsw-alias-state-warn-tertiary: rgba(230, 173, 92, 0.15) !important;
  --dsw-alias-state-error-primary: #EF7A72 !important;

  --dsw-alias-border-l1: rgba(255, 255, 255, 0.10) !important;
  --dsw-alias-border-l2: rgba(255, 255, 255, 0.16) !important;
  --dsw-alias-border-l3: rgba(255, 255, 255, 0.13) !important;
  --dsw-alias-border-l4: rgba(255, 255, 255, 0.24) !important;

  --dsw-specific-sidebar-fill: rgba(18, 21, 27, var(--ink-side-dark-a)) !important;
  --dsw-specific-sidebar-glass-fill: rgba(18, 21, 27, var(--ink-side-dark-a)) !important;
  --dsw-specific-sidebar-wash-top: rgba(18, 21, 27, 0.70) !important;
  --dsw-specific-sidebar-wash-bottom: rgba(18, 21, 27, 0.70) !important;

  --dsw-specific-input-major: rgba(20, 24, 31, var(--ink-comp-dark-a)) !important;
  --dsw-specific-bubble: rgba(28, 32, 40, 0.66) !important;
  --dsw-specific-bubble-highlight: rgba(38, 44, 54, 0.84) !important;
  --dsw-specific-selector: rgba(22, 25, 31, var(--ink-pop-dark-a)) !important;
  --dsw-alias-hovercard-bg: rgba(22, 25, 31, var(--ink-pop-dark-a)) !important;

  --dsw-alias-toast-bg: rgba(24, 28, 35, 0.88) !important;
  --dsw-alias-toast-label: #EEF0EA !important;
  --dsw-alias-toast-action: #EF7A72 !important;
  --dsw-alias-tooltip-bg: rgba(240, 242, 236, 0.94) !important;
  --dsw-alias-tooltip-label: #101214 !important;

  --dsw-alias-scrollbar-bg-l2: rgba(255, 255, 255, 0.18) !important;
  --dsw-alias-scrollbar-hover-l2: rgba(255, 255, 255, 0.34) !important;

  --dsw-alias-card-fill: rgba(30, 35, 44, 0.56) !important;
  --dsw-alias-card-fill-hover: rgba(42, 48, 60, 0.74) !important;
  --dsw-alias-settings-card-fill: rgba(24, 28, 35, 0.76) !important;
  --dsw-alias-settings-card-stroke: rgba(255, 255, 255, 0.14) !important;
  --dsw-alias-markdown-code-block: rgba(20, 23, 28, 0.72) !important;
  --dsw-alias-markdown-code-block-banner: rgba(28, 32, 39, 0.84) !important;
  --dsw-alias-markdown-inline-code: rgba(255, 255, 255, 0.08) !important;

  --dshm-sticky-bg: rgba(18, 21, 27, 0.76) !important;
  --dshm-stuck-bg: rgba(18, 21, 27, 0.90) !important;
}

body.ink-relief-active [data-dshm-stuck="true"] {
  backdrop-filter: blur(14px) saturate(120%) !important;
  -webkit-backdrop-filter: blur(14px) saturate(120%) !important;
}

/* ==========================================================================
   2. 独立全屏 GPU 分卷舞台（彻底脱离 .frame::before，100% 兼容 Windows/macOS 桌面端！）
   ========================================================================== */
#${IDS.stage} {
  position: fixed !important;
  inset: 0 !important;
  z-index: 0 !important;
  pointer-events: none !important;
  -webkit-app-region: initial !important;
  overflow: hidden !important;
  contain: strict !important;
  background-color: #FBFCF7 !important;
}
#${IDS.bgLeft},
#${IDS.bgRight} {
  position: absolute !important;
  inset: 0 !important;
  background-image: url('/ink-relief/ink-relief-chat.jpg') !important;
  background-position: 50% center;
  background-size: cover !important;
  background-repeat: no-repeat !important;
  opacity: 0.98 !important;
  pointer-events: none !important;
}
/* 左半画卷（焦墨悬崖 + 斗笠行者）：与 DSH 侧栏共享完全一致的过渡曲线与时长，0ms 同帧起步、GPU 合成器满帧同步滑行 */
#${IDS.bgLeft} {
  -webkit-mask-image: linear-gradient(90deg, #000 0%, #000 44%, transparent 56%) !important;
  mask-image: linear-gradient(90deg, #000 0%, #000 44%, transparent 56%) !important;
  transform: translate3d(0px, 0, 0);
  transition: none;
  will-change: transform !important;
}
@media (prefers-reduced-motion: reduce) {
  #${IDS.bgLeft} {
    transition: none !important;
  }
}
/* 右半画卷（朱砂红日 + 古松 + 朱砂小印）：永远 0px 纹丝不动 */
#${IDS.bgRight} {
  -webkit-mask-image: linear-gradient(90deg, transparent 44%, #000 56%, #000 100%) !important;
  mask-image: linear-gradient(90deg, transparent 44%, #000 56%, #000 100%) !important;
  transform: translateZ(0) !important;
}
/* Windows/macOS 桌面标题栏顶部柔雾护栏（柔和保护顶部窗口按钮与文字清晰，且与左右侧栏自然融为一体） */
html[data-windows-titlebar] #${IDS.stage}::after,
html[data-platform="darwin"] #${IDS.stage}::after {
  content: "" !important;
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  height: 58px !important;
  z-index: 2 !important;
  pointer-events: none !important;
  background: linear-gradient(180deg, rgba(252, 253, 247, 0.88) 0%, rgba(252, 253, 247, 0.52) 55%, rgba(252, 253, 247, 0) 100%) !important;
}
html[data-windows-titlebar] body.ink-relief-active[data-ds-dark-theme] #${IDS.stage}::after,
html[data-platform="darwin"] body.ink-relief-active[data-ds-dark-theme] #${IDS.stage}::after {
  background: linear-gradient(180deg, rgba(15, 17, 21, 0.88) 0%, rgba(15, 17, 21, 0.54) 55%, rgba(15, 17, 21, 0) 100%) !important;
}

/* 24 帧手绘水墨飞鹤独立 GPU 合成层：全屏铺展（不截断 58% 高度，彻底消除中腰云雾水平硬切线） */
#${IDS.cranes} {
  position: fixed !important;
  inset: 0 !important;
  z-index: 0 !important;
  pointer-events: none !important;
  -webkit-app-region: initial !important;
  overflow: hidden !important;
  contain: layout paint !important;
  transform: translateZ(0) !important;
  background-image: ${cfg.cranes ? `url('/ink-relief/ink-cranes-layer.svg')` : 'none'} !important;
  background-position: center center !important;
  background-size: cover !important;
  background-repeat: no-repeat !important;
  opacity: ${cfg.cranes ? '0.96' : '0'} !important;
}

body.ink-relief-active[data-ds-dark-theme] #${IDS.stage} {
  background-color: #0F1115 !important;
}
body.ink-relief-active[data-ds-dark-theme] #${IDS.bgLeft},
body.ink-relief-active[data-ds-dark-theme] #${IDS.bgRight},
body.ink-relief-active[data-ds-dark-theme] #${IDS.cranes} {
  filter: invert(0.92) hue-rotate(180deg) brightness(0.72) contrast(1.08) !important;
  opacity: 0.92 !important;
}

/* ==========================================================================
   3. 宿主根容器与全桌面壳层背景穿透（绝不破坏 Windows 标题栏拖拽条高度！）
   ========================================================================== */
body.ink-relief-active #root {
  position: relative !important;
  z-index: 1 !important;
  background: transparent !important;
  isolation: auto !important;
}

/* 整窗框架与中心主区全透明（同时用稳定语义属性与壳层类兼容，绝不靠单一哈希！） */
body.ink-relief-active :is(
  [data-ink-frame="1"],
  #root > :has(> [data-rightbar-col]),
  #root > :has(> [data-shell-bottom]),
  .pI_x6G_frame,
  .dshDesktopFrame,
  [data-ink-center="1"],
  [data-ink-main="1"],
  [data-global-panel],
  .pI_x6G_centerCol,
  .pI_x6G_mainPanel,
  .wSkVaW_root,
  [data-phase="hero"],
  [data-phase="active"],
  [data-phase="settling"],
  [data-conversation-content],
  [data-conversation-scroll],
  [data-chat-flow],
  [data-chat-history]
) {
  background: transparent !important;
  background-color: transparent !important;
  isolation: auto !important;
}

/* Windows 桌面端（[data-windows-titlebar]）：保持宿主顶栏拖拽伪元素原高度与 drag 行为，仅令其背景透明透出水墨！ */
html[data-windows-titlebar] body.ink-relief-active :is([data-ink-frame="1"], #root > :has(> [data-rightbar-col]), .pI_x6G_frame) {
  background: transparent !important;
}
html[data-windows-titlebar] body.ink-relief-active :is([data-ink-frame="1"], #root > :has(> [data-rightbar-col]), .pI_x6G_frame)::before {
  background: transparent !important;
}
html[data-windows-titlebar] body.ink-relief-active :is([data-ink-center="1"], .pI_x6G_centerCol) {
  background: transparent !important;
  border-radius: 0 !important;
}

/* 宽幅全局页（自动化任务 / 插件 / 设置）：叠加温和宣纸薄雾玻璃，让右下古松与左崖透出山水意境同时绝不挡列表文字 */
body.ink-relief-active [data-global-panel="true"] {
  background: linear-gradient(135deg, rgba(252, 253, 247, 0.42) 0%, rgba(252, 253, 247, 0.56) 60%, rgba(252, 253, 247, 0.72) 100%) !important;
  backdrop-filter: blur(8px) contrast(0.86) brightness(1.07) saturate(118%) !important;
  -webkit-backdrop-filter: blur(8px) contrast(0.86) brightness(1.07) saturate(118%) !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-global-panel="true"] {
  background: linear-gradient(135deg, rgba(16, 19, 24, 0.52) 0%, rgba(16, 19, 24, 0.68) 60%, rgba(16, 19, 24, 0.78) 100%) !important;
  backdrop-filter: blur(10px) saturate(118%) !important;
  -webkit-backdrop-filter: blur(10px) saturate(118%) !important;
}

${headerBlock}

/* ==========================================================================
   4. 左右侧边栏：同宣零色差液态玻璃（精准对齐 AGY v2.6 同宣）
   ========================================================================== */
${leftSidebarSel} {
  position: relative !important;
  z-index: 2 !important;
  contain: layout style !important;
  background: ${lightSideBg} !important;
  backdrop-filter: ${leftSideBackdrop} !important;
  -webkit-backdrop-filter: ${leftSideBackdrop} !important;
  border-right: 1px solid rgba(56, 54, 48, 0.11) !important;
  box-shadow: ${lightLeftSideShadow} !important;
}
${rightSidebarSel} {
  position: relative !important;
  z-index: 2 !important;
  contain: layout style !important;
  background: ${lightSideBg} !important;
  backdrop-filter: ${rightSideBackdrop} !important;
  -webkit-backdrop-filter: ${rightSideBackdrop} !important;
  border-left: 1px solid rgba(56, 54, 48, 0.11) !important;
  box-shadow: ${lightRightSideShadow} !important;
}
/* 侧栏展开/收起过渡期间收紧跨栏大阴影，避免 Chromium 逐帧重绘大模糊投影导致掉帧 */
body.ink-relief-active :is([data-ink-frame="1"], .pI_x6G_frame)[data-animating] :is([data-ink-sidebar="left"], .pI_x6G_sidebarCol, [data-rightbar-col], [data-ink-sidebar="right"]) {
  box-shadow: none !important;
}
${isLiquid ? `
${leftSidebarSel}::after {
  content: "" !important;
  position: absolute !important;
  top: 0 !important;
  bottom: 0 !important;
  right: 0 !important;
  width: 2px !important;
  background: ${lightSideEdgeV} !important;
  pointer-events: none !important;
  z-index: 30 !important;
}
${rightSidebarSel}::before {
  content: "" !important;
  position: absolute !important;
  top: 0 !important;
  bottom: 0 !important;
  left: 0 !important;
  width: 2px !important;
  background: ${lightSideEdgeV} !important;
  pointer-events: none !important;
  z-index: 30 !important;
}
body.ink-relief-active[data-ds-dark-theme] :is([data-ink-sidebar="left"], [data-ink-frame="1"] > :has([data-sidebar-scrollport]), .pI_x6G_sidebarCol, .dshDesktopSidebarSurface)::after,
body.ink-relief-active[data-ds-dark-theme] :is([data-rightbar-col], [data-ink-sidebar="right"])::before {
  background: ${darkSideEdgeV} !important;
}` : ''}

/* 清除侧边栏内部容器的双重实底与双重模糊，并隐去底部 24px .scrollFade 白边分界线，保证全高如一整张宣纸 */
body.ink-relief-active :is([data-ink-sidebar="left"], .pI_x6G_sidebarCol, .dshDesktopSidebarSurface) > *,
body.ink-relief-active :is([data-ink-sidebar="left"], .pI_x6G_sidebarCol, .dshDesktopSidebarSurface) [data-sidebar-scrollport],
body.ink-relief-active :is([data-rightbar-col], [data-ink-sidebar="right"]) > * {
  background: transparent !important;
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
body.ink-relief-active :is([data-ink-sidebar="left"], .pI_x6G_sidebarCol, .dshDesktopSidebarSurface) [data-sidebar-scrollport] + span[aria-hidden="true"],
body.ink-relief-active [class$="_scrollFade"][aria-hidden="true"] {
  opacity: 0 !important;
  background: transparent !important;
}

/* 侧边栏纯干爽字色（零 text-shadow，绝无字体周围矩形白灰亮块） */
body.ink-relief-active:not([data-ds-dark-theme]) :is([data-ink-sidebar="left"], .pI_x6G_sidebarCol, .dshDesktopSidebarSurface, [data-rightbar-col], [data-ink-sidebar="right"]) {
  color: #0B0F14 !important;
  text-shadow: none !important;
}

/* 深色模式侧边栏 */
body.ink-relief-active[data-ds-dark-theme] :is([data-ink-sidebar="left"], [data-ink-frame="1"] > :has([data-sidebar-scrollport]), [data-ink-frame="1"] > :has([data-sidebar-toggle]), .pI_x6G_sidebarCol, .dshDesktopSidebarSurface),
body.ink-relief-active[data-ds-dark-theme] :is([data-rightbar-col], [data-ink-sidebar="right"]) {
  background: ${darkSideBg} !important;
  backdrop-filter: ${darkSideBackdrop} !important;
  -webkit-backdrop-filter: ${darkSideBackdrop} !important;
  border-color: rgba(255, 255, 255, 0.14) !important;
  box-shadow: ${darkSideShadow} !important;
}

/* 侧边栏模糊 0px 瞬时彻底清澈硬开关 */
html[data-ink-side-blur="zero"] body.ink-relief-active :is([data-ink-sidebar="left"], [data-ink-frame="1"] > :has([data-sidebar-scrollport]), [data-ink-frame="1"] > :has([data-sidebar-toggle]), .pI_x6G_sidebarCol, .dshDesktopSidebarSurface, [data-rightbar-col], [data-ink-sidebar="right"]) {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

/* 右侧边栏内卡片：统一宣纸白玉胶囊 */
body.ink-relief-active :is([data-rightbar-col], [data-ink-sidebar="right"]) button:not([aria-label]) {
  background: linear-gradient(168deg, rgba(252, 253, 247, 0.56) 0%, rgba(250, 251, 245, 0.24) 52%, rgba(252, 253, 247, 0.44) 100%) !important;
  box-shadow: 0 0 0 0.75px rgba(24, 28, 32, 0.10), 0 4px 14px -4px rgba(16, 18, 22, 0.08), inset 0 1.5px 0 rgba(255, 255, 255, 0.94), inset 0 -2px 5px -2px rgba(42, 46, 52, 0.10) !important;
  transition: background 0.16s ease, box-shadow 0.16s ease !important;
}
body.ink-relief-active :is([data-rightbar-col], [data-ink-sidebar="right"]) button:not([aria-label]):hover {
  background: rgba(255, 255, 253, 0.80) !important;
}
body.ink-relief-active[data-ds-dark-theme] :is([data-rightbar-col], [data-ink-sidebar="right"]) button:not([aria-label]) {
  background: linear-gradient(168deg, rgba(48, 56, 70, 0.48) 0%, rgba(22, 26, 34, 0.30) 100%) !important;
  box-shadow: 0 0 0 0.75px rgba(255, 255, 255, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.24) !important;
}

/* ==========================================================================
   5. 零挡字布局保护：归零窗口化「环境」栏挤压 + 保底洁白宣纸安全边距
   ========================================================================== */
body.ink-relief-active :is([data-conversation-content], [data-conversation-content]:has([data-session-panel-reserve]), .EvIC1a_frame, .EvIC1a_root) {
  --dsh-chat-end-reserve: 0px !important;
  --dsh-chat-end-inset: 0px !important;
  --dsh-chat-end-inset-resolved: 0px !important;
  padding-inline-end: 0px !important;
}
${asideBlock}

body.ink-relief-active :is([data-conversation-scroll], .EvIC1a_scroll) {
  padding-left: max(calc(var(--dsh-composer-side-clearance, 0px) + 16px), 40px) !important;
  padding-right: max(calc(var(--dsh-composer-side-clearance, 0px) + 16px), 40px) !important;
}
/* 展开右侧边栏时不再强行跳变正文 padding-left（避免整页文字抽搐重排卡顿），
   左翼焦墨悬崖已由 #__ink-relief-bg-left__ 按宿主同曲线 GPU 同步平滑左移至斗笠行者位置，正文自然居于洁白宣纸画心！ */

/* ==========================================================================
   6. 底部液态水晶输入框 & 用户气泡（::before 独立玻璃托层破除 Backdrop Root 截断，
      确保渲染在 card 内部的 / 斜杠命令弹窗 100% 穿透模糊外部页面与山水！）
   ========================================================================== */
body.ink-relief-active [data-composer-dock],
body.ink-relief-active [data-composer-seat] > :not([data-composer-card]):not([data-trigger-menu]):not([data-menu-material]) {
  background: transparent !important;
  box-shadow: none !important;
}
body.ink-relief-active [data-composer-card] {
  position: relative !important;
  z-index: 2 !important;
  isolation: auto !important;
  background: transparent !important;
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border: 0 !important;
  box-shadow: none !important;
}
body.ink-relief-active [data-composer-card]::before {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  border-radius: inherit !important;
  background: ${isLiquid
    ? `linear-gradient(180deg, rgba(255, 255, 255, 0.62) 0%, rgba(255, 255, 255, 0.08) 24%, rgba(255, 255, 255, 0) 34%), ${lightCompBg}`
    : lightCompBg} !important;
  backdrop-filter: ${compBackdrop} !important;
  -webkit-backdrop-filter: ${compBackdrop} !important;
  box-shadow: ${lightCompShadow} !important;
  pointer-events: none !important;
  z-index: -1 !important;
  transition: box-shadow 0.2s ease, background 0.2s ease !important;
}
body.ink-relief-active [data-composer-card] :is([data-composer-input], textarea, [contenteditable="true"]) {
  background: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
body.ink-relief-active [data-composer-card]:focus-within::before {
  box-shadow:
    0 0 0 1px rgba(178, 46, 40, 0.26),
    0 3px 8px rgba(16, 20, 26, 0.08),
    0 16px 38px -6px rgba(16, 20, 26, 0.16),
    0 24px 56px -12px rgba(178, 46, 40, 0.14),
    inset 0 2px 1px rgba(255, 255, 255, 0.98),
    inset 0 4px 12px -3px rgba(255, 255, 255, 0.65),
    inset 0 -3px 8px -2px rgba(32, 36, 42, 0.16),
    inset 0 -1px 0 rgba(255, 255, 255, 0.92) !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-composer-card]::before {
  background: ${isLiquid
    ? `linear-gradient(180deg, rgba(255, 255, 255, 0.20) 0%, rgba(255, 255, 255, 0.03) 24%, rgba(255, 255, 255, 0) 34%), ${darkCompBg}`
    : darkCompBg} !important;
  box-shadow: ${darkCompShadow} !important;
}

body.ink-relief-active [data-message-bubble] {
  position: relative !important;
  background: ${lightCompBg} !important;
  backdrop-filter: ${compBackdrop} !important;
  -webkit-backdrop-filter: ${compBackdrop} !important;
  border: 0 !important;
  box-shadow: ${lightCompShadow} !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-message-bubble] {
  background: ${darkCompBg} !important;
  box-shadow: ${darkCompShadow} !important;
}
${isLiquid ? `
/* 45° 四段中性水墨菲涅尔棱环（同步清除未选工作区虚线框，保持完美琉璃胶囊） */
body.ink-relief-active [data-composer-card]::after,
body.ink-relief-active [data-message-bubble]::after {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  border: 0 !important;
  border-radius: inherit !important;
  padding: 1.75px !important;
  background: ${lightRimGradient} !important;
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0) !important;
  -webkit-mask-composite: xor !important;
  mask-composite: exclude !important;
  pointer-events: none !important;
  z-index: 4 !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-composer-card]::after,
body.ink-relief-active[data-ds-dark-theme] [data-message-bubble]::after {
  background: ${darkRimGradient} !important;
}` : ''}

${stationeryBlock}

/* ==========================================================================
   7. 全弹窗液态水晶玻璃（/ 命令、模型选择、子菜单、右键、Usage 统计、设置弹窗）
   ========================================================================== */
/* DSH 原生 MenuSurface（自带 aria-hidden 独立玻璃托层，天然破除嵌套子菜单 Backdrop Root 截断！） */
body.ink-relief-active [data-menu-material="translucent"] {
  background: transparent !important;
  border: 0 !important;
  box-shadow: ${lightPopShadow} !important;
  isolation: auto !important;
}
body.ink-relief-active [data-menu-material="translucent"] > [aria-hidden="true"]:first-child {
  background: ${lightPopBg} !important;
  backdrop-filter: ${popupBackdrop} !important;
  -webkit-backdrop-filter: ${popupBackdrop} !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-menu-material="translucent"] {
  box-shadow: ${darkPopShadow} !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-menu-material="translucent"] > [aria-hidden="true"]:first-child {
  background: ${darkPopBg} !important;
}
${isLiquid ? `
/* 将 45° 菲涅尔棱环画在原生独立托层 > [aria-hidden="true"]:first-child::after 上，
   彻底避免与 [data-trigger-menu][data-overflow-below]::after 冲突导致顶部横线伪影！ */
body.ink-relief-active [data-menu-material="translucent"] > [aria-hidden="true"]:first-child::after {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  border-radius: inherit !important;
  padding: 1.5px !important;
  background: ${lightRimGradient} !important;
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0) !important;
  -webkit-mask-composite: xor !important;
  mask-composite: exclude !important;
  pointer-events: none !important;
}
body.ink-relief-active[data-ds-dark-theme] [data-menu-material="translucent"] > [aria-hidden="true"]:first-child::after {
  background: ${darkRimGradient} !important;
}` : ''}

body.ink-relief-active [data-menu-backing] {
  background: transparent !important;
}
body.ink-relief-active [data-trigger-menu][data-overflow-below]::after {
  background: transparent !important;
  height: 0 !important;
}
body.ink-relief-active :is([data-trigger-menu], [data-model-menu], [data-menu-material="translucent"], [data-context-menu]) :is(button[aria-selected="true"], [data-highlighted], [role="menuitem"]:hover, [role="option"]:hover, button:hover) {
  background: rgba(255, 255, 255, 0.68) !important;
  box-shadow: 0 0 0 0.5px rgba(24, 28, 32, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.94) !important;
}
body.ink-relief-active[data-ds-dark-theme] :is([data-trigger-menu], [data-model-menu], [data-menu-material="translucent"], [data-context-menu]) :is(button[aria-selected="true"], [data-highlighted], [role="menuitem"]:hover, [role="option"]:hover, button:hover) {
  background: rgba(255, 255, 255, 0.14) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22) !important;
}

/* 其余未走 MenuSurface 的小弹窗 / 子菜单 / 右键菜单 / 引用与统计浮层 */
body.ink-relief-active :is(
  [data-menu-popup]:not([data-menu-material]),
  [data-model-menu]:not([data-menu-material]),
  [data-submenu-layout]:not([data-menu-material]),
  [data-context-menu]:not([data-menu-material]),
  [data-quote-popover]:not([data-menu-material]),
  [role="menu"]:not([data-menu-material]),
  [role="listbox"]:not([data-menu-material])
) {
  background: ${lightPopBg} !important;
  backdrop-filter: ${popupBackdrop} !important;
  -webkit-backdrop-filter: ${popupBackdrop} !important;
  border: 0 !important;
  box-shadow: ${lightPopShadow} !important;
  isolation: auto !important;
}
body.ink-relief-active[data-ds-dark-theme] :is(
  [data-menu-popup]:not([data-menu-material]),
  [data-model-menu]:not([data-menu-material]),
  [data-submenu-layout]:not([data-menu-material]),
  [data-context-menu]:not([data-menu-material]),
  [data-quote-popover]:not([data-menu-material]),
  [role="menu"]:not([data-menu-material]),
  [role="listbox"]:not([data-menu-material])
) {
  background: ${darkPopBg} !important;
  box-shadow: ${darkPopShadow} !important;
}

/* 输入框 / 弹窗模糊 0px 瞬时彻底清澈硬开关（输入框、气泡、全部小弹窗同步 0ms 清澈！） */
html[data-ink-comp-blur="zero"] body.ink-relief-active :is(
  [data-composer-card],
  [data-composer-card]::before,
  [data-message-bubble],
  [data-menu-material="translucent"] > [aria-hidden="true"]:first-child,
  [data-menu-popup],
  [data-model-menu],
  [data-submenu-layout],
  [data-context-menu],
  [data-quote-popover],
  [role="menu"],
  [role="listbox"]
) {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

/* 大型设置/模态弹窗：厚润宣玉磨砂玻璃（绝不透字难读） */
body.ink-relief-active :is(
  [data-shortcut-modal],
  [role="dialog"],
  [role="alertdialog"]
):not(#${IDS.panel}):not([data-menu-material]):not([data-quote-popover]) {
  background: ${lightDialogBg} !important;
  backdrop-filter: ${dialogBackdrop} !important;
  -webkit-backdrop-filter: ${dialogBackdrop} !important;
  border: 0 !important;
  box-shadow:
    0 0 0 0.75px rgba(24, 28, 32, 0.11),
    0 24px 64px -10px rgba(16, 18, 22, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.96) !important;
}
body.ink-relief-active[data-ds-dark-theme] :is(
  [data-shortcut-modal],
  [role="dialog"],
  [role="alertdialog"]
):not(#${IDS.panel}):not([data-menu-material]):not([data-quote-popover]) {
  background: ${darkDialogBg} !important;
  box-shadow:
    0 0 0 0.75px rgba(255, 255, 255, 0.14),
    0 28px 72px -10px rgba(0, 0, 0, 0.62),
    inset 0 1px 0 rgba(255, 255, 255, 0.22) !important;
}

body.ink-relief-active pre,
body.ink-relief-active [data-step-process-body] {
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
`;
  }

  function buildUiCss() {
    return `
#${IDS.btn} {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 2147483000;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1.5px solid #B22E28;
  background: rgba(252, 253, 247, 0.88);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: #B22E28;
  font-family: "STKaiti", "KaiTi", "Songti SC", "SimSun", serif;
  font-size: 17px;
  font-weight: 700;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(16, 18, 20, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.92);
  transition: transform 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
  user-select: none;
  -webkit-app-region: no-drag;
}
#${IDS.btn}:hover,
#${IDS.btn}.open {
  transform: translateY(-1px) scale(1.04);
  background: #B22E28;
  color: #FBFCF7;
  box-shadow: 0 8px 22px rgba(178, 46, 40, 0.28);
}
#${IDS.panel} {
  position: fixed;
  right: 16px;
  bottom: 62px;
  z-index: 2147483000;
  width: 300px;
  max-width: calc(100vw - 32px);
  max-height: calc(100vh - 88px);
  overflow-y: auto;
  padding: 14px 16px;
  border-radius: 18px;
  border: 1px solid rgba(24, 28, 32, 0.09);
  background: linear-gradient(155deg, rgba(255, 255, 253, 0.92), rgba(248, 249, 244, 0.84));
  backdrop-filter: blur(26px) saturate(140%);
  -webkit-backdrop-filter: blur(26px) saturate(140%);
  box-shadow: 0 20px 52px -8px rgba(16, 20, 26, 0.20), inset 0 1px 0 rgba(255, 255, 255, 0.98);
  color: #101214;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 12.5px;
  line-height: 1.45;
  display: none;
  box-sizing: border-box;
  -webkit-app-region: no-drag;
}
body[data-ds-dark-theme] #${IDS.panel} {
  background: linear-gradient(155deg, rgba(28, 32, 40, 0.90), rgba(18, 21, 27, 0.84));
  border-color: rgba(255, 255, 255, 0.14);
  color: #ECEEE9;
  box-shadow: 0 22px 58px rgba(0, 0, 0, 0.58), inset 0 1px 0 rgba(255, 255, 255, 0.18);
}
#${IDS.panel}.open { display: block; }
#${IDS.panel} .ink-p-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  padding-bottom: 9px;
  border-bottom: 1px solid rgba(24, 28, 32, 0.09);
}
body[data-ds-dark-theme] #${IDS.panel} .ink-p-head {
  border-bottom-color: rgba(255, 255, 255, 0.10);
}
#${IDS.panel} .ink-p-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
  font-size: 13.5px;
  letter-spacing: 0.03em;
}
#${IDS.panel} .ink-p-badge {
  font-size: 10.5px;
  font-weight: 600;
  color: #B22E28;
  border: 1px solid rgba(178, 46, 40, 0.38);
  border-radius: 5px;
  padding: 1px 6px;
}
#${IDS.panel} .ink-p-close {
  background: transparent;
  border: 0;
  color: inherit;
  opacity: 0.6;
  font-size: 17px;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 6px;
  line-height: 1;
}
#${IDS.panel} .ink-p-close:hover { opacity: 1; background: rgba(24, 28, 32, 0.07); }
#${IDS.panel} .ink-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 7px 0;
}
#${IDS.panel} .ink-row { margin: 8px 0; }
#${IDS.panel} .ink-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  margin-bottom: 3px;
}
#${IDS.panel} .ink-val {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: #B22E28;
}
#${IDS.panel} select {
  border: 1px solid rgba(24, 28, 32, 0.16);
  border-radius: 7px;
  padding: 3px 8px;
  background: rgba(255, 255, 255, 0.88);
  color: #101214;
  font-size: 12px;
}
body[data-ds-dark-theme] #${IDS.panel} select {
  background: rgba(34, 39, 48, 0.90);
  border-color: rgba(255, 255, 255, 0.18);
  color: #EEF0EA;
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
  width: 15px;
  height: 15px;
  accent-color: #B22E28;
  cursor: pointer;
}
#${IDS.panel} .ink-foot {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid rgba(24, 28, 32, 0.09);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  opacity: 0.76;
}
body[data-ds-dark-theme] #${IDS.panel} .ink-foot {
  border-top-color: rgba(255, 255, 255, 0.10);
}
#${IDS.panel} .ink-reset {
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(24, 28, 32, 0.16);
  color: inherit;
  border-radius: 6px;
  padding: 3px 9px;
  font-size: 11.5px;
  cursor: pointer;
}
body[data-ds-dark-theme] #${IDS.panel} .ink-reset {
  background: rgba(255, 255, 255, 0.10);
  border-color: rgba(255, 255, 255, 0.18);
}
#${IDS.panel} .ink-reset:hover {
  background: #14171A;
  color: #FBFCF7;
}
`;
  }

  /**
   * 构造实验性 SVG 边缘光学透镜滤镜（仅在 refractionScale > 0 时按需注入）。
   */
  function ensureLiquidSvgFilter(popupScale, compScale) {
    if (popupScale <= 0 && compScale <= 0) {
      document.getElementById(IDS.svgDefs)?.remove();
      return;
    }
    let svg = document.getElementById(IDS.svgDefs);
    if (!svg) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.id = IDS.svgDefs;
      svg.setAttribute('aria-hidden', 'true');
      svg.style.cssText = 'position:fixed;width:0;height:0;pointer-events:none;overflow:hidden;';
      svg.innerHTML =
        '<defs>' +
        '<filter id="ink-relief-liquid-lens" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.008 0.011" numOctaves="2" seed="7" result="noise"/>' +
        '<feGaussianBlur in="noise" stdDeviation="2.5" result="smoothNoise"/>' +
        '<feDisplacementMap id="__ink-relief-disp__" in="SourceGraphic" in2="smoothNoise" scale="0" xChannelSelector="R" yChannelSelector="G"/>' +
        '</filter>' +
        '<filter id="ink-relief-composer-lens" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.007 0.012" numOctaves="2" seed="11" result="cNoise"/>' +
        '<feGaussianBlur in="cNoise" stdDeviation="2.8" result="cSmooth"/>' +
        '<feDisplacementMap id="__ink-relief-comp-disp__" in="SourceGraphic" in2="cSmooth" scale="0" xChannelSelector="R" yChannelSelector="G"/>' +
        '</filter>' +
        '</defs>';
      document.body.appendChild(svg);
    }
    const disp = document.getElementById('__ink-relief-disp__');
    if (disp) disp.setAttribute('scale', String(Math.max(0, popupScale)));
    const cdisp = document.getElementById('__ink-relief-comp-disp__');
    if (cdisp) cdisp.setAttribute('scale', String(Math.max(0, compScale)));
  }

  function mountController() {
    let cfg = loadSettings();
    let panelOpen = false;
    let lastPosX = null;
    let lastLeftShiftPx = null;
    let lastTransitionMode = null;
    let lastCompGeo = null;
    let structRaf = 0;
    let compRaf = 0;
    let cachedFrame = null;
    let observedFrame = null;
    let observedCard = null;
    let moFrame = null;
    let roCard = null;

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

    /**
     * 挂载或移除全屏独立分卷水墨舞台（挂在 body 下、#root 之前，100% 脱离宿主伪元素）。
     */
    function syncStageDom(activeCfg) {
      if (!activeCfg.enabled) {
        document.getElementById(IDS.stage)?.remove();
        document.getElementById(IDS.cranes)?.remove();
        document.getElementById(IDS.svgDefs)?.remove();
        return;
      }
      let stage = document.getElementById(IDS.stage);
      if (!stage) {
        stage = document.createElement('div');
        stage.id = IDS.stage;
        stage.setAttribute('aria-hidden', 'true');
        document.body.prepend(stage);
      }
      if (!document.getElementById(IDS.bgLeft)) {
        const bgL = document.createElement('div');
        bgL.id = IDS.bgLeft;
        stage.appendChild(bgL);
      }
      if (!document.getElementById(IDS.bgRight)) {
        const bgR = document.createElement('div');
        bgR.id = IDS.bgRight;
        stage.appendChild(bgR);
      }
      if (activeCfg.cranes) {
        let cranes = document.getElementById(IDS.cranes);
        if (!cranes) {
          cranes = document.createElement('div');
          cranes.id = IDS.cranes;
          cranes.setAttribute('aria-hidden', 'true');
          stage.insertAdjacentElement('afterend', cranes);
        }
      } else {
        document.getElementById(IDS.cranes)?.remove();
      }
    }

    /**
     * 解析 DSH AppFrame 写入的 `grid-template-columns` 目标列宽（0ms 无需等动画结束、零强制回流！）。
     * 典型格式：`280px minmax(400px, 1fr) minmax(0px, 648px)` 或 `0px minmax(0px, 1fr) minmax(0px, 0px)`。
     */
    function parseFrameTargetWidths(frame) {
      if (!(frame instanceof HTMLElement)) return null;
      const gtc = frame.style.gridTemplateColumns || '';
      if (!gtc) return null;
      const leftMatch = gtc.match(/^\s*([\d.]+)px\b/);
      const rightMatch = gtc.match(/minmax\([^,]+,\s*([\d.]+)px\)\s*$/);
      if (!leftMatch || !rightMatch) return null;
      return {
        leftW: Number(leftMatch[1]) || 0,
        rightW: Number(rightMatch[1]) || 0,
      };
    }

    /**
     * <0.05ms 极速同步左半画卷 GPU 平移（零 getComputedStyle、零 DOM 树遍历、零回流）：
     * - 展开/收起按钮触发 `data-animating` 时，直接读取目标列宽并挂上与宿主完全相同的
     *   `var(--ds-transition-duration-slow) var(--ds-ease-in-out)` 过渡曲线，GPU 合成器 0ms 同帧同步滑行；
     * - 拖拽分割线触发 `data-dragging` 时立即切 `transition: none`，紧贴指针零拖尾。
     */
    function syncLeftWallpaperFast() {
      if (!cfg.enabled) return;
      const bgL = document.getElementById(IDS.bgLeft);
      const bgR = document.getElementById(IDS.bgRight);
      if (!bgL && !bgR) return;

      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 860;
      const frame = cachedFrame && cachedFrame.isConnected
        ? cachedFrame
        : document.querySelector('[data-ink-frame="1"], .pI_x6G_frame');

      let leftW = 0;
      let rightW = 0;
      let isLeftOpen = false;
      let isRightOpen = false;
      const parsed = parseFrameTargetWidths(frame);

      if (parsed) {
        leftW = parsed.leftW;
        rightW = parsed.rightW;
        isLeftOpen = leftW > 120 && !frame.hasAttribute('data-sidebar-collapsed');
        isRightOpen = rightW > 24 && !frame.hasAttribute('data-rightbar-collapsed');
      } else {
        const leftEl = document.querySelector('[data-ink-sidebar="left"], .pI_x6G_sidebarCol');
        const rightEl = document.querySelector('[data-rightbar-col], [data-ink-sidebar="right"]');
        if (leftEl instanceof HTMLElement) {
          const lr = leftEl.getBoundingClientRect();
          if (lr.width > 120 && lr.height > 200 && lr.right > 0) leftW = lr.width;
        }
        if (rightEl instanceof HTMLElement) {
          const rr = rightEl.getBoundingClientRect();
          if (rr.width > 24 && rr.height > 200 && rr.left < vw) rightW = rr.width;
        }
        isLeftOpen = leftW > 120;
        isRightOpen = rightW > 24;
      }

      const imgRatio = 1344 / 756;
      const coverW = Math.max(vw, vh * imgRatio);
      const excessW = Math.max(0, coverW - vw);
      let posX = 50;
      if (vw / vh < 1.48 && !isRightOpen) {
        posX = Math.max(42, Math.round(50 - (1.48 - vw / vh) * 28));
      }

      let leftShiftPx = 0;
      if (isRightOpen && !isLeftOpen) {
        const cropLeft = excessW * (posX / 100);
        const maxToWalker = Math.max(0, coverW * 0.138 - cropLeft);
        leftShiftPx = Math.round(Math.min(rightW * 0.58, maxToWalker));
      }

      const isAnimating = Boolean(
        frame &&
        frame.hasAttribute('data-animating') &&
        !frame.hasAttribute('data-dragging') &&
        !frame.hasAttribute('data-rightbar-instant')
      );
      const transitionMode = isAnimating ? 'smooth' : 'instant';

      if (bgL && lastTransitionMode !== transitionMode) {
        lastTransitionMode = transitionMode;
        bgL.style.transition = isAnimating
          ? 'transform var(--ds-transition-duration-slow, 300ms) var(--ds-ease-in-out, cubic-bezier(0.4, 0, 0.2, 1))'
          : 'none';
      }
      if (lastPosX !== posX) {
        lastPosX = posX;
        const posVal = `${posX}% center`;
        if (bgL) bgL.style.backgroundPosition = posVal;
        if (bgR) bgR.style.backgroundPosition = posVal;
      }
      if (lastLeftShiftPx !== leftShiftPx) {
        lastLeftShiftPx = leftShiftPx;
        if (bgL) bgL.style.transform = `translate3d(${-leftShiftPx}px, 0, 0)`;
      }
    }

    /**
     * 精确同步双层宋式花笺与输入框卡片圆角几何（在侧栏动画期跳过，彻底杜绝强制回流掉帧）。
     */
    function syncComposerGeometry() {
      compRaf = 0;
      if (!cfg.enabled) return;
      if (cachedFrame && cachedFrame.isConnected && cachedFrame.hasAttribute('data-animating')) return;

      const compCard = document.querySelector('[data-composer-card]');
      const compSeat = compCard?.closest('[data-composer-seat]');
      if (!(compCard instanceof HTMLElement) || !(compSeat instanceof HTMLElement)) return;

      if (roCard && observedCard !== compCard) {
        if (observedCard) roCard.unobserve(observedCard);
        roCard.observe(compCard);
        observedCard = compCard;
      }

      const cardRect = compCard.getBoundingClientRect();
      const seatRect = compSeat.getBoundingClientRect();
      if (cardRect.width <= 120 || cardRect.height <= 28) return;

      const t = Math.max(0, Math.round(cardRect.top - seatRect.top));
      const r = Math.max(0, Math.round(seatRect.right - cardRect.right));
      const b = Math.max(0, Math.round(seatRect.bottom - cardRect.bottom));
      const l = Math.max(0, Math.round(cardRect.left - seatRect.left));
      const h = Math.round(cardRect.height);
      const radius = getComputedStyle(compCard).borderRadius || '24px';
      const stW = Math.round(Math.min(cardRect.width * 0.96, 700));
      const stH = Math.round(stW * (256 / 840));
      const geoKey = `${t},${r},${b},${l},${h},${stW},${radius}`;
      if (lastCompGeo !== geoKey) {
        lastCompGeo = geoKey;
        compSeat.style.setProperty('--ink-card-t', `${t}px`);
        compSeat.style.setProperty('--ink-card-r', `${r}px`);
        compSeat.style.setProperty('--ink-card-b', `${b}px`);
        compSeat.style.setProperty('--ink-card-l', `${l}px`);
        compSeat.style.setProperty('--ink-card-h', `${h}px`);
        compSeat.style.setProperty('--ink-card-radius', radius);
        compSeat.style.setProperty('--ink-stationery-w', `${stW}px`);
        compSeat.style.setProperty('--ink-stationery-h', `${stH}px`);
      }
    }

    function scheduleComposerSync() {
      if (compRaf) return;
      compRaf = requestAnimationFrame(syncComposerGeometry);
    }

    function attachFrameObserver(frame) {
      if (!(frame instanceof HTMLElement) || observedFrame === frame) return;
      if (moFrame) moFrame.disconnect();
      observedFrame = frame;
      // 直接在微任务第 0ms 响应 frame 的列宽与动画状态变更，绝不延迟 1 帧！
      moFrame = new MutationObserver(() => {
        syncLeftWallpaperFast();
        if (!frame.hasAttribute('data-animating')) scheduleComposerSync();
      });
      moFrame.observe(frame, {
        attributes: true,
        attributeFilter: [
          'style',
          'data-sidebar-collapsed',
          'data-rightbar-collapsed',
          'data-animating',
          'data-dragging',
          'data-rightbar-instant',
        ],
      });
    }

    /**
     * 脱离构建哈希：依据稳定 data-* 语义属性动态标注三列布局、左右栏与对话顶栏。
     */
    function syncLayoutMarkers() {
      structRaf = 0;
      if (!cfg.enabled) return;
      const root = document.getElementById('root');
      if (!root) return;

      const rightEl = root.querySelector('[data-rightbar-col]');
      const shellBottom = root.querySelector('[data-shell-bottom]');
      const sidebarMarker = root.querySelector('[data-sidebar-scrollport], [data-sidebar-toggle]');
      const frame =
        rightEl?.parentElement ||
        shellBottom?.parentElement ||
        root.querySelector('[data-sidebar-collapsed], [data-rightbar-collapsed]') ||
        root.firstElementChild;

      if (frame instanceof HTMLElement && frame !== root) {
        cachedFrame = frame;
        attachFrameObserver(frame);
        if (frame.getAttribute('data-ink-frame') !== '1') frame.setAttribute('data-ink-frame', '1');
        if (rightEl instanceof HTMLElement && rightEl.getAttribute('data-ink-sidebar') !== 'right') {
          rightEl.setAttribute('data-ink-sidebar', 'right');
        }
        for (const child of Array.from(frame.children)) {
          if (!(child instanceof HTMLElement)) continue;
          if (child === rightEl) continue;
          if (
            child.hasAttribute('data-sidebar-mask') ||
            child.hasAttribute('data-shell-bottom') ||
            child.hasAttribute('data-shell-overlay') ||
            child.hasAttribute('data-shell-leading') ||
            child.hasAttribute('data-side')
          ) {
            continue;
          }
          if (sidebarMarker && child.contains(sidebarMarker)) {
            if (child.getAttribute('data-ink-sidebar') !== 'left') child.setAttribute('data-ink-sidebar', 'left');
          } else if (
            child.querySelector('[data-global-panel], [data-conversation-content], [data-composer-seat], [data-phase]')
          ) {
            if (child.getAttribute('data-ink-center') !== '1') child.setAttribute('data-ink-center', '1');
            const mainPanel = child.firstElementChild;
            if (mainPanel instanceof HTMLElement && mainPanel.getAttribute('data-ink-main') !== '1') {
              mainPanel.setAttribute('data-ink-main', '1');
            }
          }
        }
      }

      // 定位对话顶栏（通过稳定子节点 data-conversation-header-leading / corner 向上定位，完全不靠哈希！）
      const headerAnchor = root.querySelector('[data-conversation-header-leading], [data-conversation-header-corner]');
      if (headerAnchor?.parentElement instanceof HTMLElement) {
        if (headerAnchor.parentElement.getAttribute('data-ink-conv-header') !== '1') {
          headerAnchor.parentElement.setAttribute('data-ink-conv-header', '1');
        }
      }

      syncLeftWallpaperFast();
      scheduleComposerSync();
    }

    function scheduleStructuralSync() {
      if (structRaf) return;
      structRaf = requestAnimationFrame(syncLayoutMarkers);
    }

    let btnEl = document.getElementById(IDS.btn);
    if (!btnEl) {
      btnEl = document.createElement('button');
      btnEl.id = IDS.btn;
      btnEl.type = 'button';
      btnEl.title = '墨岚琉璃 · 水墨液态玻璃调参';
      btnEl.setAttribute('aria-label', '墨岚琉璃主题设置');
      btnEl.textContent = '墨';
      document.body.appendChild(btnEl);
    }

    let panelEl = document.getElementById(IDS.panel);
    if (panelEl && panelEl.getAttribute('data-ink-panel-ver') !== VERSION) {
      panelEl.remove();
      panelEl = null;
    }
    if (!panelEl) {
      panelEl = document.createElement('div');
      panelEl.id = IDS.panel;
      panelEl.setAttribute('data-ink-panel-ver', VERSION);
      panelEl.setAttribute('role', 'dialog');
      panelEl.setAttribute('aria-label', '墨岚琉璃设置');
      panelEl.innerHTML = `
        <div class="ink-p-head">
          <div class="ink-p-title"><span>墨岚琉璃</span><span class="ink-p-badge">${DISPLAY_BADGE}</span></div>
          <button type="button" class="ink-p-close" data-ink-close aria-label="关闭">×</button>
        </div>
        <label class="ink-toggle-row"><span>启用水墨液态玻璃</span><input type="checkbox" data-ink-k="enabled" /></label>
        <div class="ink-toggle-row">
          <span>玻璃材质</span>
          <select data-ink-k="glassMode">
            <option value="liquid">纯净水墨液态玻璃</option>
            <option value="frosted">纯正高斯毛玻璃</option>
          </select>
        </div>
        <label class="ink-toggle-row"><span>24 帧全宽飞鹤动画</span><input type="checkbox" data-ink-k="cranes" /></label>
        <label class="ink-toggle-row"><span>宋式幽兰寒梅花笺</span><input type="checkbox" data-ink-k="stationery" /></label>
        <label class="ink-toggle-row"><span>隐藏右侧「环境」悬浮栏</span><input type="checkbox" data-ink-k="hideAside" /></label>
        <label class="ink-toggle-row"><span>自动隐藏顶栏（悬停显现）</span><input type="checkbox" data-ink-k="autoHideTop" /></label>
        <div class="ink-row">
          <div class="ink-label"><span>侧边栏模糊 (左栏 / 右栏)</span><span class="ink-val" data-ink-v="blur"></span></div>
          <input type="range" min="0" max="36" step="1" data-ink-k="blur" />
        </div>
        <div class="ink-row">
          <div class="ink-label"><span>输入框 / 弹窗模糊 (/ · 模型 · 输入框)</span><span class="ink-val" data-ink-v="composerBlur"></span></div>
          <input type="range" min="0" max="24" step="1" data-ink-k="composerBlur" />
        </div>
        <div class="ink-row">
          <div class="ink-label"><span>边缘透镜折射 (实验性，0 零偏色)</span><span class="ink-val" data-ink-v="refractionScale"></span></div>
          <input type="range" min="0" max="24" step="1" data-ink-k="refractionScale" />
        </div>
        <div class="ink-row">
          <div class="ink-label"><span>侧边栏透度 (越低越晶透)</span><span class="ink-val" data-ink-v="sidebarAlpha"></span></div>
          <input type="range" min="10" max="88" step="1" data-ink-k="sidebarAlpha" />
        </div>
        <div class="ink-row">
          <div class="ink-label"><span>弹窗透度 (/ &amp; 模型框)</span><span class="ink-val" data-ink-v="popupAlpha"></span></div>
          <input type="range" min="8" max="92" step="1" data-ink-k="popupAlpha" />
        </div>
        <div class="ink-row">
          <div class="ink-label"><span>输入框透度 (越低越显浓墨)</span><span class="ink-val" data-ink-v="composerAlpha"></span></div>
          <input type="range" min="4" max="90" step="1" data-ink-k="composerAlpha" />
        </div>
        <div class="ink-foot">
          <span>Ink Relief · 同宣琉璃</span>
          <button type="button" class="ink-reset" data-ink-reset>恢复默认</button>
        </div>
      `;
      document.body.appendChild(panelEl);
    }

    function syncPanelValues() {
      for (const el of panelEl.querySelectorAll('[data-ink-k]')) {
        const k = el.getAttribute('data-ink-k');
        if (!k) continue;
        if (el instanceof HTMLInputElement && el.type === 'checkbox') el.checked = Boolean(cfg[k]);
        else el.value = String(cfg[k]);
      }
      const setTxt = (k, t) => {
        const n = panelEl.querySelector(`[data-ink-v="${k}"]`);
        if (n) n.textContent = t;
      };
      setTxt('blur', `${cfg.blur}px`);
      setTxt('composerBlur', `${cfg.composerBlur}px`);
      setTxt('refractionScale', String(cfg.refractionScale));
      setTxt('sidebarAlpha', `${cfg.sidebarAlpha}%`);
      setTxt('popupAlpha', `${cfg.popupAlpha}%`);
      setTxt('composerAlpha', `${cfg.composerAlpha}%`);
    }

    const OPTICAL_VAR_KEYS = Object.keys(computeOpticalVars(DEFAULTS));
    let saveTimer = 0;

    function scheduleSaveSettings() {
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        saveTimer = 0;
        saveSettings(cfg);
      }, 150);
    }

    /**
     * <0.1ms 极速同步全部 6 根滑块对应的 CSS 变量与 SVG 透镜 scale（零重写 <style>、零布局重算！）。
     */
    function applyFastOpticalVars() {
      const html = document.documentElement;
      const vars = computeOpticalVars(cfg);
      for (const [k, v] of Object.entries(vars)) {
        html.style.setProperty(k, v);
      }
      if (cfg.blur <= 0) html.setAttribute('data-ink-side-blur', 'zero');
      else html.removeAttribute('data-ink-side-blur');

      if (cfg.composerBlur <= 0) html.setAttribute('data-ink-comp-blur', 'zero');
      else html.removeAttribute('data-ink-comp-blur');

      const popupScale = cfg.glassMode === 'liquid' && cfg.composerBlur > 0 ? cfg.refractionScale : 0;
      const compScale = calcCompLensScale(cfg);
      ensureLiquidSvgFilter(popupScale, compScale);
    }

    function applyState() {
      const html = document.documentElement;
      if (cfg.enabled) {
        html.setAttribute('data-ink-relief', 'on');
        document.body.classList.add('ink-relief-active');
        syncStageDom(cfg);
        applyFastOpticalVars();
        themeStyleEl.textContent = buildThemeCss(cfg);
        lastPosX = null;
        lastLeftShiftPx = null;
        lastTransitionMode = null;
        lastCompGeo = null;
        syncLayoutMarkers();
      } else {
        html.removeAttribute('data-ink-relief');
        html.removeAttribute('data-ink-side-blur');
        html.removeAttribute('data-ink-comp-blur');
        for (const k of OPTICAL_VAR_KEYS) html.style.removeProperty(k);
        document.body.classList.remove('ink-relief-active');
        themeStyleEl.textContent = '';
        syncStageDom(cfg);
      }
      syncPanelValues();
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
    const RANGE_KEYS = new Set(['blur', 'composerBlur', 'refractionScale', 'sidebarAlpha', 'popupAlpha', 'composerAlpha']);
    const onPanelControl = (e) => {
      const t = e.target;
      if (!(t instanceof HTMLInputElement || t instanceof HTMLSelectElement)) return;
      const k = t.getAttribute('data-ink-k');
      if (!k) return;
      // 滑块由 input 实时处理，跳过松手时重复派发的 change（只做即时落盘）
      if (e.type === 'change' && t instanceof HTMLInputElement && t.type === 'range') {
        if (saveTimer) {
          clearTimeout(saveTimer);
          saveTimer = 0;
        }
        saveSettings(cfg);
        return;
      }
      const prev = cfg;
      const val = t instanceof HTMLInputElement && t.type === 'checkbox'
        ? t.checked
        : t instanceof HTMLInputElement && t.type === 'range'
          ? Number(t.value)
          : t.value;
      cfg = normalizeSettings({ ...cfg, [k]: val });

      // 所有 6 根滑块在未跨 0 边界切换滤镜管线时，100% 走 <0.1ms 实时变量快路径，绝不重建 30KB <style>！
      const crossedZero =
        (k === 'blur' && ((prev.blur === 0 && cfg.blur > 0) || (prev.blur > 0 && cfg.blur === 0))) ||
        (k === 'composerBlur' && ((prev.composerBlur === 0 && cfg.composerBlur > 0) || (prev.composerBlur > 0 && cfg.composerBlur === 0))) ||
        (k === 'refractionScale' && ((prev.refractionScale === 0 && cfg.refractionScale > 0) || (prev.refractionScale > 0 && cfg.refractionScale === 0)));

      if (RANGE_KEYS.has(k) && !crossedZero && cfg.enabled) {
        applyFastOpticalVars();
        syncPanelValues();
        scheduleSaveSettings();
      } else {
        if (saveTimer) {
          clearTimeout(saveTimer);
          saveTimer = 0;
        }
        saveSettings(cfg);
        applyState();
      }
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

    // 分层极简监听：
    // 1. moFrame（挂载在 frame 上，零 subtree）第 0ms 直接驱动 syncLeftWallpaperFast()；
    // 2. moRoot 仅在视图切换新增/移除结构节点时触发低频 syncLayoutMarkers()（流式打字与悬停零触发！）；
    // 3. roCard 仅监听 [data-composer-card] 自身尺寸变化（动画期间跳过，绝不打断侧栏过渡）。
    const rootEl = document.getElementById('root');
    const onResize = () => {
      syncLeftWallpaperFast();
      scheduleComposerSync();
    };
    const moRoot = new MutationObserver((mutations) => {
      let needStruct = false;
      for (const m of mutations) {
        if (m.type === 'attributes') {
          needStruct = true;
          break;
        }
        if (m.addedNodes.length > 0 || m.removedNodes.length > 0) {
          for (const node of m.addedNodes) {
            if (node instanceof HTMLElement && (node.hasAttribute('data-composer-card') || node.hasAttribute('data-composer-seat') || node.hasAttribute('data-rightbar-col') || node.hasAttribute('data-conversation-header-leading') || node.querySelector?.('[data-composer-card], [data-rightbar-col], [data-conversation-header-leading]'))) {
              needStruct = true;
              break;
            }
          }
          if (needStruct) break;
        }
      }
      if (needStruct) scheduleStructuralSync();
    });
    if (rootEl) {
      moRoot.observe(rootEl, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-phase', 'data-global-panel'],
      });
    }
    roCard = typeof ResizeObserver === 'function' ? new ResizeObserver(() => scheduleComposerSync()) : null;

    btnEl.addEventListener('click', onBtnClick);
    panelEl.addEventListener('input', onPanelControl);
    panelEl.addEventListener('change', onPanelControl);
    panelEl.addEventListener('click', onPanelClick);
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });

    applyState();

    return () => {
      if (saveTimer) clearTimeout(saveTimer);
      if (structRaf) cancelAnimationFrame(structRaf);
      if (compRaf) cancelAnimationFrame(compRaf);
      moFrame?.disconnect();
      moRoot.disconnect();
      roCard?.disconnect();
      btnEl.removeEventListener('click', onBtnClick);
      panelEl.removeEventListener('input', onPanelControl);
      panelEl.removeEventListener('change', onPanelControl);
      panelEl.removeEventListener('click', onPanelClick);
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);

      const html = document.documentElement;
      html.removeAttribute('data-ink-relief');
      html.removeAttribute('data-ink-side-blur');
      html.removeAttribute('data-ink-comp-blur');
      for (const k of OPTICAL_VAR_KEYS) html.style.removeProperty(k);
      document.body.classList.remove('ink-relief-active');
      for (const attr of ['data-ink-frame', 'data-ink-sidebar', 'data-ink-center', 'data-ink-main', 'data-ink-conv-header']) {
        for (const el of document.querySelectorAll(`[${attr}]`)) el.removeAttribute(attr);
      }
      for (const id of Object.values(IDS)) document.getElementById(id)?.remove();
    };
  }

  const pluginExports = {
    name: 'ink-relief-dsh-client',
    inject: [],
    apply(ctx) {
      const dispose = mountController();
      ctx.effect(() => dispose, 'ink-relief-dsh: v1.1 split-scroll & liquid glass');
    },
    __test__: {
      VERSION,
      DEFAULTS,
      normalizeSettings,
      buildThemeCss,
      buildUiCss,
      calcOpticalInkOpacity,
      calcSideBlurPx,
    },
  };

  if (globalObj.__ModuleLoader__ && typeof globalObj.__ModuleLoader__.load === 'function') {
    globalObj.__ModuleLoader__.load({
      id: 'ink-relief-dsh',
      factory: () => ({ exports: pluginExports }).exports,
    });
  } else {
    // 供 Node 自动化单测直接挂载检验
    globalObj.__INK_RELIEF_DSH_EXPORTS__ = pluginExports;
  }
})(typeof window !== 'undefined' ? window : globalThis);
