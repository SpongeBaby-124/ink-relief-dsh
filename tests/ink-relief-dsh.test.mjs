import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function loadClientModule() {
  const src = fs.readFileSync(path.join(ROOT, 'plugin', 'client.js'), 'utf8');
  const sandbox = {
    globalThis: null,
    console,
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(src, sandbox, { filename: 'plugin/client.js' });
  assert.ok(sandbox.__INK_RELIEF_DSH_EXPORTS__, '应导出客户端插件模块供测试');
  return sandbox.__INK_RELIEF_DSH_EXPORTS__;
}

test('资产与打包清单完整：含双层花笺、24 帧飞鹤、山水画卷与 180px 位图图标', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.name, 'ink-relief-dsh');
  assert.equal(pkg.version, '1.1.0');
  assert.ok(pkg.dsh?.bundle?.patch, '必须声明 dsh.bundle.patch 以通过 awesome-dsh-plugin 门禁');

  const requiredAssets = [
    'assets/ink-relief-chat.jpg',
    'assets/ink-cranes-layer.svg',
    'assets/composer-stationery.webp',
    'assets/composer-stationery-optical.webp',
    'assets/icon.png',
    'assets/logo.svg',
  ];
  for (const rel of requiredAssets) {
    assert.ok(pkg.files.includes(rel), `package.json files 缺少 ${rel}`);
    const stat = fs.statSync(path.join(ROOT, rel));
    assert.ok(stat.size > 1000, `${rel} 文件大小异常`);
  }
});

test('配置归一化：安全钳位参数并默认零色偏原生 GPU 模式', () => {
  const mod = loadClientModule();
  const { DEFAULTS, normalizeSettings } = mod.__test__;
  assert.equal(DEFAULTS.glassMode, 'liquid');
  assert.equal(DEFAULTS.refractionScale, 0);
  assert.equal(DEFAULTS.saturationPct, 118);
  assert.equal(DEFAULTS.blur, 13);
  assert.equal(DEFAULTS.composerBlur, 12);

  const clamped = normalizeSettings({
    glassMode: 'invalid',
    blur: 999,
    composerBlur: -5,
    refractionScale: 99,
    sidebarAlpha: 1,
    popupAlpha: 999,
    composerAlpha: 0,
  });
  assert.equal(clamped.glassMode, 'liquid');
  assert.equal(clamped.blur, 36);
  assert.equal(clamped.composerBlur, 0);
  assert.equal(clamped.refractionScale, 24);
  assert.equal(clamped.sidebarAlpha, 10);
  assert.equal(clamped.popupAlpha, 92);
  assert.equal(clamped.composerAlpha, 4);
});

test('CSS 架构防回归：独立分卷舞台、不抢占 Windows 标题栏 ::before 高度、同宣零色差与双模糊解耦', () => {
  const mod = loadClientModule();
  const { buildThemeCss } = mod.__test__;
  const css = buildThemeCss({});

  // 1. 独立分卷舞台（绝不把全屏壁纸挂在 .pI_x6G_frame::before 上）
  assert.match(css, /#__ink-relief-stage__/);
  assert.match(css, /#__ink-relief-bg-left__/);
  assert.match(css, /#__ink-relief-bg-right__/);
  assert.match(css, /#__ink-relief-cranes__/);
  assert.doesNotMatch(css, /\.pI_x6G_frame::before\s*\{[^}]*ink-relief-chat\.jpg/);

  // 2. Windows 桌面端仅清透背景，绝不篡改顶栏拖拽条 height
  assert.match(css, /html\[data-windows-titlebar\].*::before\s*\{\s*background:\s*transparent\s*!important;\s*\}/);

  // 3. 宣纸不动点零色差标定（左 c=0.72 b=1.16 / 右 c=0.82 b=1.10 + 同源 rgba(252, 253, 247)）
  assert.match(css, /contrast\(0\.72\)\s+brightness\(1\.16\)/);
  assert.match(css, /contrast\(0\.82\)\s+brightness\(1\.10\)/);
  assert.match(css, /rgba\(252,\s*253,\s*247,/);

  // 4. 双层同骨架光学花笺
  assert.match(css, /\/ink-relief\/composer-stationery\.webp/);
  assert.match(css, /\/ink-relief\/composer-stationery-optical\.webp/);

  // 5. dsh-market 透明底契约与全令牌
  assert.match(css, /--dshm-sticky-bg:/);
  assert.match(css, /--dshm-stuck-bg:/);
  assert.match(css, /\[data-dshm-stuck="true"\]/);

  // 6. 双模糊滑块独立性验证：侧边栏 20px 时，输入框/弹窗 0px 应仅关输入框与弹窗模糊
  const splitCss = buildThemeCss({ blur: 20, composerBlur: 0 });
  assert.match(splitCss, /--ink-side-blur:\s*18px/);
  assert.match(splitCss, /--ink-composer-blur:\s*0px/);
  assert.match(splitCss, /--ink-stationery-optical-opacity:\s*0;/);
  assert.match(splitCss, /html\[data-ink-side-blur="zero"\]/);
  assert.match(splitCss, /html\[data-ink-comp-blur="zero"\]/);

  // 7. 动画丝滑防卡顿：动画期收紧跨栏阴影且不跳变 padding-left 引发二次整页重排
  assert.match(css, /\[data-animating\].*box-shadow:\s*none\s*!important/s);
  assert.doesNotMatch(css, /clamp\(44px,\s*11vw,\s*148px\)/);

  // 8. 无水平硬切分界线：飞鹤层全屏不拦腰截断 58%，且隐去左栏底部 scrollFade 渐隐白条
  assert.doesNotMatch(css, /#__ink-relief-cranes__[\s\S]{0,200}height:\s*58%/);
  assert.match(css, /\[data-sidebar-scrollport\]\s*\+\s*span\[aria-hidden="true"\]/);

  // 9. 严禁 body.ink-relief-active 重复声明 --ink-side-blur / --ink-composer-blur 遮蔽 html 实时变量！
  const bodyBlock = css.match(/body\.ink-relief-active\s*\{[\s\S]*?\}/);
  assert.ok(bodyBlock, '应存在 body.ink-relief-active 规则块');
  assert.doesNotMatch(bodyBlock[0], /--ink-side-blur:/);
  assert.doesNotMatch(bodyBlock[0], /--ink-composer-blur:/);
  assert.doesNotMatch(bodyBlock[0], /--ink-stationery-optical-opacity:/);
  assert.match(css, /rgba\(252,\s*253,\s*247,\s*var\(--ink-side-mid-a\)\)/);
  assert.match(css, /rgba\(254,\s*254,\s*252,\s*var\(--ink-comp-top-a\)\)/);
});

test('Host 路由：安全响应全部静态资源并拒绝目录穿越', async () => {
  const hostMod = await import('../plugin/index.js');
  let registered = null;
  hostMod.apply({
    effect(fn) {
      fn();
    },
    webServer: {
      register(entry) {
        registered = entry;
      },
    },
  });
  assert.ok(registered && registered.path === '/ink-relief');

  const invoke = (url, method = 'GET') =>
    new Promise((resolve) => {
      const state = { status: 0, headers: {}, chunks: [] };
      const res = {
        writeHead(status, headers) {
          state.status = status;
          state.headers = headers;
        },
        end(body) {
          if (body) state.chunks.push(Buffer.from(body));
          resolve({ ...state, body: Buffer.concat(state.chunks) });
        },
      };
      registered.handler({ method, url }, res);
    });

  const opt = await invoke('/ink-relief/composer-stationery-optical.webp');
  assert.equal(opt.status, 200);
  assert.equal(opt.headers['content-type'], 'image/webp');
  assert.ok(opt.body.byteLength > 10000);

  const icon = await invoke('/ink-relief/icon.png');
  assert.equal(icon.status, 200);
  assert.equal(icon.headers['content-type'], 'image/png');

  const traversalNormalized = await invoke('/ink-relief/../package.json');
  assert.equal(traversalNormalized.status, 404);

  const traversalEncoded = await invoke('/ink-relief/..%2fpackage.json');
  assert.equal(traversalEncoded.status, 403);
});
