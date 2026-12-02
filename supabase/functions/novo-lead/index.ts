// Recebe o formulário do site, grava o lead no banco e avisa o grupo do WhatsApp.
//
// Variáveis (Supabase > Edge Functions > Secrets):
//   WHATSAPP_WEBHOOK_URL   obrigatória para o aviso. Pode ser:
//                          - um webhook do n8n / Make (recebe { message, lead })
//                          - o endpoint send-text da Z-API (https://api.z-api.io/instances/.../token/.../send-text)
//   WHATSAPP_GROUP_ID      id do grupo (ex.: 120363000000000000-group). Vai no campo "phone".
//   WHATSAPP_CLIENT_TOKEN  opcional, enviado no header Client-Token (Z-API).
// SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY já existem por padrão.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const clip = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) || null : null;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "json" }, 400);
  }

  // Honeypot: robôs preenchem o campo escondido "site"
  if (typeof body.site === "string" && body.site.trim()) return json({ ok: true });

  const nome = clip(body.nome, 120);
  const whatsappDigits = typeof body.whatsapp === "string" ? body.whatsapp.replace(/\D/g, "") : "";
  if (!nome || whatsappDigits.length < 10 || whatsappDigits.length > 13) {
    return json({ error: "dados" }, 422);
  }

  const lead = {
    nome,
    whatsapp: clip(body.whatsapp, 20)!,
    empresa: clip(body.empresa, 120),
    faturamento: clip(body.faturamento, 60),
    interesse: body.interesse === "palestra" ? "palestra" : "consultoria",
    mensagem: clip(body.mensagem, 1000),
    origem: clip(body.origem, 300),
  };

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  const { data, error } = await db.from("leads").insert(lead).select("id").single();
  if (error) {
    console.error("insert", error);
    return json({ error: "db" }, 500);
  }

  const url = Deno.env.get("WHATSAPP_WEBHOOK_URL");
  if (url) {
    const fone = whatsappDigits.length <= 11 ? "55" + whatsappDigits : whatsappDigits;
    const message = [
      `🔔 *Novo lead: ${lead.interesse === "palestra" ? "Palestra" : "Consultoria"}*`,
      `*Nome:* ${lead.nome}`,
      `*WhatsApp:* ${lead.whatsapp} (wa.me/${fone})`,
      lead.empresa && `*Empresa:* ${lead.empresa}`,
      lead.faturamento && `*Faturamento:* ${lead.faturamento}`,
      lead.mensagem && `*Desafio:* ${lead.mensagem}`,
    ].filter(Boolean).join("\n");

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const token = Deno.env.get("WHATSAPP_CLIENT_TOKEN");
      if (token) headers["Client-Token"] = token;
      const r = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({ phone: Deno.env.get("WHATSAPP_GROUP_ID") ?? undefined, message, lead }),
        signal: AbortSignal.timeout(8000),
      });
      if (r.ok) await db.from("leads").update({ whatsapp_notificado: true }).eq("id", data.id);
      else console.error("whatsapp", r.status, await r.text());
    } catch (e) {
      console.error("whatsapp", e);
    }
  }

  return json({ ok: true });
});
