// Processa vídeos já gerados (ex.: via MCP do Higgsfield) em .cache/dl/<sceneId>.mp4
// -> public/media/<id>/{desktop.mp4,desktop.webm,poster.webp[,frames/]} + public/manifest.json
// Uso: node scripts/ingest-local.mjs [id ...]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
const cfg = JSON.parse(readFileSync("scenes.json", "utf8"));
const only = process.argv.slice(2);
const ff = (a) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a], { stdio: "inherit" });
const manifest = { version: 1, generatedAt: new Date().toISOString(), source: "higgsfield-mcp", scenes: {} };
for (const s of cfg.scenes) {
  if (only.length && !only.includes(s.id)) continue;
  const raw = `.cache/dl/${s.id}.mp4`; if (!existsSync(raw)) { console.warn("sem vídeo:", s.id); continue; }
  const dir = `public/media/${s.id}`; mkdirSync(dir, { recursive: true });
  ff(["-i", raw, "-c:v", "libx264", "-g", "1", "-crf", "22", "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart", `${dir}/desktop.mp4`]);
  ff(["-i", raw, "-c:v", "libvpx-vp9", "-g", "1", "-crf", "34", "-b:v", "0", "-row-mt", "1", "-an", `${dir}/desktop.webm`]);
  ff(["-i", raw, "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", `${dir}/poster.webp`]);
  const dur = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", raw]).toString());
  const e = { video: { mp4: `/media/${s.id}/desktop.mp4`, webm: `/media/${s.id}/desktop.webm` }, poster: `/media/${s.id}/poster.webp`, duration: dur, fps: 24 };
  if (s.kind === "frames") {
    const n = s.frames ?? 90; mkdirSync(`${dir}/frames`, { recursive: true });
    ff(["-i", raw, "-vf", `fps=${n / dur}`, "-frames:v", String(n), "-c:v", "libwebp", "-quality", "75", `${dir}/frames/f_%04d.webp`]);
    e.frames = { pattern: `/media/${s.id}/frames/f_%04d.webp`, count: readdirSync(`${dir}/frames`).length };
  }
  manifest.scenes[s.id] = e; console.log("✔", s.id);
}
writeFileSync("public/manifest.json", JSON.stringify(manifest, null, 2));
