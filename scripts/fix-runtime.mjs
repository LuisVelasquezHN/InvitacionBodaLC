// El adaptador @astrojs/vercel solo conoce hasta cierta versión de Node y, si
// la versión del build es más nueva, escribe un runtime antiguo en las
// funciones. Este script alinea el runtime de todas las funciones con la
// versión de Node con la que Vercel hace el build (la de "engines" en package.json).
import { readFileSync, writeFileSync, readdirSync, existsSync } from "fs";
import { join } from "path";

const functionsDir = ".vercel/output/functions";
const runtime = `nodejs${process.versions.node.split(".")[0]}.x`;

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (!entry.isDirectory()) continue;
    if (entry.name.endsWith(".func")) {
      const configPath = join(full, ".vc-config.json");
      if (!existsSync(configPath)) continue;
      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      if (config.runtime !== runtime) {
        console.log(`✓ ${full}: ${config.runtime} → ${runtime}`);
        config.runtime = runtime;
        writeFileSync(configPath, JSON.stringify(config, null, "\t"));
      }
    } else {
      walk(full);
    }
  }
}

if (existsSync(functionsDir)) walk(functionsDir);
else console.log("⚠ No se encontró .vercel/output/functions (¿build estático?)");
