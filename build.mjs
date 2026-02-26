#!/usr/bin/env node
/**
 * build.mjs
 *
 * Liest die .env-Dateien aller Packages, merged sie zu infrastructure/.env
 * und kopiert die Template-Configs (nginx.conf, uploads.ini, docker-compose.yml)
 * in den infrastructure/-Ordner.
 *
 * Danach reicht ein einfaches `docker compose up` im infrastructure/-Ordner.
 */

import {
  readFileSync,
  writeFileSync,
  copyFileSync,
  existsSync,
  mkdirSync,
} from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const TEMPLATES = join(__dirname, "templates");
const INFRA = join(__dirname, "infrastructure");

// infrastructure/-Ordner anlegen falls nicht vorhanden
mkdirSync(INFRA, { recursive: true });

// ── Farbausgabe ────────────────────────────────────────────────────────────────
const green = (s) => `\x1b[32m${s}\x1b[0m`;
const yellow = (s) => `\x1b[33m${s}\x1b[0m`;
const red = (s) => `\x1b[31m${s}\x1b[0m`;
const bold = (s) => `\x1b[1m${s}\x1b[0m`;

// ── 1. Env-Dateien aus den Packages sammeln ────────────────────────────────────
console.log(bold("\n🔧 WPNuxt Infrastructure Build\n"));

const packages = ["wordpress", "nginx", "frontend"];
const mergedEnv = {};
const outputLines = [
  "# ─────────────────────────────────────────────────────────────────",
];
outputLines.push(
  "# Generiert von infrastructure/build.mjs – nicht manuell bearbeiten!",
);
outputLines.push(
  "# ─────────────────────────────────────────────────────────────────",
);
outputLines.push("");

for (const pkg of packages) {
  const envPath = join(ROOT, "packages", pkg, ".env");
  const examplePath = join(ROOT, "packages", pkg, ".env.example");

  let sourcePath = null;
  let label = "";

  if (existsSync(envPath)) {
    sourcePath = envPath;
    label = `.env`;
  } else if (existsSync(examplePath)) {
    sourcePath = examplePath;
    label = `.env.example (Fallback)`;
    console.log(
      yellow(`  ⚠  packages/${pkg}/.env nicht gefunden → nutze .env.example`),
    );
  } else {
    console.log(
      yellow(`  ⚠  packages/${pkg}: kein .env oder .env.example gefunden`),
    );
    continue;
  }

  const raw = readFileSync(sourcePath, "utf-8");

  outputLines.push(
    `# ── ${pkg} (${label}) ───────────────────────────────────────────────`,
  );

  for (const rawLine of raw.split("\n")) {
    const line = rawLine.trimEnd();

    // Kommentare und Leerzeilen übernehmen
    if (!line || line.startsWith("#")) {
      outputLines.push(line);
      continue;
    }

    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;

    const key = line.slice(0, eqIdx).trim();
    const value = line.slice(eqIdx + 1).trim();

    if (key in mergedEnv) {
      // Erstes Vorkommen gewinnt – Konflikt melden
      console.log(
        yellow(
          `  ⚠  Konflikt: "${key}" aus packages/${pkg} überschreibt nicht (bereits gesetzt)`,
        ),
      );
      outputLines.push(`# KONFLIKT – bereits gesetzt: ${line}`);
    } else {
      mergedEnv[key] = value;
      outputLines.push(line);
    }
  }

  outputLines.push("");
  console.log(green(`  ✓  packages/${pkg}/${label.split(" ")[0]} eingelesen`));
}

// ── 2. infrastructure/.env schreiben ──────────────────────────────────────────
writeFileSync(join(INFRA, ".env"), outputLines.join("\n"));
console.log(green("\n  ✓  infrastructure/.env erstellt"));

// ── 3. Template-Dateien kopieren ───────────────────────────────────────────────
const filesToCopy = [
  ["docker-compose.template.yml", "docker-compose.yml"],
  ["nginx.conf", "nginx.conf"],
  ["uploads.ini", "uploads.ini"],
];

for (const [src, dest] of filesToCopy) {
  const srcPath = join(TEMPLATES, src);
  const destPath = join(INFRA, dest);
  if (!existsSync(srcPath)) {
    console.log(red(`  ✗  Template nicht gefunden: templates/${src}`));
    continue;
  }
  copyFileSync(srcPath, destPath);
  console.log(green(`  ✓  ${dest} kopiert`));
}

// ── 4. Fertig ──────────────────────────────────────────────────────────────────
console.log(bold("\n✅ Build fertig! Starte die Container mit:\n"));
console.log("   cd infrastructure");
console.log("   docker compose up\n");
