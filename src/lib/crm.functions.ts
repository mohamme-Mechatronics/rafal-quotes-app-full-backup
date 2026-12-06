import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Shared dashboard password, checked on every call (set in secret DASHBOARD_PASSWORD).
function check(pw: string) {
  const real = process.env["DASHBOARD_PASSWORD"];
  if (!real || pw !== real) throw new Error("كلمة المرور غير صحيحة");
}
const admin = async () => (await import("@/integrations/supabase/client.server")).supabaseAdmin;
const pwOnly = (d: unknown) => z.object({ pw: z.string() }).parse(d);

export const listCustomers = createServerFn({ method: "POST" })
  .inputValidator(pwOnly)
  .handler(async ({ data }) => {
    check(data.pw);
    const db = await admin();
    const { data: rows, error } = await db.from("customers").select("*").order("last_at", { ascending: false }).limit(500);
    if (error) throw new Error(error.message);
    return rows;
  });

export const ensureCustomerByPhone = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ pw: z.string(), phone: z.string().regex(/^\d{9,15}$/), name: z.string().max(200).optional(), city: z.string().max(100).optional() }).parse(d))
  .handler(async ({ data }) => {
    check(data.pw);
    const db = await admin();
    const patch = { ...(data.name ? { name: data.name } : {}), ...(data.city ? { city: data.city } : {}) };
    const { data: ex } = await db.from("customers").select("id").eq("phone", data.phone).maybeSingle();
    if (ex) {
      if (Object.keys(patch).length) await db.from("customers").update(patch).eq("id", ex.id);
      return { id: ex.id };
    }
    const { data: c, error } = await db.from("customers").insert({ phone: data.phone, ...patch }).select("id").single();
    if (error) throw new Error("تعذّر إضافة الرقم");
    return { id: c.id };
  });

// Sending through the WhatsApp bot was not imported; the quote is shared via a wa.me link instead.
export const sendAttachment = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ pw: z.string(), id: z.string(), text: z.string(), file_name: z.string(), mime: z.string(), b64: z.string().max(23_000_000) }).parse(d))
  .handler(async ({ data }) => {
    check(data.pw);
    throw new Error("الإرسال عبر البوت غير متاح في هذا التطبيق — استخدم زر واتساب");
  });

export const uploadQuotePdf = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ pw: z.string(), file_name: z.string().min(1).max(200), b64: z.string().max(23_000_000) }).parse(d))
  .handler(async ({ data }) => {
    check(data.pw);
    const db = await admin();
    const bin = Uint8Array.from(atob(data.b64), (ch) => ch.charCodeAt(0));
    const path = `quotes/${crypto.randomUUID()}.pdf`;
    const up = await db.storage.from("quote-files").upload(path, bin, { contentType: "application/pdf" });
    if (up.error) throw new Error("تعذّر رفع الملف");
    const sig = await db.storage.from("quote-files").createSignedUrl(path, 60 * 60 * 24 * 365, { download: data.file_name });
    if (sig.error) throw new Error("تعذّر إنشاء رابط الملف");
    return { url: sig.data.signedUrl };
  });

export const listCatalog = createServerFn({ method: "POST" })
  .inputValidator(pwOnly)
  .handler(async ({ data }) => {
    check(data.pw);
    const db = await admin();
    const { data: rows, error } = await db.from("catalog_items").select("*").order("sort");
    if (error) throw new Error(error.message);
    return rows;
  });

export const saveCatalogItem = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({
    pw: z.string(),
    key: z.string().trim().min(1).max(100),
    name: z.string().trim().min(1).max(500),
    price: z.number().nonnegative().nullable(),
    unit: z.string().max(50).nullable(),
    pdf_url: z.string().url().max(1000).nullable().or(z.literal("").transform(() => null)),
    active: z.boolean(),
    specs: z.array(z.string().max(1000)).max(200).optional(),
  }).parse(d))
  .handler(async ({ data }) => {
    check(data.pw);
    const db = await admin();
    const { pw: _pw, key, specs, ...rest } = data;
    const { error } = await db.from("catalog_items").update({ ...rest, ...(specs ? { specs } : {}), updated_at: new Date().toISOString() }).eq("key", key);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const createCatalogItem = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({
    pw: z.string(),
    name: z.string().trim().min(1).max(500),
    price: z.number().nonnegative(),
    unit: z.string().trim().max(50).nullable(),
    category: z.string().trim().min(1).max(50),
    category_title: z.string().max(100).nullable(),
    specs: z.array(z.string().max(1000)).max(200),
  }).parse(d))
  .handler(async ({ data }) => {
    check(data.pw);
    const db = await admin();
    const { data: last } = await db.from("catalog_items").select("sort").order("sort", { ascending: false }).limit(1).maybeSingle();
    const key = "ITEM_" + Date.now().toString(36).toUpperCase();
    const { pw: _pw, ...rest } = data;
    const { error } = await db.from("catalog_items").insert({ ...rest, key, kind: "item", active: true, sort: (last?.sort ?? 0) + 1 });
    if (error) throw new Error(error.message);
    return { key };
  });

export const deleteCatalogItem = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ pw: z.string(), key: z.string().min(1).max(100) }).parse(d))
  .handler(async ({ data }) => {
    check(data.pw);
    const db = await admin();
    const { error } = await db.from("catalog_items").delete().eq("key", data.key);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const ruleSchema = z.object({
  scope: z.enum(["all", "res", "com", "custom"]),
  type: z.enum(["all", "res", "com"]),
  match: z.enum(["all", "any"]),
  inv_kw: z.array(z.number()).max(50),
  bat_kwh: z.array(z.number()).max(50),
  panel_keys: z.array(z.string().max(100)).max(20),
  panels_min: z.number().int().nonnegative().nullable(),
  panels_max: z.number().int().nonnegative().nullable(),
  qty_mode: z.enum(["fixed", "per_panels"]),
  qty: z.number().int().min(1).max(10000),
  per: z.number().int().min(1).max(10000),
});

export const saveAutoRules = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ pw: z.string(), key: z.string().min(1).max(100), rules: z.array(ruleSchema).max(20) }).parse(d))
  .handler(async ({ data }) => {
    check(data.pw);
    const db = await admin();
    const { error } = await db.from("catalog_items").update({ auto_rules: data.rules, updated_at: new Date().toISOString() }).eq("key", data.key);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const saveQuote = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({
    pw: z.string(),
    customer_id: z.string().uuid().nullable(),
    customer_name: z.string().max(200).nullable(),
    phone: z.string().max(40).nullable(),
    city: z.string().max(100).nullable(),
    notes: z.string().max(2000).nullable(),
    items: z.array(z.object({ key: z.string().max(100), name: z.string().max(500), unit: z.string().max(50).nullable(), price: z.number().nonnegative(), qty: z.number().positive().max(100000), specs: z.array(z.string().max(1000)).max(200) })).min(1).max(200),
  }).parse(d))
  .handler(async ({ data }) => {
    check(data.pw);
    const db = await admin();
    const { pw: _pw, ...rest } = data;
    const total = rest.items.reduce((s, i) => s + i.price * i.qty, 0);
    const name = rest.customer_name?.trim() || null;
    if (!rest.customer_id && (name || rest.phone?.trim())) {
      const phone = rest.phone?.trim() || `q-${Date.now()}`;
      const { data: ex } = await db.from("customers").select("id").eq("phone", phone).maybeSingle();
      if (ex) {
        rest.customer_id = ex.id;
        await db.from("customers").update({ ...(name ? { name } : {}), ...(rest.city ? { city: rest.city } : {}) }).eq("id", ex.id);
      } else {
        const { data: c, error: ce } = await db.from("customers").insert({ phone, name, city: rest.city, last_message: "عرض سعر" }).select("id").single();
        if (ce) throw new Error(ce.message);
        rest.customer_id = c.id;
      }
    }
    const { data: row, error } = await db.from("quotes").insert({ ...rest, total }).select("id, quote_no").single();
    if (error) throw new Error(error.message);
    return row;
  });

export const listQuotes = createServerFn({ method: "POST" })
  .inputValidator(pwOnly)
  .handler(async ({ data }) => {
    check(data.pw);
    const db = await admin();
    const { data: rows, error } = await db.from("quotes").select("*").order("created_at", { ascending: false }).limit(100);
    if (error) throw new Error(error.message);
    return rows;
  });

export const getKwhPrice = createServerFn({ method: "POST" })
  .inputValidator(pwOnly)
  .handler(async ({ data }) => {
    check(data.pw);
    const db = await admin();
    const { data: r } = await db.from("app_settings").select("value").eq("key", "kwh_price").maybeSingle();
    return { kwh_price: r ? Number(r.value) : 290 };
  });

export const setKwhPrice = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ pw: z.string(), price: z.number().positive().max(100000) }).parse(d))
  .handler(async ({ data }) => {
    check(data.pw);
    const db = await admin();
    const { error } = await db.from("app_settings").upsert({ key: "kwh_price", value: data.price, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return { kwh_price: data.price };
  });
