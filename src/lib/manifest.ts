export type Variant = { mp4?: string; webm?: string };
export type SceneEntry = {
  video?: Variant; mobile?: Variant; poster?: string; duration?: number; fps?: number;
  frames?: { pattern: string; count: number }; // pattern: ".../hero_%04d.webp"
};
export type Manifest = { version: number; generatedAt: string | null; scenes: Record<string, SceneEntry> };

export async function loadManifest(): Promise<Manifest> {
  const url = process.env.NEXT_PUBLIC_MANIFEST_URL;
  try {
    if (url) {
      const r = await fetch(url, { next: { revalidate: 300 } });
      if (r.ok) return await r.json();
    } else {
      const { readFile } = await import("node:fs/promises");
      const path = await import("node:path");
      return JSON.parse(await readFile(path.join(process.cwd(), "public/manifest.json"), "utf8"));
    }
  } catch {}
  return { version: 0, generatedAt: null, scenes: {} };
}
