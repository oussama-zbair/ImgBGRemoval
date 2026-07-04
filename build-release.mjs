/**
 * Build release zip for Envato / Gumroad
 * Run: node build-release.mjs
 * Output: imgbgremoval-v1.0.0.zip
 */
import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const VERSION = "1.0.0";
const OUT_DIR = `imgbgremoval-${VERSION}`;
const ZIP_NAME = `${OUT_DIR}.zip`;

// ── Helpers ───────────────────────────────────────────────────────────────────
function copyDir(src, dest, ignore = []) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src)) {
    if (ignore.includes(entry)) continue;
    const srcPath = path.join(src, entry);
    const destPath = path.join(dest, entry);
    const stat = fs.statSync(srcPath);
    if (stat.isDirectory()) {
      copyDir(srcPath, destPath, ignore);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

// ── Clean previous build ──────────────────────────────────────────────────────
if (fs.existsSync(OUT_DIR)) fs.rmSync(OUT_DIR, { recursive: true });
if (fs.existsSync(ZIP_NAME)) fs.rmSync(ZIP_NAME);
fs.mkdirSync(OUT_DIR);

console.log(`Building ${ZIP_NAME}...`);

// ── Frontend ──────────────────────────────────────────────────────────────────
const frontendIgnore = ["node_modules", "dist", ".env", "bun.lockb"];
const frontendDest = path.join(OUT_DIR, "frontend");

copyDir("src", path.join(frontendDest, "src"), []);
copyDir("public", path.join(frontendDest, "public"), []);

const frontendFiles = [
  "index.html", "package.json", "package-lock.json",
  "vite.config.ts", "tsconfig.json", "tsconfig.app.json", "tsconfig.node.json",
  "tailwind.config.ts", "postcss.config.js", "eslint.config.js",
  "components.json", ".gitignore", ".env.example",
];
for (const f of frontendFiles) {
  if (fs.existsSync(f)) copyFile(f, path.join(frontendDest, f));
}

console.log("✓ frontend/");

// ── Backend ───────────────────────────────────────────────────────────────────
const backendIgnore = ["venv", "__pycache__", ".env", "static"];
const backendDest = path.join(OUT_DIR, "backend");

copyDir("backend/core", path.join(backendDest, "core"), ["__pycache__"]);
copyDir("backend/models", path.join(backendDest, "models"), ["__pycache__", "u2net.pth"]);

// Create empty models dir placeholder
fs.mkdirSync(path.join(backendDest, "models"), { recursive: true });
fs.writeFileSync(
  path.join(backendDest, "models", ".gitkeep"),
  "# u2net.pth will be downloaded here by download_model.py\n"
);

const backendFiles = [
  "main.py", "requirements.txt", "download_model.py",
  "Dockerfile", "docker-compose.yml", ".env.example", "README.md",
];
for (const f of backendFiles) {
  if (fs.existsSync(`backend/${f}`)) copyFile(`backend/${f}`, path.join(backendDest, f));
}

console.log("✓ backend/");

// ── Root files ────────────────────────────────────────────────────────────────
copyFile("LICENSE.txt", path.join(OUT_DIR, "LICENSE.txt"));
copyFile("INSTALL.md", path.join(OUT_DIR, "INSTALL.md"));

console.log("✓ LICENSE.txt + INSTALL.md");

// ── Zip ───────────────────────────────────────────────────────────────────────
try {
  execSync(`powershell Compress-Archive -Path "${OUT_DIR}\\*" -DestinationPath "${ZIP_NAME}" -Force`);
  console.log(`\n✓ Created ${ZIP_NAME}`);
} catch {
  console.log(`\n⚠ Could not auto-zip. Folder ready at: ${OUT_DIR}/`);
  console.log(`  Zip it manually: Compress-Archive -Path "${OUT_DIR}\\*" -DestinationPath "${ZIP_NAME}"`);
}

// ── Summary ───────────────────────────────────────────────────────────────────
const size = fs.existsSync(ZIP_NAME)
  ? `${(fs.statSync(ZIP_NAME).size / 1024).toFixed(0)} KB`
  : "n/a";

console.log(`\nRelease package: ${ZIP_NAME} (${size})`);
console.log("Ready to upload to Envato / Gumroad / Lemon Squeezy.");
