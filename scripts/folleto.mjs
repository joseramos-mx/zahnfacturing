// Hace el PDF de la lista de precios a partir de la página /folleto.
// Con el sitio corriendo: node scripts/folleto.mjs http://localhost:3000
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const url = `${process.argv[2] ?? "http://localhost:3000"}/folleto`;
const navegador = process.env.NAVEGADOR ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const perfil = mkdtempSync(join(tmpdir(), "folleto-"));
execFileSync(
  navegador,
  ["--headless", "--disable-gpu", `--user-data-dir=${perfil}`, "--virtual-time-budget=5000", "--no-pdf-header-footer", `--print-to-pdf=${resolve("public/lista-de-precios-zahnfacturing.pdf")}`, url],
  { stdio: "ignore", timeout: 60000 },
);
try {
  rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
} catch {} // el navegador puede tardar en soltar su carpeta
