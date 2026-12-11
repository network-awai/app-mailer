import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, realpathSync } from "node:fs";
import { delimiter, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export interface PinnedRepositories {
  readonly apexHead: string;
  readonly kbbHead: string;
  readonly kotobaCommits: readonly [string, string];
}

export const PINNED_REFS: PinnedRepositories = {
  apexHead: "ce099ef5e1c2c054c7d51ff8a72403c56e5ab5ac",
  kbbHead: "1675e6aab65d5a99e37840cc5012bc2eca6f4a07",
  kotobaCommits: [
    "b7d31a1ee3aafdb4c33dd9f7d6b94ae423393b64",
    "b2ae9f9fa598bc1b9a7462b68f93571af8540570",
  ],
};

export const OTEHON_TEST_SPECS = [
  {
    source: "otehon/test/mail/private_mail_test.cljc",
    staged: "mail/private_mail_test.cljs",
  },
  {
    source: "otehon/test/mail/private_mail_delivery_test.cljc",
    staged: "mail/private_mail_delivery_test.cljs",
  },
  {
    source: "otehon/test/mail/passkey_seal_test.cljc",
    staged: "mail/passkey_seal_test.cljs",
  },
  {
    source: "otehon/test/mail/snapshot_host_test.cljc",
    staged: "mail/snapshot_host_test.cljs",
  },
  {
    source: "otehon/test/mail/browser_delivery_host_test.cljc",
    staged: "mail/browser_delivery_host_test.cljs",
  },
  {
    source: "otehon/test/mail/browser_local_delivery_test.cljc",
    staged: "mail/browser_local_delivery_test.cljs",
  },
  {
    source: "otehon/test/mail/browser_revocation_delivery_test.cljc",
    staged: "mail/browser_revocation_delivery_test.cljs",
  },
] as const;

export const OTEHON_TEST_NAMESPACES = [
  "mail.browser-delivery-host-test",
  "mail.browser-local-delivery-test",
  "mail.browser-revocation-delivery-test",
  "mail.snapshot-host-test",
  "mail.private-mail-test",
  "mail.private-mail-delivery-test",
  "mail.passkey-seal-test",
] as const;

export interface ParsedVerifyArgs {
  readonly apexCheckout: string;
  readonly kotobaRepository: string;
  readonly kbbCheckout: string;
  readonly dryRun: boolean;
  readonly json: boolean;
}

export interface VerifyLocalPlan {
  readonly ok: true;
  readonly dryRun: boolean;
  readonly repoRoot: string;
  readonly apex: string;
  readonly kotoba: string;
  readonly kbb: string;
  readonly pinnedRefs: PinnedRepositories;
  readonly stagingDir: string;
  readonly depsDir: string;
  readonly testSrcDir: string;
  readonly envelopeDir: string;
  readonly dangoDir: string;
  readonly packageManager: "pnpm";
  readonly stagers: {
    readonly envelope: string | null;
    readonly dango: string | null;
  };
  readonly classpathEntries: readonly string[];
  readonly classpath: string;
  readonly testSpecs: ReadonlyArray<{ source: string; destination: string }>;
  readonly testNamespaces: readonly string[];
  readonly kbbCli: string;
  readonly executedSuites: readonly string[];
}

export class VerifyUsageError extends Error {
  readonly exitCode = 2;

  constructor(message: string) {
    super(message);
    this.name = "VerifyUsageError";
  }
}

export function parseVerifyArgs(argv: readonly string[]): ParsedVerifyArgs {
  let dryRun = false;
  let json = false;
  const positional: string[] = [];

  for (const arg of argv) {
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--json") {
      json = true;
    } else if (arg === "-h" || arg === "--help") {
      throw new VerifyUsageError(
        "usage: node otehon/verify-local.mts [--dry-run] [--json] APEX_CHECKOUT KOTOBA_REPOSITORY KBB_CHECKOUT",
      );
    } else if (arg.startsWith("-")) {
      throw new VerifyUsageError(
        `Unknown option "${arg}". usage: node otehon/verify-local.mts [--dry-run] [--json] APEX_CHECKOUT KOTOBA_REPOSITORY KBB_CHECKOUT`,
      );
    } else {
      positional.push(arg);
    }
  }

  if (positional.length !== 3) {
    throw new VerifyUsageError(
      "usage: node otehon/verify-local.mts [--dry-run] [--json] APEX_CHECKOUT KOTOBA_REPOSITORY KBB_CHECKOUT",
    );
  }

  return {
    apexCheckout: positional[0],
    kotobaRepository: positional[1],
    kbbCheckout: positional[2],
    dryRun,
    json,
  };
}

function runGit(repoPath: string, args: readonly string[]): string {
  return execFileSync("git", ["-C", repoPath, ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

function assertCleanWorktree(label: string, repoPath: string): void {
  try {
    execFileSync("git", ["-C", repoPath, "diff", "--quiet"], { stdio: "ignore" });
  } catch {
    throw new Error(`${label} checkout has unstaged modifications: ${repoPath}`);
  }
  try {
    execFileSync("git", ["-C", repoPath, "diff", "--cached", "--quiet"], { stdio: "ignore" });
  } catch {
    throw new Error(`${label} checkout has staged uncommitted modifications: ${repoPath}`);
  }
}

function assertCommitPresent(label: string, repoPath: string, commitHash: string): void {
  try {
    execFileSync("git", ["-C", repoPath, "cat-file", "-e", `${commitHash}^{commit}`], {
      stdio: "ignore",
    });
  } catch {
    throw new Error(`${label} repository is missing required commit ${commitHash}: ${repoPath}`);
  }
}

function resolveRealDirectory(label: string, candidate: string): string {
  const abs = resolve(candidate);
  if (!existsSync(abs)) {
    throw new Error(`${label} path does not exist: ${candidate}`);
  }
  return realpathSync(abs);
}

function resolveStagerScript(ownerStoreDir: string, stem: string): string | null {
  const legacyExt = `${"m"}js`;
  const candidates = [`${stem}.mts`, `${stem}.ts`, `${stem}.js`, `${stem}.${legacyExt}`];
  for (const filename of candidates) {
    const full = join(ownerStoreDir, filename);
    if (existsSync(full)) {
      return full;
    }
  }
  return null;
}

export interface VerifyLocalOptions {
  readonly apexCheckout: string;
  readonly kotobaRepository: string;
  readonly kbbCheckout: string;
  readonly dryRun?: boolean;
  readonly repoRoot?: string;
  readonly pinnedRefs?: PinnedRepositories;
}

export function verifyLocal(options: VerifyLocalOptions): VerifyLocalPlan {
  const pinnedRefs = options.pinnedRefs ?? PINNED_REFS;
  const dryRun = options.dryRun === true;
  const repoRoot = realpathSync(options.repoRoot ?? resolve(import.meta.dirname, ".."));

  const apex = resolveRealDirectory("APEX_CHECKOUT", options.apexCheckout);
  const kotoba = resolveRealDirectory("KOTOBA_REPOSITORY", options.kotobaRepository);
  const kbb = resolveRealDirectory("KBB_CHECKOUT", options.kbbCheckout);

  const actualApexHead = runGit(apex, ["rev-parse", "HEAD"]);
  if (actualApexHead !== pinnedRefs.apexHead) {
    throw new Error(
      `APEX_CHECKOUT HEAD mismatch: expected ${pinnedRefs.apexHead}, got ${actualApexHead}`,
    );
  }

  const actualKbbHead = runGit(kbb, ["rev-parse", "HEAD"]);
  if (actualKbbHead !== pinnedRefs.kbbHead) {
    throw new Error(
      `KBB_CHECKOUT HEAD mismatch: expected ${pinnedRefs.kbbHead}, got ${actualKbbHead}`,
    );
  }

  assertCleanWorktree("APEX_CHECKOUT", apex);
  assertCleanWorktree("KBB_CHECKOUT", kbb);

  for (const commitHash of pinnedRefs.kotobaCommits) {
    assertCommitPresent("KOTOBA_REPOSITORY", kotoba, commitHash);
  }

  for (const spec of OTEHON_TEST_SPECS) {
    const srcPath = join(repoRoot, spec.source);
    if (!existsSync(srcPath)) {
      throw new Error(`Missing Otehon test specification: ${srcPath}`);
    }
  }

  const agentOutputRoot = join(repoRoot, ".agent-output");
  const stagingDir = dryRun
    ? join(agentOutputRoot, "mail-check.DRYRUN")
    : (() => {
        mkdirSync(agentOutputRoot, { recursive: true });
        return mkdtempSync(join(agentOutputRoot, "mail-check."));
      })();

  const depsDir = join(stagingDir, "deps");
  const testSrcDir = join(stagingDir, "test-src");
  const testMailDir = join(testSrcDir, "mail");
  const envelopeDir = join(stagingDir, "envelope");
  const dangoDir = join(stagingDir, "dango");
  const ownerStoreDir = join(apex, "otehon", "owner-store");
  const kbbCli = join(kbb, "cli.js");

  const stagers = {
    envelope: resolveStagerScript(ownerStoreDir, "stage"),
    dango: resolveStagerScript(ownerStoreDir, "stage-dango"),
  };

  const classpathEntries = [
    dangoDir,
    envelopeDir,
    join(ownerStoreDir, "lib"),
    join(repoRoot, "otehon", "src"),
    testSrcDir,
  ] as const;
  const classpath = classpathEntries.join(delimiter);

  const testSpecs = OTEHON_TEST_SPECS.map((spec) => ({
    source: join(repoRoot, spec.source),
    destination: join(testSrcDir, spec.staged),
  }));

  if (dryRun) {
    return {
      ok: true,
      dryRun: true,
      repoRoot,
      apex,
      kotoba,
      kbb,
      pinnedRefs,
      stagingDir,
      depsDir,
      testSrcDir,
      envelopeDir,
      dangoDir,
      packageManager: "pnpm",
      stagers,
      classpathEntries,
      classpath,
      testSpecs,
      testNamespaces: OTEHON_TEST_NAMESPACES,
      kbbCli,
      executedSuites: [],
    };
  }

  mkdirSync(depsDir, { recursive: true });
  mkdirSync(testMailDir, { recursive: true });

  const ownerPackageJson = join(ownerStoreDir, "package.json");
  if (!existsSync(ownerPackageJson)) {
    throw new Error(`Missing owner-store package.json: ${ownerPackageJson}`);
  }
  copyFileSync(ownerPackageJson, join(depsDir, "package.json"));

  const ownerPnpmLock = join(ownerStoreDir, "pnpm-lock.yaml");
  const pnpmArgs = ["install", "--ignore-scripts", "--dir", depsDir];
  if (existsSync(ownerPnpmLock)) {
    copyFileSync(ownerPnpmLock, join(depsDir, "pnpm-lock.yaml"));
    pnpmArgs.push("--frozen-lockfile");
  }
  execFileSync("pnpm", pnpmArgs, { stdio: "inherit" });

  if (!stagers.envelope) {
    throw new Error(`Missing owner-store envelope stager script in ${ownerStoreDir}`);
  }
  if (!stagers.dango) {
    throw new Error(`Missing owner-store dango stager script in ${ownerStoreDir}`);
  }

  execFileSync(process.execPath, [stagers.envelope, kotoba, envelopeDir], { stdio: "inherit" });
  execFileSync(process.execPath, [stagers.dango, kotoba, dangoDir], { stdio: "inherit" });

  for (const spec of testSpecs) {
    copyFileSync(spec.source, spec.destination);
  }

  if (!existsSync(kbbCli)) {
    throw new Error(`Missing kbb CLI entrypoint: ${kbbCli}`);
  }

  const executedSuites: string[] = [];
  for (const namespace of OTEHON_TEST_NAMESPACES) {
    execFileSync(
      process.execPath,
      [kbbCli, "-cp", classpath, "-e", `(require (quote ${namespace}))`],
      { cwd: depsDir, stdio: "inherit" },
    );
    executedSuites.push(namespace);
  }

  return {
    ok: true,
    dryRun: false,
    repoRoot,
    apex,
    kotoba,
    kbb,
    pinnedRefs,
    stagingDir,
    depsDir,
    testSrcDir,
    envelopeDir,
    dangoDir,
    packageManager: "pnpm",
    stagers,
    classpathEntries,
    classpath,
    testSpecs,
    testNamespaces: OTEHON_TEST_NAMESPACES,
    kbbCli,
    executedSuites,
  };
}

export function formatVerifyLocalOutput(plan: VerifyLocalPlan, json: boolean): string {
  if (json) {
    return `${JSON.stringify(plan, null, 2)}\n`;
  }
  if (plan.dryRun) {
    return `Mail local verification dry-run plan ready (${plan.testNamespaces.length} suites): ${plan.stagingDir}\n`;
  }
  return `Mail local test evidence: ${plan.stagingDir}\n`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const parsed = parseVerifyArgs(process.argv.slice(2));
    const plan = verifyLocal({
      apexCheckout: parsed.apexCheckout,
      kotobaRepository: parsed.kotobaRepository,
      kbbCheckout: parsed.kbbCheckout,
      dryRun: parsed.dryRun,
    });
    process.stdout.write(formatVerifyLocalOutput(plan, parsed.json));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    process.exit(error instanceof VerifyUsageError ? error.exitCode : 1);
  }
}
