/* 《今天去哪耍》伺服器版 — Node 20+，無外部依賴。
   遊戲規則沿用 js/office.js（GM=第一位團員、邀請碼、公告、獎勵信、boost/threat、停權、備份/還原）。
   環境變數：
     PORT      監聽埠（雲端平台自動提供，預設 8787）
     HOST      監聽位址（預設 0.0.0.0，雲端部署需要）
     DATA_DIR  存檔目錄（預設 ./data-server；付費持久磁碟請指向掛載路徑）
     GM_CODE   GM 認領碼（強烈建議設定一組夠長的隨機字串；未設定時自動產生 owner.key 並印在啟動 log）
     GM_NAME   GM 初始暱稱（預設「團長」，進遊戲後可改名）
*/
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { resolve, dirname, join, extname, normalize } from 'node:path';
import {
  readFileSync as read, writeFileSync as write, mkdirSync as mkdir,
  renameSync as rename, existsSync as exists, statSync, copyFileSync,
} from 'node:fs';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const require = createRequire(import.meta.url);
const O = require('./js/office.js');
const root = dirname(fileURLToPath(import.meta.url));

const PORT = Number(process.env.PORT) || 8787;
const HOST = process.env.HOST || '0.0.0.0';
const DATA_DIR = resolve(root, process.env.DATA_DIR || './data-server');
const GM_CODE = (process.env.GM_CODE || '').trim();
const GM_NAME = (process.env.GM_NAME || '團長').trim().slice(0, 10) || '團長';

const token = () => randomBytes(32).toString('hex'); // 64 hex，符合前端個人登入碼格式
const uid = (key) => createHash('sha256').update(key).digest('hex');
const safeEq = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

/* ---------- 存檔（原子寫入 + .bak 備份） ---------- */
mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
const roomFile = join(DATA_DIR, 'room.json');
const accountsFile = join(DATA_DIR, 'accounts.json');

function loadJson(file, fallback) {
  for (const f of [file, file + '.bak']) {
    if (!exists(f)) continue;
    try { return JSON.parse(read(f, 'utf8')); }
    catch { console.error(`[server] ${f} 損壞，嘗試備份檔`); }
  }
  return fallback;
}
function saveJson(file, data) {
  const tmp = file + '.tmp';
  write(tmp, JSON.stringify(data), { mode: 0o600, flush: true });
  if (exists(file)) { try { copyFileSync(file, file + '.bak'); } catch {} }
  rename(tmp, file);
}

let room = loadJson(roomFile, null) || O.fresh();
let accounts = loadJson(accountsFile, {}); // { 暱稱: {salt, hash, key} } 通行字登入用

/* ---------- GM（第一位團員） ---------- */
// GM_CODE 設定時，GM 身分由它衍生；未設定時產生 owner.key 存 DATA_DIR 並印在 log。
let ownerKey;
if (GM_CODE) {
  ownerKey = uid('todaytrip-gm:' + GM_CODE);
} else {
  const keyFile = join(DATA_DIR, 'owner.key');
  if (!exists(keyFile)) {
    if (room.users.length) throw Error('缺少原本的 owner.key，請先還原備份，或設定 GM_CODE');
    write(keyFile, token(), { mode: 0o600, flag: 'wx' });
  }
  ownerKey = read(keyFile, 'utf8').trim();
}
if (!room.users.length) {
  O.operate(room, uid(ownerKey), { kind: 'init' });
  room.users[0].name = GM_NAME;
  saveJson(roomFile, room);
  console.log('[server] 已建立旅行團，GM 暱稱：' + GM_NAME);
}
if (room.users[0].id !== uid(ownerKey)) {
  throw Error('GM 認領碼與房間資料不符：GM_CODE 是否改過？請改回原本的 GM_CODE，或清空 DATA_DIR 重新開始（會刪掉所有存檔）');
}
if (!GM_CODE) console.log('[server] GM 個人登入碼（僅限自己保管，勿分享）：\n' + ownerKey);

/* ---------- 帳號（暱稱 + 通行字） ---------- */
const hashPass = (pass, salt) => scryptSync(pass, salt, 32).toString('hex');
function setAccount(name, pass, key) {
  const salt = randomBytes(16).toString('hex');
  accounts[name] = { salt, hash: hashPass(pass, salt), key };
  saveJson(accountsFile, accounts);
}
function checkAccount(name, pass) {
  const a = accounts[name];
  if (!a || typeof pass !== 'string') return null;
  return safeEq(hashPass(pass, a.salt), a.hash) ? a.key : null;
}

/* ---------- 登入失敗限流（防猜通行字/GM_CODE） ---------- */
const fails = new Map(); // ip -> {n, until}
function rateLimited(ip) {
  const f = fails.get(ip);
  return f && f.until > Date.now() && f.n >= 20;
}
function noteFail(ip) {
  const now = Date.now();
  let f = fails.get(ip);
  if (!f || f.until <= now) f = { n: 0, until: now + 10 * 60 * 1000 };
  f.n++; fails.set(ip, f);
}

/* ---------- 核心：處理一個操作 ---------- */
function operateAndSave(key, op) {
  const data = O.copy(room);
  const out = O.operate(data, uid(key), op);
  if (JSON.stringify(room) !== JSON.stringify(data)) { room = data; saveJson(roomFile, room); }
  return out;
}

function handleApi(key, op, ip) {
  if (!op || typeof op.kind !== 'string') throw Error('無效的操作');

  // 通行字登入：暱稱 + 通行字 → 換回個人登入碼
  if (op.kind === 'login') {
    if (rateLimited(ip)) throw Error('登入失敗太多次，請 10 分鐘後再試');
    const name = String(op.name || '').trim(), pass = String(op.pass || '');
    // GM 認領：通行字等於 GM_CODE 即以 GM 身分登入（暱稱可任意填）
    if (GM_CODE && pass && safeEq(pass, GM_CODE)) {
      const out = operateAndSave(ownerKey, { kind: 'init' });
      out.key = ownerKey;
      return out;
    }
    const found = checkAccount(name, pass);
    if (!found) { noteFail(ip); throw Error('暱稱或通行字不正確'); }
    const out = operateAndSave(found, { kind: 'init' });
    if (out.join) { noteFail(ip); throw Error('帳號資料已失效，請聯絡團長'); }
    out.key = found;
    return out;
  }

  // 邀請碼加入：暱稱 + 邀請碼 + 自訂通行字
  if (op.kind === 'join') {
    if (rateLimited(ip)) throw Error('嘗試太多次，請 10 分鐘後再試');
    const name = String(op.name || '').trim(), pass = String(op.pass || '');
    if (pass.length < 4 || pass.length > 64) throw Error('請設定 4～64 字的登入通行字');
    if (accounts[name]) throw Error('這個暱稱有人使用了');
    const newKey = token();
    let out;
    try { out = operateAndSave(newKey, op); }
    catch (e) { noteFail(ip); throw e; }
    if (out.join) { noteFail(ip); throw Error('邀請碼無效、已使用或旅行團已滿'); }
    setAccount(name, pass, newKey);
    out.key = newKey;
    return out;
  }

  // 已登入操作：個人登入碼（或直接填 GM_CODE）
  let authKey = key;
  if (GM_CODE && key && safeEq(key, GM_CODE)) authKey = ownerKey;
  if (!/^[a-f0-9]{64}$/.test(authKey || '')) return { join: true };

  // 設定/更改自己的通行字（GM 也可用，之後以暱稱+通行字登入）
  if (op.kind === 'setpass') {
    const pass = String(op.pass || '');
    if (pass.length < 4 || pass.length > 64) throw Error('請設定 4～64 字的登入通行字');
    const out = operateAndSave(authKey, { kind: 'init' });
    if (out.join) throw Error('個人登入碼錯誤，請確認後重試');
    setAccount(out.me.name, pass, authKey);
    return out;
  }

  const out = operateAndSave(authKey, op);
  if (out.join) {
    if (rateLimited(ip)) throw Error('登入失敗太多次，請 10 分鐘後再試');
    noteFail(ip);
    throw Error('個人登入碼錯誤，請確認後重試');
  }
  return out;
}

/* ---------- 靜態檔：打包單檔優先，否則專案檔 ---------- */
const distFile = [join(root, 'dist', 'index.html'), join(root, 'index.html')].find(f => exists(f)) || join(root, 'dist', 'index.html');
let pageCache = null; // {mtime, body, etag}
function gamePage() {
  if (!exists(distFile)) return null;
  const mtime = statSync(distFile).mtimeMs;
  if (pageCache?.mtime === mtime) return pageCache;
  let html = read(distFile, 'utf8');
  // 伺服器網域開啟時自動連線模式；GitHub Pages 單機版檔案本身不受影響
  html = html.replace('window.PostGuest=true;window.PostMode="offline";',
                      'window.PostGuest=false;window.PostMode="portable";');
  const body = Buffer.from(html);
  pageCache = { mtime, body, etag: '"' + createHash('sha256').update(body).digest('hex').slice(0, 32) + '"' };
  return pageCache;
}
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff': 'font/woff',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
function serveStatic(req, res, pathname) {
  // 只開放遊戲需要的目錄，存檔與伺服器檔案不對外
  const rel = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
  if (!/^(css|js|assets)\//.test(rel) && rel !== 'index.html') return false;
  const file = join(root, rel);
  if (!file.startsWith(root) || !exists(file) || !statSync(file).isFile()) return false;
  let body = read(file);
  if (rel === 'js/boot.js') {
    body = Buffer.from(body.toString('utf8').replace(
      'window.PostGuest=true;window.PostMode="offline";',
      'window.PostGuest=false;window.PostMode="portable";'));
  }
  res.setHeader('Content-Type', MIME[extname(file)] || 'application/octet-stream');
  res.setHeader('Cache-Control', rel.startsWith('assets/') ? 'public, max-age=86400' : 'no-cache');
  res.end(body);
  return true;
}

/* ---------- HTTP ---------- */
const server = http.createServer(async (req, res) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  const url = new URL(req.url, 'http://localhost');
  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || '';

  if (req.method === 'GET' && (url.pathname === '/healthz' || url.pathname === '/health')) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.end(JSON.stringify({ ok: true, users: room.users.length, uptime: Math.round(process.uptime()) }));
  }

  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
    const page = gamePage();
    if (page) {
      if (req.headers['if-none-match'] === page.etag) { res.writeHead(304); return res.end(); }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('ETag', page.etag);
      return res.end(page.body);
    }
    if (serveStatic(req, res, 'index.html')) return;
    res.writeHead(503); return res.end('game not built: run node scripts/pack.mjs');
  }
  if (req.method === 'GET' && serveStatic(req, res, url.pathname.slice(1))) return;

  if (req.method !== 'POST' || url.pathname !== '/api'
      || !req.headers['content-type']?.includes('application/json')
      || req.headers['sec-fetch-site'] === 'cross-site') {
    res.writeHead(404); return res.end('');
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  try {
    let raw = '';
    req.setEncoding('utf8');
    for await (const c of req) { raw += c; if (raw.length > 65536) throw Error('資料過長'); }
    const cookieKey = (req.headers.cookie || '').match(/(?:^|;\s*)post_key=([a-f0-9]{64})/)?.[1];
    const out = handleApi(req.headers['x-post-key'] || cookieKey, JSON.parse(raw), ip);
    const remember = out.key || (out.me ? (req.headers['x-post-key'] || cookieKey) : null);
    if (remember && /^[a-f0-9]{64}$/.test(remember)) {
      res.setHeader('Set-Cookie', `post_key=${remember}; Max-Age=${180*24*3600}; Path=/; HttpOnly; SameSite=Lax; Secure`);
    }
    res.end(JSON.stringify(out));
  } catch (e) {
    res.statusCode = e.message?.startsWith('進度已') ? 409 : 400;
    res.end(JSON.stringify({ error: /[\u3400-\u9fff]/.test(e.message || '') ? e.message : '暫時無法存檔，請稍後再試' }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[server] 《今天去哪耍》伺服器版啟動：http://${HOST}:${PORT}/`);
  console.log(`[server] 存檔目錄：${DATA_DIR}（團員 ${room.users.length} 人）`);
  console.log(GM_CODE
    ? '[server] GM 認領：開啟遊戲 →「已有個人登入碼／GM 登入」→ 暱稱任意、通行字填 GM_CODE，或把 GM_CODE 貼進個人登入碼欄位'
    : '[server] 未設定 GM_CODE：請用上方印出的 GM 個人登入碼登入，並妥善保管 owner.key');
});
