# ปิดทางเขียนของระบบเดิมวันสลับไป dev01

ไฟล์ในโฟลเดอร์นี้ใช้ปิดทางเขียนข้อมูลเข้า Supabase ทุกทาง ตามแบบ `docs/migration-dev01-laravel-mysql.md` ข้อ 13 (T+1) ระบบใหม่อยู่ที่ `http://techdev.hk/doctracking/`

| ทาง | ปิดด้วย | ย้อนกลับ |
|---|---|---|
| เว็บ / แอป Android / PWA ผ่าน Cloudflare | `npx wrangler deploy --config cutover/wrangler.moved.jsonc` (หน้าแจ้งย้าย, `/api/*` ตอบ 410, ถอน service worker เก่า) | `npm run deploy` |
| PWA ของแอป desktop (edge function) | `npx supabase functions deploy desktop-api desktop-device-auth --workdir cutover --project-ref xebrtqvxmbjidrkvdktn --use-api` (ตอบ 410) | `npx supabase functions deploy desktop-api desktop-device-auth --project-ref xebrtqvxmbjidrkvdktn --use-api` ที่ราก repo |
| แอป desktop "receipt" (PostgREST ตรง) | `REVOKE EXECUTE ON FUNCTION public.enqueue_desktop_receipts(uuid, text, jsonb) FROM authenticated;` | `GRANT EXECUTE ON FUNCTION public.enqueue_desktop_receipts(uuid, text, jsonb) TO authenticated;` |
| cron อีเมลเอกสารค้าง | `npx wrangler deploy --config cutover/wrangler.cron-off.jsonc` (Worker เดิม ไม่มีตารางเวลา) | `npm run deploy:cron` |

ก่อนย้อนกลับ ต้องตั้ง `document_no_counters` บน Supabase ให้ `last_no` ไม่น้อยกว่าค่าบน dev01 ของเดือนเดียวกันก่อน (ดู `doctracking-php/work/PARALLEL-TRIAL.md` ข้อ 8)
