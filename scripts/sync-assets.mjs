import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const source = path.join(root, "assets");
const destination = path.join(root, "public", "assets");
const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mov", ".m4v", ".ogv"]);

function walk(directory, prefix = "") {
  if (!fs.existsSync(directory)) return [];
  const entries = fs
    .readdirSync(directory, { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith("."))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
  const found = [];
  for (const entry of entries) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      found.push(...walk(path.join(directory, entry.name), relative));
    } else if (entry.isFile()) {
      found.push(relative);
    }
  }
  return found;
}

fs.rmSync(destination, { recursive: true, force: true });
fs.mkdirSync(destination, { recursive: true });
if (!fs.existsSync(source)) process.exit(0);

const ffmpegAvailable =
  spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).status === 0;

const files = walk(source);
let videoIndex = 0;

for (const relative of files) {
  const extension = path.extname(relative).toLowerCase();
  const from = path.join(source, relative);

  if (VIDEO_EXTENSIONS.has(extension)) {
    videoIndex += 1;
    const prefix = `video-${String(videoIndex).padStart(2, "0")}`;
    const outputName = `${prefix}-720p.mp4`;
    const outputPath = path.join(destination, outputName);

    if (ffmpegAvailable) {
      const result = spawnSync(
        "ffmpeg",
        [
          "-y",
          "-loglevel",
          "error",
          "-i",
          from,
          "-vf",
          "scale=-2:720:flags=lanczos,fps=30",
          "-c:v",
          "libx264",
          "-preset",
          "veryfast",
          "-crf",
          "27",
          "-pix_fmt",
          "yuv420p",
          "-movflags",
          "+faststart",
          "-c:a",
          "aac",
          "-b:a",
          "128k",
          outputPath,
        ],
        { stdio: ["ignore", "ignore", "inherit"] },
      );
      if (result.status === 0 && fs.existsSync(outputPath)) {
        console.log(`Compressed ${relative} to ${outputName} (720p, 30fps).`);
        continue;
      }
      console.warn(`ffmpeg could not process ${relative}; copying the original video.`);
    }

    const fallbackName = `${prefix}-original${extension}`;
    fs.copyFileSync(from, path.join(destination, fallbackName));
    continue;
  }

  const target = path.join(destination, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(from, target);
}
