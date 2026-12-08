"use client";
import { createContext, useContext } from "react";
import type { Manifest, SceneEntry } from "@/lib/manifest";

const Ctx = createContext<Manifest>({ version: 0, generatedAt: null, scenes: {} });
export function ManifestProvider({ manifest, children }: { manifest: Manifest; children: React.ReactNode }) {
  return <Ctx.Provider value={manifest}>{children}</Ctx.Provider>;
}
export const useScene = (id: string): SceneEntry | undefined => useContext(Ctx).scenes[id];
