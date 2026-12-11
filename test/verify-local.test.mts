import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import {
  OTEHON_TEST_NAMESPACES,
  OTEHON_TEST_SPECS,
  PINNED_REFS,
  formatVerifyLocalOutput,
  parseVerifyArgs,
  verifyLocal,
} from "../otehon/verify-local.mts";

const repoRoot = resolve(import.meta.dirname, "..");
const verifyScriptPath = join(repoRoot, "otehon", "verify-local.mts");

function initTempGitRepo(dir: string, commits: ReadonlyArray<{ file: string; content: string; msg: string }>): string[] {
  execFileSync("git", ["init", "-q", dir], { stdio: "ignore" });
  execFileSync("git", ["-C", dir, "config", "user.name", "Awai Mailer Test"], { stdio: "ignore" });
  execFileSync("git", ["-C", dir, "config", "user.email", "test@awai.invalid"], { stdio: "ignore" });
  const hashes: string[] = [];
  for (const commit of commits) {
    writeFileSync(join(dir, commit.file), commit.content, "utf8");
    execFileSync("git", ["-C", dir, "add", commit.file], { stdio: "ignore" });
    execFileSync("git", ["-C", dir, "commit", "-q", "-m", commit.msg], { stdio: "ignore" });
    const sha = execFileSync("git", ["-C", dir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    hashes.push(sha);
  }
  return hashes;
}

function createFixtureRepos(baseDir: string) {
  const apexDir = join(baseDir, "apex");
  const kotobaDir = join(baseDir, "kotoba");
  const kbbDir = join(baseDir, "kbb");
  const [apexHead] = initTempGitRepo(apexDir, [
    { file: "README.txt", content: "apex fixture\n", msg: "init apex" },
  ]);
  const [kotobaCommit1, kotobaCommit2] = initTempGitRepo(kotobaDir, [
    { file: "envelope.txt", content: "kotoba envelope\n", msg: "commit 1" },
    { file: "dango.txt", content: "kotoba dango\n", msg: "commit 2" },
  ]);
  const [kbbHead] = initTempGitRepo(kbbDir, [
    { file: "cli.js", content: "process.exit(0);\n", msg: "init kbb" },
  ]);

  return {
    apexDir,
    kotobaDir,
    kbbDir,
    pins: {
      apexHead,
      kbbHead,
      kotobaCommits: [kotobaCommit1, kotobaCommit2] as const,
    },
  };
}

test("PINNED_REFS preserves the exact commit hashes from legacy verify-local.sh", () => {
  assert.equal(PINNED_REFS.apexHead, "ce099ef5e1c2c054c7d51ff8a72403c56e5ab5ac");
  assert.equal(PINNED_REFS.kbbHead, "1675e6aab65d5a99e37840cc5012bc2eca6f4a07");
  assert.deepEqual(PINNED_REFS.kotobaCommits, [
    "b7d31a1ee3aafdb4c33dd9f7d6b94ae423393b64",
    "b2ae9f9fa598bc1b9a7462b68f93571af8540570",
  ]);
  assert.equal(OTEHON_TEST_SPECS.length, 7);
  assert.equal(OTEHON_TEST_NAMESPACES.length, 7);
});

test("CLI exits with code 2 on missing or unknown arguments", () => {
  const missing = spawnSync(process.execPath, [verifyScriptPath], { encoding: "utf8" });
  assert.equal(missing.status, 2);
  assert.match(missing.stderr, /usage: node otehon\/verify-local\.mts/);

  const unknown = spawnSync(
    process.execPath,
    [verifyScriptPath, "--bogus-flag", "a", "b", "c"],
    { encoding: "utf8" },
  );
  assert.equal(unknown.status, 2);
  assert.match(unknown.stderr, /Unknown option "--bogus-flag"/);

  const parsed = parseVerifyArgs(["--dry-run", "--json", "/a", "/b", "/c"]);
  assert.deepEqual(parsed, {
    apexCheckout: "/a",
    kotobaRepository: "/b",
    kbbCheckout: "/c",
    dryRun: true,
    json: true,
  });
});

test("CLI fails closed when pinned commit hash does not match", () => {
  const workDir = mkdtempSync(join(tmpdir(), "mailer-verify-mismatch-"));
  try {
    const fixture = createFixtureRepos(workDir);
    const res = spawnSync(
      process.execPath,
      [verifyScriptPath, "--dry-run", "--json", fixture.apexDir, fixture.kotobaDir, fixture.kbbDir],
      { encoding: "utf8" },
    );
    assert.equal(res.status, 1);
    assert.match(res.stderr, /APEX_CHECKOUT HEAD mismatch/);
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
});

test("verifyLocal fails closed on kbb hash mismatch and missing kotoba commit", () => {
  const workDir = mkdtempSync(join(tmpdir(), "mailer-verify-pins-"));
  try {
    const fixture = createFixtureRepos(workDir);
    assert.throws(
      () =>
        verifyLocal({
          apexCheckout: fixture.apexDir,
          kotobaRepository: fixture.kotobaDir,
          kbbCheckout: fixture.kbbDir,
          dryRun: true,
          repoRoot,
          pinnedRefs: {
            apexHead: fixture.pins.apexHead,
            kbbHead: "0000000000000000000000000000000000000000",
            kotobaCommits: fixture.pins.kotobaCommits,
          },
        }),
      /KBB_CHECKOUT HEAD mismatch/,
    );

    assert.throws(
      () =>
        verifyLocal({
          apexCheckout: fixture.apexDir,
          kotobaRepository: fixture.kotobaDir,
          kbbCheckout: fixture.kbbDir,
          dryRun: true,
          repoRoot,
          pinnedRefs: {
            apexHead: fixture.pins.apexHead,
            kbbHead: fixture.pins.kbbHead,
            kotobaCommits: [fixture.pins.kotobaCommits[0], "1111111111111111111111111111111111111111"],
          },
        }),
      /KOTOBA_REPOSITORY repository is missing required commit/,
    );
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
});

test("verifyLocal fails closed when apex or kbb working tree is dirty (unstaged or staged)", () => {
  const workDir = mkdtempSync(join(tmpdir(), "mailer-verify-dirty-"));
  try {
    const fixture = createFixtureRepos(workDir);

    // Unstaged modification in apex
    writeFileSync(join(fixture.apexDir, "README.txt"), "dirty unstaged\n", "utf8");
    assert.throws(
      () =>
        verifyLocal({
          apexCheckout: fixture.apexDir,
          kotobaRepository: fixture.kotobaDir,
          kbbCheckout: fixture.kbbDir,
          dryRun: true,
          repoRoot,
          pinnedRefs: fixture.pins,
        }),
      /APEX_CHECKOUT checkout has unstaged modifications/,
    );

    // Staged modification in apex
    execFileSync("git", ["-C", fixture.apexDir, "add", "README.txt"], { stdio: "ignore" });
    assert.throws(
      () =>
        verifyLocal({
          apexCheckout: fixture.apexDir,
          kotobaRepository: fixture.kotobaDir,
          kbbCheckout: fixture.kbbDir,
          dryRun: true,
          repoRoot,
          pinnedRefs: fixture.pins,
        }),
      /APEX_CHECKOUT checkout has staged uncommitted modifications/,
    );

    // Restore apex, dirty kbb
    execFileSync("git", ["-C", fixture.apexDir, "reset", "-q", "--hard", "HEAD"], { stdio: "ignore" });
    writeFileSync(join(fixture.kbbDir, "cli.js"), "process.exit(1);\n", "utf8");
    assert.throws(
      () =>
        verifyLocal({
          apexCheckout: fixture.apexDir,
          kotobaRepository: fixture.kotobaDir,
          kbbCheckout: fixture.kbbDir,
          dryRun: true,
          repoRoot,
          pinnedRefs: fixture.pins,
        }),
      /KBB_CHECKOUT checkout has unstaged modifications/,
    );

    // Staged modification in kbb
    execFileSync("git", ["-C", fixture.kbbDir, "add", "cli.js"], { stdio: "ignore" });
    assert.throws(
      () =>
        verifyLocal({
          apexCheckout: fixture.apexDir,
          kotobaRepository: fixture.kotobaDir,
          kbbCheckout: fixture.kbbDir,
          dryRun: true,
          repoRoot,
          pinnedRefs: fixture.pins,
        }),
      /KBB_CHECKOUT checkout has staged uncommitted modifications/,
    );
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
});

test("verifyLocal passes clean pinned repos and --dry-run --json emits all 7 suites and classpath", () => {
  const workDir = mkdtempSync(join(tmpdir(), "mailer-verify-valid-"));
  try {
    const fixture = createFixtureRepos(workDir);
    const plan = verifyLocal({
      apexCheckout: fixture.apexDir,
      kotobaRepository: fixture.kotobaDir,
      kbbCheckout: fixture.kbbDir,
      dryRun: true,
      repoRoot,
      pinnedRefs: fixture.pins,
    });

    assert.equal(plan.ok, true);
    assert.equal(plan.dryRun, true);
    assert.equal(plan.packageManager, "pnpm");
    assert.deepEqual(plan.testNamespaces, [
      "mail.browser-delivery-host-test",
      "mail.browser-local-delivery-test",
      "mail.browser-revocation-delivery-test",
      "mail.snapshot-host-test",
      "mail.private-mail-test",
      "mail.private-mail-delivery-test",
      "mail.passkey-seal-test",
    ]);
    assert.equal(plan.testSpecs.length, 7);
    assert.equal(plan.classpathEntries.length, 5);
    assert.ok(plan.classpath.includes("otehon/src"));
    assert.ok(plan.classpath.includes("test-src"));
    assert.ok(plan.stagingDir.includes(".agent-output/mail-check."));

    const emittedJson = JSON.parse(formatVerifyLocalOutput(plan, true)) as typeof plan;
    assert.equal(emittedJson.ok, true);
    assert.equal(emittedJson.testNamespaces.length, 7);
    assert.equal(emittedJson.classpath, plan.classpath);
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
});
