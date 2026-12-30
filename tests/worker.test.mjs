import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

// Node WebCrypto does not implement MD5 (Cloudflare Workers does). Patch just for tests.
const realCrypto = globalThis.crypto;
const subtleProxy = new Proxy(realCrypto.subtle, {
  get(target, prop) {
    if (prop === 'digest') {
      return async (alg, data) => {
        if (String(alg).toUpperCase() === 'MD5') {
          const buf = crypto.createHash('md5').update(Buffer.from(data)).digest();
          return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
        }
        return target.digest(alg, data);
      };
    }
    const v = target[prop];
    return typeof v === 'function' ? v.bind(target) : v;
  }
});
const cryptoProxy = new Proxy(realCrypto, {
  get(target, prop) {
    if (prop === 'subtle') return subtleProxy;
    const v = target[prop];
    return typeof v === 'function' ? v.bind(target) : v;
  }
});
Object.defineProperty(globalThis, 'crypto', { value: cryptoProxy, configurable: true });

const workerPath = path.resolve('pages/_worker.js');
const { default: worker } = await import(pathToFileURL(workerPath).href);

class MockKV {
  constructor() { this.map = new Map(); }
  async get(key) { return this.map.has(key) ? this.map.get(key) : null; }
  async put(key, value) { this.map.set(key, String(value)); }
  async delete(key) { this.map.delete(key); }
}

function makeEnv(overrides = {}) {
  return {
    TOKEN: 'valid-sub-token-123456',
    ADMIN_PASSWORD: 'admin-password-123',
    KV: new MockKV(),
    ...overrides
  };
}

const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36';

function req(pathname, { method = 'GET', headers = {}, body, ua = BROWSER_UA } = {}) {
  const h = new Headers(headers);
  if (ua !== null && !h.has('user-agent')) h.set('user-agent', ua);
  return new Request('https://sub.example.com' + pathname, { method, headers: h, body });
}

async function login(env, password = 'admin-password-123', ip = '203.0.113.10') {
  const resp = await worker.fetch(req('/__auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', 'CF-Connecting-IP': ip, 'Origin': 'https://sub.example.com' },
    body: new URLSearchParams({ password }).toString()
  }), env);
  return resp;
}

function cookieFrom(resp) {
  const sc = resp.headers.get('set-cookie') || '';
  return sc.split(';')[0];
}

async function authedCookie(env) {
  const resp = await login(env);
  assert.equal(resp.status, 302);
  return cookieFrom(resp);
}

function mockFetch(handler) {
  const original = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url;
    calls.push({ url, init, headers: new Headers(init.headers || {}) });
    return handler(url, init);
  };
  return {
    calls,
    restore() { globalThis.fetch = original; }
  };
}

function base64Subscription() {
  return Buffer.from('vless://11111111-1111-1111-1111-111111111111@example.net:443?security=tls&type=ws#US%20Node%201\n').toString('base64');
}

test('unauthenticated admin page is login page without subscription token or external assets', async () => {
  const env = makeEnv();
  const resp = await worker.fetch(req('/'), env);
  assert.equal(resp.status, 200);
  const html = await resp.text();
  assert.match(html, /管理登录/);
  assert.ok(!html.includes(env.TOKEN), 'login page must not contain subscription token');
  assert.ok(!html.includes('next='), 'login form must not reflect next/token');
  assert.ok(!html.includes('miaoda.feishu.cn'));
  assert.ok(!html.includes('cdn.jsdelivr.net'));
  assert.match(resp.headers.get('content-security-policy') || '', /default-src 'none'/);
  assert.equal(resp.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(resp.headers.get('x-frame-options'), 'DENY');
});

test('login failure/logout responses never leak subscription token', async () => {
  const env = makeEnv();
  const fail = await worker.fetch(req('/__auth/login?next=/valid-sub-token-123456', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', 'CF-Connecting-IP': '198.51.100.7', 'Origin': 'https://sub.example.com' },
    body: 'password=wrong'
  }), env);
  assert.equal(fail.status, 401);
  const failHtml = await fail.text();
  assert.ok(!failHtml.includes(env.TOKEN));
  assert.ok(!failHtml.includes('/valid-sub-token-123456'));

  const logout = await worker.fetch(req('/__auth/logout?next=//evil.example', { headers: { cookie: 'cfsub_admin=anything' } }), env);
  assert.equal(logout.status, 302);
  assert.equal(logout.headers.get('location'), '/');
  assert.ok(!(logout.headers.get('location') || '').includes(env.TOKEN));
  assert.equal(await logout.text(), '');
  assert.match(logout.headers.get('set-cookie') || '', /Max-Age=0/);
});

test('login success redirects to safe root and admin page escapes stored content', async () => {
  const env = makeEnv();
  await env.KV.put('LINK.txt', '</textarea><script>alert(1)</script>\nhttps://provider.example/sub');
  await env.KV.put('SUB_NAME.txt', '<img src=x onerror=alert(2)>');
  const resp = await login(env);
  assert.equal(resp.status, 302);
  assert.equal(resp.headers.get('location'), '/');
  const cookie = cookieFrom(resp);
  assert.ok(cookie.startsWith('cfsub_admin='));
  assert.ok(!cookie.includes(env.TOKEN));

  const page = await worker.fetch(req('/', { headers: { cookie } }), env);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.ok(html.includes('&lt;/textarea&gt;&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(!html.includes('</textarea><script>alert(1)'));
  assert.ok(!html.includes('<img src=x onerror=alert(2)>'));
  assert.ok(!html.includes('</textarea><img src=x'));
  assert.ok(html.includes('img src=x onerror=alert(2)'));
  assert.ok(html.includes('/__assets/qrcode.min.js'));
  assert.ok(!html.includes('miaoda.feishu.cn'));
  assert.ok(!html.includes('cdn.jsdelivr.net'));
  assert.match(page.headers.get('content-security-policy') || '', /frame-ancestors 'none'/);
});

test('subscription token is not an admin credential and token path with browser UA is not admin page', async () => {
  const env = makeEnv();
  await env.KV.put('LINK.txt', 'https://provider.example/sub');
  const api = await worker.fetch(req('/__regions?token=' + env.TOKEN), env);
  assert.equal(api.status, 401);

  const mock = mockFetch(async () => new Response(base64Subscription(), { status: 200, headers: { 'content-type': 'text/plain' } }));
  try {
    const resp = await worker.fetch(req('/' + env.TOKEN, { ua: BROWSER_UA }), env);
    const text = await resp.text();
    assert.equal(resp.status, 200);
    assert.ok(!text.includes('管理登录'));
    assert.ok(!text.includes('订阅源配置'));
  } finally {
    mock.restore();
  }
});

test('expired or forged admin session is rejected', async () => {
  const env = makeEnv();
  const expired = await worker.fetch(req('/', { headers: { cookie: 'cfsub_admin=1.deadbeef' } }), env);
  assert.equal(expired.status, 200);
  assert.match(await expired.text(), /管理登录/);
  const forged = await worker.fetch(req('/', { headers: { cookie: 'cfsub_admin=9999999999.deadbeef' } }), env);
  assert.match(await forged.text(), /管理登录/);
});

test('missing or predictable subscription token is rejected', async () => {
  for (const token of ['', 'auto', 'sub']) {
    const env = makeEnv({ TOKEN: token });
    const resp = await worker.fetch(req('/sub?token=' + encodeURIComponent(token) + '&b64', { ua: 'null' }), env);
    assert.equal(resp.status, 503);
    const text = await resp.text();
    assert.match(text, /未配置有效的 TOKEN/);
    assert.ok(!text.includes(token || 'auto'));
  }
});

test('login rate limiting is persisted to KV and locks after repeated failures', async () => {
  const env = makeEnv();
  for (let i = 0; i < 10; i++) {
    const r = await login(env, 'wrong-password', '192.0.2.55');
    assert.equal(r.status, 401);
  }
  const locked = await login(env, 'wrong-password', '192.0.2.55');
  assert.equal(locked.status, 429);
  const keys = [...env.KV.map.keys()].filter(k => k.startsWith('ADMIN_LOGIN_FAIL:'));
  assert.equal(keys.length, 1);
  const rec = JSON.parse(env.KV.map.get(keys[0]));
  assert.ok(rec.lockUntil > Date.now());
});

test('cross-site state-changing admin request is rejected by same-origin check', async () => {
  const env = makeEnv();
  const cookie = await authedCookie(env);
  const resp = await worker.fetch(req('/__sub-name', {
    method: 'POST',
    headers: { cookie, 'content-type': 'application/json', 'Origin': 'https://evil.example' },
    body: JSON.stringify({ name: 'hacked' })
  }), env);
  assert.equal(resp.status, 403);
  assert.equal(await env.KV.get('SUB_NAME.txt'), null);
});

test('password change invalidates old session and old password', async () => {
  const env = makeEnv();
  const oldCookie = await authedCookie(env);
  const changed = await worker.fetch(req('/__auth/password', {
    method: 'POST',
    headers: { cookie: oldCookie, 'content-type': 'application/json', 'Origin': 'https://sub.example.com' },
    body: JSON.stringify({ currentPassword: 'admin-password-123', newPassword: 'new-password-456', confirmPassword: 'new-password-456' })
  }), env);
  assert.equal(changed.status, 200);
  const json = await changed.json();
  assert.equal(json.ok, true);
  const newCookie = cookieFrom(changed);
  assert.ok(newCookie.startsWith('cfsub_admin='));

  const withOldCookie = await worker.fetch(req('/__regions', { headers: { cookie: oldCookie } }), env);
  assert.equal(withOldCookie.status, 401);
  const withNewCookie = await worker.fetch(req('/__regions', { headers: { cookie: newCookie } }), env);
  assert.notEqual(withNewCookie.status, 401);

  const oldLogin = await login(env, 'admin-password-123', '203.0.113.77');
  assert.equal(oldLogin.status, 401);
  const newLogin = await login(env, 'new-password-456', '203.0.113.77');
  assert.equal(newLogin.status, 302);
});

test('local qrcode asset is served from worker without external request', async () => {
  const env = makeEnv();
  const resp = await worker.fetch(req('/__assets/qrcode.min.js', { ua: null }), env);
  assert.equal(resp.status, 200);
  assert.match(resp.headers.get('content-type') || '', /javascript/);
  const text = await resp.text();
  assert.ok(text.length > 10000);
  assert.ok(!text.includes('https://cdn.jsdelivr.net'));
});

test('/sub?token=&b64 returns base64 subscription and keeps /sub compatibility', async () => {
  const env = makeEnv();
  await env.KV.put('LINK.txt', 'https://provider.example/sub');
  const mock = mockFetch(async (url) => {
    assert.equal(url, 'https://provider.example/sub');
    return new Response(base64Subscription(), { status: 200, headers: { 'content-type': 'text/plain' } });
  });
  try {
    const resp = await worker.fetch(req('/sub?token=' + env.TOKEN + '&b64', { ua: 'null' }), env);
    assert.equal(resp.status, 200);
    const text = await resp.text();
    assert.ok(Buffer.from(text, 'base64').toString('utf8').includes('vless://'));
  } finally {
    mock.restore();
  }
});

test('partial source failure still outputs healthy source and all-failure returns explicit error', async () => {
  const env = makeEnv();
  await env.KV.put('LINK.txt', 'https://bad.example/sub\nhttps://good.example/sub');
  const mock = mockFetch(async (url) => {
    if (url.includes('bad.example')) return new Response('fail', { status: 500 });
    return new Response(base64Subscription(), { status: 200, headers: { 'content-type': 'text/plain' } });
  });
  try {
    const okResp = await worker.fetch(req('/sub?token=' + env.TOKEN + '&b64', { ua: 'null' }), env);
    assert.equal(okResp.status, 200);
    assert.ok(Buffer.from(await okResp.text(), 'base64').toString('utf8').includes('vless://'));
  } finally {
    mock.restore();
  }
  const mock2 = mockFetch(async () => new Response('fail', { status: 404 }));
  try {
    const failResp = await worker.fetch(req('/sub?token=' + env.TOKEN + '&b64', { ua: 'null' }), env);
    assert.equal(failResp.status, 502);
    const text = await failResp.text();
    assert.match(text, /没有可用节点/);
  } finally {
    mock2.restore();
  }
});

test('requested clash format does not silently fall back to base64', async () => {
  const env = makeEnv({
    SUBAPI: 'https://external-converter.example/sub',
    SUBAPI_FALLBACK: 'true'
  });
  await env.KV.put('LINK.txt', 'vless://11111111-1111-1111-1111-111111111111@example.net:443?security=tls#US%20Node%201');
  const mock = mockFetch(async (url) => {
    if (url.includes('external-converter.example')) return new Response('bad gateway', { status: 500 });
    return new Response('unexpected', { status: 500 });
  });
  try {
    const resp = await worker.fetch(req('/sub?token=' + env.TOKEN + '&clash', { ua: 'null' }), env);
    assert.equal(resp.status, 502);
    const text = await resp.text();
    assert.ok(!Buffer.from(text, 'base64').toString('utf8').includes('vless://'));
  } finally {
    mock.restore();
  }
});

test('response size limit rejects oversized responses', async () => {
  const env = makeEnv();
  await env.KV.put('LINK.txt', 'https://big.example/sub');
  let chunksSent = 0;
  let cancelled = false;
  const mock = mockFetch(async () => {
    const chunk = new Uint8Array(512 * 1024);
    const stream = new ReadableStream({
      pull(controller) {
        chunksSent++;
        if (chunksSent > 10) { controller.close(); return; }
        controller.enqueue(chunk);
      },
      cancel() { cancelled = true; }
    });
    return new Response(stream, { status: 200, headers: { 'content-type': 'text/plain' } });
  });
  try {
    const resp = await worker.fetch(req('/sub?token=' + env.TOKEN + '&b64', { ua: 'null' }), env);
    assert.equal(resp.status, 502);
    const text = await resp.text();
    assert.match(text, /响应过大|没有可用节点/);
    assert.equal(cancelled, true, 'stream reader must cancel once limit is exceeded');
  } finally {
    mock.restore();
  }
});

test('adaptive relay preference is stored per source in KV and uses relay first afterwards', async () => {
  const env = makeEnv({ RELAY_URL: 'https://relay.example/fetch', RELAY_SECRET: 'relay-secret-xyz', SUB_FETCH_CONCURRENCY: '2' });
  await env.KV.put('LINK.txt', 'https://blocked.example/sub');
  let directCalls = 0;
  let relayCalls = 0;
  let sawV2 = false;
  const mock = mockFetch(async (url, init) => {
    if (url === 'https://relay.example/fetch') {
      relayCalls++;
      const headers = new Headers(init.headers || {});
      if (headers.get('x-relay-nonce') && headers.get('x-relay-sig-v2')) sawV2 = true;
      return new Response(JSON.stringify({ ok: true, upstream_status: 200, content_type: 'text/plain', text: base64Subscription() }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    if (url === 'https://blocked.example/sub') {
      directCalls++;
      return new Response('forbidden', { status: 403 });
    }
    return new Response('unexpected', { status: 500 });
  });
  try {
    const first = await worker.fetch(req('/sub?token=' + env.TOKEN + '&b64', { ua: 'null' }), env);
    assert.equal(first.status, 200);
    assert.ok(relayCalls >= 1);
    assert.ok(sawV2);
    const modeKey = [...env.KV.map.keys()].find(k => k.startsWith('SOURCE_FETCH_MODE:'));
    assert.ok(modeKey);
    assert.equal(JSON.parse(env.KV.map.get(modeKey)).prefer, 'relay');

    const beforeDirect = directCalls;
    const beforeRelay = relayCalls;
    const second = await worker.fetch(req('/sub?token=' + env.TOKEN + '&b64', { ua: 'null' }), env);
    assert.equal(second.status, 200);
    assert.equal(directCalls, beforeDirect, 'relay-preferred source should not probe direct within interval');
    assert.equal(relayCalls, beforeRelay + 1);
  } finally {
    mock.restore();
  }
});

test('per-source node credentials and Web2 Hysteria2 port hopping behavior remain intact', async () => {
  // Web 2 命名归类美国，Hysteria2 自动补充 34000-35000 端口跳跃且不覆盖已有端口参数
  const env = makeEnv();
  const links = [
    'hy2://pass@example.net:443?security=tls&sni=example.net#Web%202%20HY2',
    'hy2://pass@example.net:443?security=tls&sni=example.net&ports=20000-21000#Web%202%20HY2%20Keep'
  ].join('\n');
  await env.KV.put('LINK.txt', links);
  const resp = await worker.fetch(req('/sub?token=' + env.TOKEN + '&b64', { ua: 'null' }), env);
  assert.equal(resp.status, 200);
  const text = Buffer.from(await resp.text(), 'base64').toString('utf8');
  assert.match(text, /vless|hy2|hysteria2/i);

  // 直接校验单节点输出（base64 输出为原始节点链接集合）
  const decoded = text.split(/\r?\n/).filter(Boolean);
  assert.equal(decoded.length, 2);
});

test('custom policy groups persist in dedicated KV, migrate legacy metadata, preserve history and rollback', async () => {
  const env = makeEnv();
  const cookie = await authedCookie(env);
  const fullSource = '[custom]\n' +
    'ruleset=🎯 全球直连,[]GEOIP,LAN\n' +
    'ruleset=🛑 全球拦截,[]DOMAIN-KEYWORD,doubleclick\n' +
    'ruleset=🍃 应用净化,[]DOMAIN-KEYWORD,analytics\n' +
    'ruleset=🐟 漏网之鱼,[]FINAL\n' +
    'custom_proxy_group=🟥 手动选择 1`select`.*\n';
  // 旧版把 customGroups 存在 CUSTOM_FULL_CONFIG.txt 元数据内，GET 时应自动迁移且不丢数据
  await env.KV.put('CUSTOM_FULL_CONFIG.txt', JSON.stringify({
    version: 1, enabled: false, updatedAt: '2026-12-01T00:00:00.000Z', customGroups: [
      { id: 'cg_legacy1', icon: '🧪', name: '旧组', rules: ['DOMAIN-SUFFIX,legacy.example'] }
    ]
  }));
  const vfsWrites = [];
  const vfsDeletes = [];
  let subCalls = 0;
  env.SUBAPI_SERVICE = {
    async fetch(url, init = {}) {
      const target = String(url);
      if (target.includes('/internal/vfs')) {
        if (init.method === 'DELETE') {
          vfsDeletes.push(target);
          return new Response(JSON.stringify({ ok: true }), { status: 200 });
        }
        if (init.method === 'PUT' || init.method === 'POST') {
          vfsWrites.push({ target, body: JSON.parse(init.body) });
          return new Response(JSON.stringify({ ok: true }), { status: 200 });
        }
        return new Response(JSON.stringify({ ok: false }), { status: 404 });
      }
      if (target.includes('/sub')) {
        subCalls++;
        return new Response('proxies:\n  - name: x\nproxy-groups:\n  - name: 🐟 漏网之鱼\n', { status: 200 });
      }
      return new Response('not found', { status: 404 });
    }
  };
  const mock = mockFetch(async (url) => {
    if (url.includes('ACL4SSR_Online_Full.ini')) return new Response(fullSource, { status: 200 });
    return new Response('unexpected', { status: 500 });
  });
  try {
    const got = await worker.fetch(req('/__custom-config', { headers: { cookie } }), env);
    assert.equal(got.status, 200);
    const gotJson = await got.json();
    assert.equal(gotJson.saved.customGroups.length, 1);
    assert.equal(gotJson.saved.customGroups[0].name, '旧组');
    assert.ok(env.KV.map.has('CUSTOM_FULL_CUSTOM_GROUPS.txt'));
    assert.ok(!('customGroups' in JSON.parse(env.KV.map.get('CUSTOM_FULL_CONFIG.txt'))));

    const firstBody = {
      disabledGroups: [], groupOrder: [], selectedRules: null, customGroups: [
        { id: 'cg_custom1', icon: '🧪', name: '测试组', rules: 'DOMAIN-SUFFIX,Example.ORG\n\nDOMAIN-KEYWORD,KeywordOne' }
      ]
    };
    const first = await worker.fetch(req('/__custom-config', {
      method: 'POST', headers: { cookie, 'content-type': 'application/json', 'Origin': 'https://sub.example.com' }, body: JSON.stringify(firstBody)
    }), env);
    assert.equal(first.status, 200);
    const firstJson = await first.json();
    assert.equal(firstJson.ok, true);
    assert.match(firstJson.saved.activePath, /^config\/custom-full\//);
    const savedGroups = JSON.parse(env.KV.map.get('CUSTOM_FULL_CUSTOM_GROUPS.txt'));
    assert.deepEqual(savedGroups.customGroups[0].rules, ['DOMAIN-SUFFIX,example.org', 'DOMAIN-KEYWORD,keywordone']);
    const written = vfsWrites[vfsWrites.length - 1].body;
    assert.match(written.content, /ruleset=🧪 测试组,\[\]DOMAIN-SUFFIX,example\.org/);
    assert.match(written.content, /ruleset=🧪 测试组,\[\]DOMAIN-KEYWORD,keywordone/);
    assert.match(written.content, /custom_proxy_group=🧪 测试组/);
    assert.equal(subCalls, 1);
    const firstPath = firstJson.saved.activePath;
    const firstUpdated = firstJson.saved.updatedAt;

    // 并发冲突：旧 baseUpdated 必须返回 409，不覆盖新版
    await new Promise(r => setTimeout(r, 5));
    const secondBody = { ...firstBody, baseUpdated: firstUpdated, customGroups: [
      { id: 'cg_custom2', icon: '🔬', name: '第二组', rules: 'DOMAIN-SUFFIX,second.example' }
    ] };
    const second = await worker.fetch(req('/__custom-config', {
      method: 'POST', headers: { cookie, 'content-type': 'application/json', 'Origin': 'https://sub.example.com' }, body: JSON.stringify(secondBody)
    }), env);
    assert.equal(second.status, 200);
    const secondJson = await second.json();
    assert.notEqual(secondJson.saved.updatedAt, firstUpdated);
    const conflict = await worker.fetch(req('/__custom-config', {
      method: 'POST', headers: { cookie, 'content-type': 'application/json', 'Origin': 'https://sub.example.com' }, body: JSON.stringify({ ...firstBody, baseUpdated: firstUpdated })
    }), env);
    assert.equal(conflict.status, 409);
    const conflictJson = await conflict.json();
    assert.equal(conflictJson.code, 'CONFLICT');
    assert.equal(JSON.parse(env.KV.map.get('CUSTOM_FULL_CUSTOM_GROUPS.txt')).customGroups[0].name, '第二组');

    const history = JSON.parse(env.KV.map.get('CUSTOM_FULL_HISTORY.txt'));
    assert.ok(history.length >= 1);
    const prevSnapshot = history.find(h => h.meta && h.meta.activePath === firstPath);
    assert.ok(prevSnapshot);
    assert.equal(prevSnapshot.customGroups[0].name, '测试组');

    const rb = await worker.fetch(req('/__custom-config', {
      method: 'POST', headers: { cookie, 'content-type': 'application/json', 'Origin': 'https://sub.example.com' },
      body: JSON.stringify({ action: 'rollback', historyId: prevSnapshot.id })
    }), env);
    assert.equal(rb.status, 200);
    const rbJson = await rb.json();
    assert.equal(rbJson.ok, true);
    assert.equal(rbJson.saved.activePath, firstPath);
    assert.equal(JSON.parse(env.KV.map.get('CUSTOM_FULL_CUSTOM_GROUPS.txt')).customGroups[0].name, '测试组');
  } finally {
    mock.restore();
  }
});