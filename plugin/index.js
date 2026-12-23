/**
 * Ink Relief · 墨岚琉璃 — DeepSeek Harness Host 端插件
 *
 * 职责：在本地 Web 服务（及 Electron / Tauri 桌面端转发层）挂载 `/ink-relief/*` 静态资源前缀，
 * 安全提供 3D 水墨山水底图、24 帧透明飞鹤动画 SVG、双层宋式花笺 WebP（视觉原画 + 光学底片）与方章图标，
 * 全程零外部依赖、不修改 DSH 任何一行源码。
 */
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const name = 'ink-relief-dsh';
export const inject = ['webServer'];

const ROUTE_PREFIX = '/ink-relief';
const ASSET_ROOT = resolve(fileURLToPath(new URL('../assets/', import.meta.url)));

const MIME_TYPES = Object.freeze({
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
});

/**
 * 输出带标准安全响应头的空响应体。
 */
function finish(res, status, headers = {}) {
  res.writeHead(status, {
    'cache-control': 'no-cache',
    'x-content-type-options': 'nosniff',
    ...headers,
  });
  res.end();
}

/**
 * 处理 `/ink-relief/*` 静态视觉资产请求，防目录穿越并设置合理缓存。
 */
async function serveAsset(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    finish(res, 405, { allow: 'GET, HEAD' });
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url ?? ROUTE_PREFIX, 'http://dsh.local').pathname);
  } catch {
    finish(res, 400);
    return;
  }

  const rel = pathname.startsWith(`${ROUTE_PREFIX}/`)
    ? pathname.slice(`${ROUTE_PREFIX}/`.length)
    : '';
  if (!rel || rel.includes('\0')) {
    finish(res, 404);
    return;
  }

  const target = resolve(ASSET_ROOT, rel);
  if (target !== ASSET_ROOT && !target.startsWith(`${ASSET_ROOT}${sep}`)) {
    finish(res, 403);
    return;
  }

  try {
    const body = await readFile(target);
    res.writeHead(200, {
      'cache-control': 'public, max-age=300',
      'content-length': String(body.byteLength),
      'content-type': MIME_TYPES[extname(target).toLowerCase()] ?? 'application/octet-stream',
      'x-content-type-options': 'nosniff',
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && (err.code === 'ENOENT' || err.code === 'EISDIR')) {
      finish(res, 404);
      return;
    }
    throw err;
  }
}

/**
 * 注册 Host 静态资源路由，插件卸载或热重载时自动注销。
 */
export function apply(ctx) {
  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'prefix',
        path: ROUTE_PREFIX,
        handler: serveAsset,
      }),
    'ink-relief-dsh: static ink assets route'
  );
}
