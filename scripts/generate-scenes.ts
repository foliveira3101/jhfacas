/**
 * Pipeline de cenas: scenes.json -> Higgsfield -> ffmpeg -> storage -> manifest.json
 *
 * Uso:
 *   npm run scenes                      # gera tudo que ainda não existe
 *   npm run scenes -- --only grinding   # só uma(s) cena(s): ids separados por vírgula
 *   npm run scenes -- --force           # regenera mesmo se já existir no cache
 *   npm run scenes -- --dry             # mostra o plano e o custo estimado, sem chamar a API
 *
 * IMPORTANTE: endpoints/parâmetros dos modelos mudam. Confira a doc atual do Higgsfield e ajuste
 * apenas as funções `submit()` e `extractVideoUrl()` abaixo, se necessário.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync } from "node:fs";
import path from "node:path";

try { process.loadEnvFile(".env.local"); } catch {}
try { process.loadEnvFile(".env"); } catch {}

type Scene = { id: string; section: string; kind?: "video" | "frames"; frames?: number; model?: string; prompt: string;
  reference?: string; continueFrom?: string; duration?: number; seed?: number; aspects?: string[] };
const cfg = JSON.parse(readFileSync("scenes.json", "utf8"));
const scenes: Scene[] = cfg.scenes.map((s: Scene) => ({ ...cfg.defaults, ...s }));

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(`--${n}`);
const only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
const DRY = flag("dry"), FORCE = flag("force");

const BASE = (process.env.HF_API_BASE ?? "https://platform.higgsfield.ai").replace(/\/$/, "");
const AUTH = `Key ${process.env.HF_API_KEY_ID}:${process.env.HF_API_KEY_SECRET}`;
const CACHE = ".cache/scenes";
const OUT = "public/media"; // driver local
const COST_PER_SEC = Number(process.env.HF_COST_PER_SECOND ?? 0); // USD/crédito por segundo, p/ estimativa (veja README)
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const log = (...a: unknown[]) => console.log(new Date().toISOString().slice(11, 19), ...a);
const ff = (a: string[]) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a], { stdio: "inherit" });

// ---------- storage ----------
async function upload(file: string, key: string, contentType: string): Promise<string> {
  const driver = process.env.STORAGE_DRIVER ?? "local";
  if (driver === "local") { const dest = path.join(OUT, key); mkdirSync(path.dirname(dest), { recursive: true }); copyFileSync(file, dest); return `/media/${key}`; }
  const body = readFileSync(file);
  if (driver === "vercel-blob") {
    const { put } = await import("@vercel/blob");
    return (await put(`jhfacas/${key}`, body, { access: "public", contentType, addRandomSuffix: false })).url;
  }
  if (driver === "s3") {
    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const c = new S3Client({ region: process.env.S3_REGION, endpoint: process.env.S3_ENDPOINT || undefined });
    await c.send(new PutObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: key, Body: body, ContentType: contentType, CacheControl: "public,max-age=31536000,immutable" }));
    return `${process.env.S3_PUBLIC_BASE_URL}/${key}`;
  }
  throw new Error(`STORAGE_DRIVER inválido: ${driver}`);
}

// ---------- Higgsfield ----------
async function hf(url: string, init?: RequestInit, tries = 5): Promise<any> {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { ...init, headers: { Authorization: AUTH, "Content-Type": "application/json", Accept: "application/json", ...init?.headers } });
      if (r.status === 429 || r.status >= 500) throw new Error(`HTTP ${r.status}`);
      if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}: ${await r.text()}`), { fatal: true });
      return await r.json();
    } catch (e: any) {
      if (e.fatal || i >= tries) throw e;
      const wait = Math.min(30000, 1000 * 2 ** i); log(`  retry ${i + 1} em ${wait}ms (${e.message})`); await sleep(wait);
    }
  }
}

/** Ajuste aqui conforme a doc do modelo escolhido. */
async function submit(s: Scene, aspect: string, prompt: string, imageUrl?: string) {
  const body: Record<string, unknown> = { prompt, duration: s.duration, aspect_ratio: aspect, seed: s.seed };
  if (imageUrl) body.image_url = imageUrl;
  return hf(`${BASE}/${s.model}`, { method: "POST", body: JSON.stringify(body) });
}
const extractVideoUrl = (r: any): string | undefined => r?.video?.url ?? r?.videos?.[0]?.url ?? r?.output?.video_url ?? r?.result?.url;

async function generate(s: Scene, aspect: string, prompt: string, imageUrl?: string): Promise<string> {
  const job = await submit(s, aspect, prompt, imageUrl);
  const statusUrl: string = job.status_url ?? `${BASE}/requests/${job.request_id}/status`;
  log(`  job ${job.request_id ?? "?"} enviado`);
  for (let t = 0; t < 120; t++) {                       // até ~20 min
    await sleep(Math.min(10000, 3000 + t * 500));
    const st = await hf(statusUrl);
    const status = String(st.status ?? "").toLowerCase();
    if (["failed", "nsfw", "canceled", "cancelled"].includes(status)) throw new Error(`Cena ${s.id} (${aspect}) terminou com status ${status}`);
    if (status === "completed") {
      const url = extractVideoUrl(st) ?? extractVideoUrl(await hf(job.response_url ?? statusUrl));
      if (!url) throw new Error(`Sem URL de vídeo na resposta: ${JSON.stringify(st).slice(0, 300)}`);
      const cost = st.cost ?? st.credits ?? st.usage?.cost;
      log(`  concluído ${cost !== undefined ? `· custo ${cost}` : COST_PER_SEC ? `· custo est. ${(COST_PER_SEC * (s.duration ?? 0)).toFixed(2)}` : ""}`);
      return url;
    }
  }
  throw new Error(`Timeout aguardando ${s.id}`);
}

// ---------- ffmpeg ----------
function encode(raw: string, dir: string, aspect: string, tag: string) {
  const vf = aspect === "9:16" ? "scale=-2:1280" : "scale=-2:1080";
  const mp4 = path.join(dir, `${tag}.mp4`), webm = path.join(dir, `${tag}.webm`);
  ff(["-i", raw, "-vf", vf, "-c:v", "libx264", "-g", "1", "-crf", "22", "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart", mp4]);
  ff(["-i", raw, "-vf", vf, "-c:v", "libvpx-vp9", "-g", "1", "-crf", "34", "-b:v", "0", "-row-mt", "1", "-an", webm]);
  return { mp4, webm };
}
function poster(raw: string, dir: string, tag: string) {
  const webp = path.join(dir, `${tag}.webp`), avif = path.join(dir, `${tag}.avif`);
  ff(["-i", raw, "-frames:v", "1", "-vf", "scale=1600:-2", "-c:v", "libwebp", "-quality", "80", webp]);
  try { ff(["-i", raw, "-frames:v", "1", "-vf", "scale=1600:-2", "-c:v", "libaom-av1", "-crf", "30", "-still-picture", "1", avif]); return avif; } catch { return webp; }
}
const lastFrame = (raw: string, out: string) => ff(["-sseof", "-0.1", "-i", raw, "-frames:v", "1", "-q:v", "2", out]);
const probe = (f: string) => JSON.parse(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate:format=duration", "-of", "json", f]).toString());

// ---------- main ----------
async function main() {
  const todo = scenes.filter((s) => !only || only.includes(s.id));
  const secs = todo.reduce((a, s) => a + (s.duration ?? 0) * (s.aspects?.length ?? 1), 0);
  log(`${todo.length} cenas · ${secs}s de vídeo a gerar${COST_PER_SEC ? ` · custo est. ${(secs * COST_PER_SEC).toFixed(2)}` : " (defina HF_COST_PER_SECOND p/ estimar)"}`);
  if (DRY) { todo.forEach((s) => console.log(` - ${s.id} [${s.model}] ${s.duration}s ${s.aspects?.join(",")}${s.continueFrom ? ` ← ${s.continueFrom}` : ""}`)); return; }
  if (!process.env.HF_API_KEY_ID || !process.env.HF_API_KEY_SECRET) throw new Error("Defina HF_API_KEY_ID e HF_API_KEY_SECRET (.env.local).");

  const mpath = "public/manifest.json";
  const manifest = existsSync(mpath) ? JSON.parse(readFileSync(mpath, "utf8")) : { version: 0, scenes: {} };
  const style = cfg.styleSuffix as string;

  for (const s of todo) {
    log(`▶ ${s.id}`);
    const dir = path.join(CACHE, s.id); mkdirSync(dir, { recursive: true });
    const entry: any = manifest.scenes[s.id] ?? {};
    for (const aspect of s.aspects ?? ["16:9"]) {
      const tag = aspect === "9:16" ? "mobile" : "desktop";
      const raw = path.join(dir, `${tag}.raw.mp4`);
      if (FORCE || !existsSync(raw)) {
        // imagem inicial: continuidade (último frame da cena anterior) ou foto de referência
        let imgUrl: string | undefined;
        const prevRaw = s.continueFrom && path.join(CACHE, s.continueFrom, `${tag}.raw.mp4`);
        if (prevRaw && existsSync(prevRaw)) { const f = path.join(dir, `${tag}.start.jpg`); lastFrame(prevRaw, f); imgUrl = await upload(f, `refs/${s.id}_${tag}.jpg`, "image/jpeg"); }
        else if (s.reference && existsSync(s.reference)) imgUrl = await upload(s.reference, `refs/${s.id}.jpg`, "image/jpeg");
        else log(`  ⚠ sem imagem de referência — usando text-to-video (as lâminas não serão as reais)`);
        if (imgUrl?.startsWith("/")) throw new Error("Higgsfield precisa de URL pública para image_url: use STORAGE_DRIVER=vercel-blob|s3 ao gerar.");
        const url = await generate(s, aspect, `${s.prompt}, ${style}`, imgUrl);
        const res = await fetch(url); if (!res.ok) throw new Error(`download ${res.status}`);
        writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
      } else log(`  cache ${tag}`);

      const enc = encode(raw, dir, aspect, tag);
      const v = { mp4: await upload(enc.mp4, `${s.id}/${tag}.mp4`, "video/mp4"), webm: await upload(enc.webm, `${s.id}/${tag}.webm`, "video/webm") };
      if (tag === "desktop") {
        const p = poster(raw, dir, "poster");
        entry.video = v; entry.poster = await upload(p, `${s.id}/poster${path.extname(p)}`, p.endsWith("avif") ? "image/avif" : "image/webp");
        const pr = probe(raw); entry.duration = Number(pr.format.duration);
        const [n, d] = String(pr.streams[0].r_frame_rate).split("/").map(Number); entry.fps = Math.round(n / (d || 1));
        if (s.kind === "frames") {
          const fdir = path.join(dir, "frames"); mkdirSync(fdir, { recursive: true });
          const count = s.frames ?? 90;
          ff(["-i", raw, "-vf", `fps=${count / entry.duration},scale=1280:-2`, "-frames:v", String(count), "-c:v", "libwebp", "-quality", "75", path.join(fdir, "f_%04d.webp")]);
          const files = readdirSync(fdir).sort(); let base = "";
          for (const f of files) { const u = await upload(path.join(fdir, f), `${s.id}/frames/${f}`, "image/webp"); base = u.replace(f, ""); }
          entry.frames = { pattern: `${base}f_%04d.webp`, count: files.length };
        }
      } else entry.mobile = v;
    }
    manifest.scenes[s.id] = entry;
    manifest.version++; manifest.generatedAt = new Date().toISOString();
    writeFileSync(mpath, JSON.stringify(manifest, null, 2)); // grava a cada cena: retomável
  }
  if ((process.env.STORAGE_DRIVER ?? "local") !== "local") log(`Manifest: faça upload de ${mpath} ao CDN e aponte NEXT_PUBLIC_MANIFEST_URL, ou faça novo deploy.`);
  log("✔ pronto");
}
main().catch((e) => { console.error("✖", e.message); process.exit(1); });
