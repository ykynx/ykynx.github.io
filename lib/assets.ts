import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import type { AssetManifest } from "./types";

const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mov", ".m4v", ".ogv"]);
const AUDIO_EXTENSIONS = new Set([
  ".mp3",
  ".m4a",
  ".aac",
  ".wav",
  ".flac",
  ".ogg",
  ".oga",
  ".opus",
]);

function walk(directory: string, prefix = ""): string[] {
  const found: string[] = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      found.push(...walk(path.join(directory, entry.name), relative));
    } else if (entry.isFile()) {
      found.push(relative);
    }
  }
  return found;
}

function encodePath(relativePath: string): string {
  return relativePath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

/**
 * Reads the files the owner uploads to assets/ (synced into public/assets by
 * the prebuild script) or directly to public/assets. Any file name works and
 * an empty or missing folder simply yields an empty manifest.
 */
export const getAssetManifest = cache((): AssetManifest => {
  const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");
  const directories = [
    path.join(process.cwd(), "public", "assets"),
    path.join(process.cwd(), "assets"),
  ];
  const files = new Map<string, string>();
  for (const directory of directories) {
    try {
      if (!fs.existsSync(directory)) continue;
      for (const relative of walk(directory)) {
        if (!files.has(relative)) files.set(relative, relative);
      }
    } catch (error) {
      console.warn(`Unable to read ${directory}; continuing without its media.`, error);
    }
  }

  const videos: string[] = [];
  const audio: string[] = [];
  for (const relative of files.keys()) {
    const extension = path.extname(relative).toLowerCase();
    const url = `${basePath}/assets/${encodePath(relative)}`;
    if (VIDEO_EXTENSIONS.has(extension)) videos.push(url);
    else if (AUDIO_EXTENSIONS.has(extension)) audio.push(url);
  }

  videos.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));
  audio.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));

  return { videos, audio };
});
