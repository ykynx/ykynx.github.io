import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const source = path.join(root, "assets");
const destination = path.join(root, "public", "assets");

function copyDirectory(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const sourcePath = path.join(from, entry.name);
    const destinationPath = path.join(to, entry.name);
    if (entry.isDirectory()) {
      copyDirectory(sourcePath, destinationPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(sourcePath, destinationPath);
    }
  }
}

if (fs.existsSync(source)) {
  copyDirectory(source, destination);
}
