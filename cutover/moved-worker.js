// หน้าแจ้งย้ายระบบ deploy ทับ Worker doc-tracking-system วันสลับไป dev01
// ปิดทางเขียนทุกทางที่ผ่าน Cloudflare (เว็บ, แอป Android, PWA) — ย้อนกลับด้วย `npm run deploy` ที่ราก repo
const NEW_URL = 'http://techdev.hk/doctracking/';
const ALT_URLS = ['http://192.168.10.71/doctracking/', 'http://192.168.20.188/doctracking/'];

// service worker เดิม (public/sw.js) แคชหน้า "/" ไว้ตอบตอนออฟไลน์ ต้องส่งตัวที่ลงทะเบียนออกและล้างแคชแทน
const KILL_SW = `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url);
  })());
});`;

const PAGE = `<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ระบบติดตามเอกสารย้ายแล้ว</title>
<style>
  :root { --page: #eaf4f3; --surface: #ffffff; --text: #1c1c1e; --muted: #5c6a68; --primary-button-bg: #046662; --primary-button-bg-hover: #02514e; }
  @media (prefers-color-scheme: dark) {
    :root { --page: #0f1918; --surface: #182524; --text: #f5f5f7; --muted: #9aa5a3; --primary-button-bg: #0a6f6a; --primary-button-bg-hover: #04524e; }
  }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: var(--page); color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Tahoma, sans-serif; }
  main { box-sizing: border-box; width: min(480px, calc(100% - 32px)); background: var(--surface); border-radius: 12px; padding: 28px 24px; }
  h1 { font-size: 1.35rem; margin: 0 0 12px; }
  p { line-height: 1.6; margin: 0 0 16px; }
  a.btn { display: block; text-align: center; background: var(--primary-button-bg); color: #ffffff; text-decoration: none;
    padding: 14px 16px; border-radius: 8px; font-size: 1.1rem; font-weight: 600; }
  a.btn:hover { background: var(--primary-button-bg-hover); }
  .muted { color: var(--muted); font-size: 0.92rem; margin-top: 20px; }
  .muted a { color: inherit; }
</style>
</head>
<body>
<main>
  <h1>ระบบติดตามเอกสารย้ายไปที่อยู่ใหม่แล้ว</h1>
  <p>ตั้งแต่วันนี้ให้บันทึกและรับเอกสารที่ระบบใหม่เท่านั้น เข้าด้วยอีเมลและรหัสผ่านเดิม เอกสารเดิมย้ายไปครบทุกฉบับ</p>
  <a class="btn" href="${NEW_URL}">เปิดระบบใหม่ techdev.hk/doctracking</a>
  <p class="muted">ใช้ได้เฉพาะในเครือข่ายบริษัท ถ้าเปิดชื่อไม่ได้ ลองที่
    ${ALT_URLS.map((u) => `<a href="${u}">${u.replace('http://', '').replace(/\/$/, '')}</a>`).join(' หรือ ')}
    แล้วแจ้งฝ่ายไอที</p>
</main>
<script>
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister()));
  }
  if (window.caches) caches.keys().then((keys) => keys.forEach((k) => caches.delete(k)));
</script>
</body>
</html>`;

const noStore = { 'cache-control': 'no-store' };

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === '/sw.js') {
      return new Response(KILL_SW, { headers: { ...noStore, 'content-type': 'application/javascript; charset=utf-8' } });
    }

    if (url.pathname.startsWith('/api/') || !['GET', 'HEAD'].includes(request.method)) {
      return Response.json({ error: 'ระบบย้ายไปที่ ' + NEW_URL, moved_to: NEW_URL }, { status: 410, headers: noStore });
    }

    return new Response(PAGE, { headers: { ...noStore, 'content-type': 'text/html; charset=utf-8' } });
  },
};
