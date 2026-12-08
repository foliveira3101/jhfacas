const { app } = require("@azure/functions");

const MAX = 4 * 1024 * 1024;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const json = (status, body) => ({ status, jsonBody: body });

app.http("quote", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "quote",
  handler: async (req, ctx) => {
    const f = await req.formData();
    if (f.get("website")) return json(200, { ok: true }); // honeypot
    const g = (k) => String(f.get(k) ?? "").trim().slice(0, 2000);
    const nome = g("nome"), email = g("email"), empresa = g("empresa"), telefone = g("telefone");
    if (!nome || !empresa || !telefone || !/^\S+@\S+\.\S+$/.test(email))
      return json(400, { error: "Preencha nome, empresa, telefone e um e-mail válido." });

    const file = f.get("desenho");
    let attachments;
    if (file && typeof file === "object" && file.size > 0) {
      if (file.size > MAX) return json(413, { error: "O desenho excede 4 MB." });
      attachments = [{ filename: String(file.name).replace(/[^\w.\-]/g, "_"), content: Buffer.from(await file.arrayBuffer()).toString("base64") }];
    }
    const rows = ["nome", "empresa", "email", "telefone", "segmento", "tipo", "medidas", "quantidade", "mensagem"]
      .map((k) => `<tr><td><b>${k}</b></td><td>${esc(g(k))}</td></tr>`).join("");

    const key = process.env.RESEND_API_KEY, to = process.env.QUOTE_TO_EMAIL;
    if (!key || !to) { ctx.warn("RESEND_API_KEY/QUOTE_TO_EMAIL ausentes — pedido não enviado"); return json(503, { error: "Envio de e-mail não configurado." }); }
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.QUOTE_FROM_EMAIL ?? "onboarding@resend.dev", to: [to], reply_to: email,
        subject: `Orçamento — ${empresa} (${nome})`, html: `<table cellpadding="6">${rows}</table>`, attachments }),
    });
    if (!r.ok) { ctx.error("resend", r.status, await r.text()); return json(502, { error: "Não foi possível enviar agora." }); }
    return json(200, { ok: true });
  },
});
