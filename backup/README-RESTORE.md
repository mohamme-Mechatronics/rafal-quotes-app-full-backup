# نسخة كاملة من مشروع عروض أسعار رافال

يحتوي المستودع على:
- كود التطبيق كامل (TanStack Start + Drizzle).
- `backup/database/schema.sql` — بنية الجداول.
- `backup/database/data.sql` — كل البيانات (الإعدادات، الأصناف، العملاء، عروض الأسعار) كأوامر INSERT.
- `backup/database/*.json` — نفس البيانات بصيغة JSON.
- `backup/assets/` — ملفات PDF الخاصة بالمواصفات المرفوعة في هذا المشروع.
- `data/catalog/*.json` — سجلات الأصناف المضافة.

## الاستعادة
1. استورد المستودع في Lovable أو أي استضافة (`bun install` ثم `bun run dev`).
2. أنشئ قاعدة PostgreSQL / Supabase، وشغّل `schema.sql` ثم `data.sql`.
3. أضف السر `DASHBOARD_PASSWORD` (كلمة الدخول للوحة).
4. أنشئ bucket خاص اسمه `quote-files`.
5. ملفات `*.asset.json` تشير إلى روابط CDN في Lovable؛ النسخ الأصلية من الملفات موجودة في `backup/assets/` ويمكن وضعها في `public/` واستبدال الروابط إن لزم.
