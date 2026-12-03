// รุ่นวันสลับ: ตอบ 410 ทุกคำขอ (ดูเหตุผลใน desktop-api/index.js)
// ย้อนกลับ: deploy ตัวจริงจาก supabase/functions/desktop-device-auth ที่ราก repo
const NEW_URL = 'http://techdev.hk/doctracking/';
const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
};

Deno.serve((req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  return Response.json({ error: 'ระบบย้ายไปที่ ' + NEW_URL, moved_to: NEW_URL }, { status: 410, headers: cors });
});
