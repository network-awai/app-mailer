import { execFileSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptsDir = import.meta.dirname;
const defaultRepoRoot = resolve(scriptsDir, "..");

const SKIP_DIRS = new Set([".git", "node_modules", ".agent-output", "dist", "target", "build"]);
const FORBIDDEN_NPM_CMD_RE = new RegExp(`\\b${"np"}m\\s+`, "i");

export interface MailerSurfaceAudit {
  readonly packageManager: string;
  readonly nodeEngine: string;
  readonly aiueosComponent: string;
  readonly aiueosWasm: string;
  readonly aiueosExports: readonly string[];
  readonly aiueosEffectsEmpty: boolean;
  readonly aiueosMemoryPages: number;
  readonly aiueosFuelLimit: number;
  readonly protoPackage: string;
  readonly protoService: string;
  readonly protoEmailStatuses: readonly string[];
  readonly sdkRegenVerified: boolean;
}

export interface HygieneReport {
  readonly ok: boolean;
  readonly repoRoot: string;
  readonly shellScripts: string[];
  readonly mjsFiles: string[];
  readonly packageLockfiles: string[];
  readonly yarnLockfiles: string[];
  readonly npmCommandHits: string[];
  readonly surface: MailerSurfaceAudit;
  readonly errors: string[];
}

export function parseAiueosMailerRoute(edn: string) {
  const componentMatch = edn.match(/:aiueos\/component\s+(:[a-z0-9/_-]+)/);
  const wasmMatch = edn.match(/:aiueos\/wasm\s+"([^"]+)"/);
  const exportsMatch = edn.match(/:aiueos\/exports\s+#\{([^}]*)\}/s);
  const effectsMatch = edn.match(/:aiueos\/effects\s+#\{([^}]*)\}/s);
  const memMatch = edn.match(/:memory-pages\s+(\d+)/);
  const fuelMatch = edn.match(/:fuel\s+(\d+)/);

  if (!componentMatch || !wasmMatch || !exportsMatch || !effectsMatch || !memMatch || !fuelMatch) {
    throw new Error("Failed to parse required fields from aiueos/mailer-route.edn");
  }

  const exports = exportsMatch[1].trim().split(/\s+/).filter(Boolean);
  const effects = effectsMatch[1].trim().split(/\s+/).filter(Boolean);

  return {
    component: componentMatch[1],
    wasm: wasmMatch[1],
    exports,
    effectsEmpty: effects.length === 0,
    memoryPages: Number.parseInt(memMatch[1], 10),
    fuelLimit: Number.parseInt(fuelMatch[1], 10),
  };
}

export function parseMailerProto(proto: string) {
  const pkgMatch = proto.match(/^\s*package\s+([a-z0-9_.]+);/m);
  const serviceMatch = proto.match(/^\s*service\s+([A-Za-z0-9_]+)\s*\{/m);
  const enumBlock = proto.match(/enum\s+EmailStatusType\s*\{([^}]*)\}/s);
  if (!pkgMatch || !serviceMatch || !enumBlock) {
    throw new Error("Failed to parse required fields from proto/v1/mailer.proto");
  }
  const emailStatuses = [...enumBlock[1].matchAll(/^\s*(EMAIL_STATUS_TYPE_[A-Z_]+)\s*=\s*\d+;/gm)].map(
    (m) => m[1],
  );
  return {
    protoPackage: pkgMatch[1],
    protoService: serviceMatch[1],
    protoEmailStatuses: emailStatuses,
  };
}

export interface HygieneOptions {
  readonly repoRoot?: string;
  readonly verifySdkRegen?: boolean;
}

export async function runHygieneCheck(options: HygieneOptions = {}): Promise<HygieneReport> {
  const repoRoot = options.repoRoot ?? defaultRepoRoot;
  const verifySdkRegen = options.verifySdkRegen !== false;
  const shellScripts: string[] = [];
  const mjsFiles: string[] = [];
  const packageLockfiles: string[] = [];
  const yarnLockfiles: string[] = [];
  const npmCommandHits: string[] = [];

  async function walk(dir: string): Promise<void> {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile()) {
        const rel = full.slice(repoRoot.length + 1).replaceAll("\\", "/");
        if (entry.name.endsWith(".sh")) shellScripts.push(rel);
        if (entry.name.endsWith(`.${"m"}js`)) mjsFiles.push(rel);
        if (entry.name === "package-lock.json") packageLockfiles.push(rel);
        if (entry.name === "yarn.lock") yarnLockfiles.push(rel);

        const isCheckedSurface =
          rel === "package.json" ||
          rel.startsWith(".github/workflows/") ||
          rel.startsWith("scripts/") ||
          rel.startsWith("otehon/") && rel.endsWith(".mts") ||
          rel.startsWith("osdk/") && rel.endsWith(".mts");
        if (isCheckedSurface) {
          const text = await readFile(full, "utf8");
          if (FORBIDDEN_NPM_CMD_RE.test(text)) {
            npmCommandHits.push(rel);
          }
        }
      }
    }
  }

  await walk(repoRoot);
  shellScripts.sort();
  mjsFiles.sort();
  packageLockfiles.sort();
  yarnLockfiles.sort();
  npmCommandHits.sort();

  const rootPkg = JSON.parse(await readFile(join(repoRoot, "package.json"), "utf8")) as {
    packageManager?: string;
    engines?: { node?: string };
  };
  const packageManager = String(rootPkg.packageManager ?? "");
  const nodeEngine = String(rootPkg.engines?.node ?? "");

  const aiueosEdn = await readFile(join(repoRoot, "aiueos/mailer-route.edn"), "utf8");
  const mailerProto = await readFile(join(repoRoot, "proto/v1/mailer.proto"), "utf8");
  const aiueos = parseAiueosMailerRoute(aiueosEdn);
  const proto = parseMailerProto(mailerProto);

  const errors: string[] = [];
  if (shellScripts.length > 0) {
    errors.push(`Forbidden .sh files found: ${shellScripts.join(", ")}`);
  }
  if (mjsFiles.length > 0) {
    errors.push(`Forbidden .mjs files found: ${mjsFiles.join(", ")}`);
  }
  if (packageLockfiles.length > 0) {
    errors.push(`Forbidden package-lock.json files found: ${packageLockfiles.join(", ")}`);
  }
  if (yarnLockfiles.length > 0) {
    errors.push(`Forbidden yarn.lock files found: ${yarnLockfiles.join(", ")}`);
  }
  if (npmCommandHits.length > 0) {
    errors.push(`Forbidden legacy-pm command references found in: ${npmCommandHits.join(", ")}`);
  }
  if (!packageManager.startsWith("pnpm@")) {
    errors.push(`Root package.json packageManager must enforce pnpm (got "${packageManager}")`);
  }
  if (!nodeEngine.includes(">=24")) {
    errors.push(`Root package.json engines.node must enforce >=24.0.0 (got "${nodeEngine}")`);
  }
  if (aiueos.component !== ":app/mailer-route") {
    errors.push(`aiueos/mailer-route.edn component mismatch: ${aiueos.component}`);
  }
  if (!aiueos.effectsEmpty) {
    errors.push("aiueos/mailer-route.edn must declare pure :aiueos/effects #{}");
  }
  if (proto.protoPackage !== "mailer" || proto.protoService !== "MailerService") {
    errors.push(`proto/v1/mailer.proto package/service mismatch: ${proto.protoPackage}/${proto.protoService}`);
  }

  let sdkRegenVerified = false;
  if (verifySdkRegen) {
    try {
      execFileSync(process.execPath, [join(repoRoot, "osdk", "generate-sdk.mts")], {
        cwd: repoRoot,
        stdio: "pipe",
      });
      sdkRegenVerified = true;
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      errors.push(`OSDK regeneration determinism check failed: ${msg}`);
    }
  }

  return {
    ok: errors.length === 0,
    repoRoot,
    shellScripts,
    mjsFiles,
    packageLockfiles,
    yarnLockfiles,
    npmCommandHits,
    surface: {
      packageManager,
      nodeEngine,
      aiueosComponent: aiueos.component,
      aiueosWasm: aiueos.wasm,
      aiueosExports: aiueos.exports,
      aiueosEffectsEmpty: aiueos.effectsEmpty,
      aiueosMemoryPages: aiueos.memoryPages,
      aiueosFuelLimit: aiueos.fuelLimit,
      protoPackage: proto.protoPackage,
      protoService: proto.protoService,
      protoEmailStatuses: proto.protoEmailStatuses,
      sdkRegenVerified,
    },
    errors,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const skipSdkRegen = process.argv.includes("--skip-sdk-regen");
  const report = await runHygieneCheck({ verifySdkRegen: !skipSdkRegen });
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) {
    process.exit(1);
  }
}
