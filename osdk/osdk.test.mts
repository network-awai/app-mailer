import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { OTEHON_TEST_NAMESPACES, PINNED_REFS } from "../otehon/verify-local.mts";
import { parseAiueosMailerRoute, parseMailerProto } from "../scripts/check-hygiene.mts";
import { runOsdkCli, verifySdkManifestIntegrity } from "./cli.mts";
import {
  AIUEOS_MAILER_ROUTE,
  EMAIL_STATUS_TYPES,
  GREEN_CROSS_POLICY,
  MAILER_NSID_PREFIX,
  ONTOLOGY_RID,
  PRIVATE_MAIL_SCHEMA,
} from "./constants.mts";
import {
  $Objects,
  assertSafeEndpoint,
  createMailerOsdkRuntime,
  executeWithGovernance,
  runGovernedAction,
} from "./runtime.mts";

const repoRoot = resolve(import.meta.dirname, "..");

const ISSUED_AT = "2026-12-12T00:00:00.000Z";
const SEALED_AT = "2026-12-12T00:05:00.000Z";
const EXPIRES_AT = "2026-12-12T01:00:00.000Z";
const STALE_SEALED_AT = "2026-12-12T02:00:00.000Z";
const REVOKED_AT = "2026-12-12T00:10:00.000Z";

const SNAPSHOT_CID = "bafkreifxdexoyf3ubugubbw2ywsxpglstcpr72gytkdftfyqrv37jk7ouy";
const CIPHERTEXT_CID = "bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku";
const SECOND_CIPHERTEXT_CID = "bafkreigaknpexyvxt76zgkitavbwx6ejgfheup5oybpm77f3pxzrvwpfdi";
const SHA_A = "a".repeat(64);
const SHA_B = "b".repeat(64);
const SHA_C = "c".repeat(64);

function baseRouteParams() {
  return {
    ruleId: "rule-mailer-001",
    nsidPrefix: MAILER_NSID_PREFIX,
    wasmComponent: AIUEOS_MAILER_ROUTE.component,
    wasmFilename: AIUEOS_MAILER_ROUTE.wasm,
    routeDecision: "dispatcher",
    directReadAllowed: true,
    plaintextFallbackCount: 0,
    memoryPages: AIUEOS_MAILER_ROUTE.memoryPages,
    fuelLimit: AIUEOS_MAILER_ROUTE.fuelLimit,
    effectsEmpty: true,
    egressPermitted: false,
    verifiedAt: ISSUED_AT,
  };
}

function baseBindingParams() {
  return {
    bindingId: "binding-alice-001",
    aliasAddress: "alice@etzhayyim.com",
    holderDid: "did:web:alice.etzhayyim.com",
    credentialKeyFingerprint: SHA_C,
    isActive: true,
    egressPermitted: false,
    boundAt: ISSUED_AT,
  };
}

function baseSnapshotParams(overrides?: Record<string, unknown>) {
  return {
    snapshotId: "snap-001",
    tenantId: "tenant-local",
    holderDid: "did:web:alice.etzhayyim.com",
    snapshotCid: SNAPSHOT_CID,
    snapshotSha256: SHA_A,
    trustRootSha256: SHA_B,
    maxBytes: GREEN_CROSS_POLICY.maxSnapshotBytes,
    isRevoked: false,
    issuedAt: ISSUED_AT,
    expiresAt: EXPIRES_AT,
    egressPermitted: false,
    ...overrides,
  };
}

function baseEnvelopeParams(overrides?: Record<string, unknown>) {
  return {
    envelopeId: "env-001",
    messageId: "msg-001",
    schemaVersion: PRIVATE_MAIL_SCHEMA,
    ruleId: "rule-mailer-001",
    snapshotId: "snap-001",
    bindingId: "binding-alice-001",
    authorDid: "did:web:alice.etzhayyim.com",
    recipientCount: 2,
    ciphertextCid: CIPHERTEXT_CID,
    ciphertextSha256: SHA_A,
    emailStatus: "EMAIL_STATUS_TYPE_DELIVERED",
    bccSupported: false,
    egressPermitted: false,
    sealedAt: SEALED_AT,
    ...overrides,
  };
}

test("endpoint guard rejects non-loopback, forbidden gftd hosts, and reserved port 8788", () => {
  assert.equal(assertSafeEndpoint("http://127.0.0.1:18932").hostname, "127.0.0.1");
  assert.throws(() => assertSafeEndpoint("https://example.com"), /OSDK_NON_LOOPBACK_REFUSED/);
  assert.throws(() => assertSafeEndpoint("https://mail.gftd.co.jp"), /OSDK_FORBIDDEN_HOST/);
  assert.throws(
    () => assertSafeEndpoint("http://127.0.0.1:8788"),
    /OSDK_RESERVED_PORT_8788_REFUSED/,
  );
});

test("read-only parity with aiueos/mailer-route.edn and proto/v1/mailer.proto", async () => {
  const edn = await readFile(join(repoRoot, "aiueos/mailer-route.edn"), "utf8");
  const parsedEdn = parseAiueosMailerRoute(edn);
  assert.equal(parsedEdn.component, AIUEOS_MAILER_ROUTE.component);
  assert.equal(parsedEdn.wasm, AIUEOS_MAILER_ROUTE.wasm);
  assert.deepEqual(parsedEdn.exports, [...AIUEOS_MAILER_ROUTE.exports]);
  assert.equal(parsedEdn.effectsEmpty, true);
  assert.equal(parsedEdn.memoryPages, AIUEOS_MAILER_ROUTE.memoryPages);
  assert.equal(parsedEdn.fuelLimit, AIUEOS_MAILER_ROUTE.fuelLimit);

  const proto = await readFile(join(repoRoot, "proto/v1/mailer.proto"), "utf8");
  const parsedProto = parseMailerProto(proto);
  assert.equal(parsedProto.protoPackage, "mailer");
  assert.equal(parsedProto.protoService, "MailerService");
  assert.deepEqual(parsedProto.protoEmailStatuses, [...EMAIL_STATUS_TYPES]);
  assert.match(proto, /message\s+AliasAddress\s*\{/);
});

test("OSDK enforces VALIDATE_ONLY -> VALIDATE_AND_EXECUTE, persistence, link traversal, and revocation blocking", async () => {
  const storageDir = await mkdtemp(join(tmpdir(), "mailer-osdk-test-"));
  const storagePath = join(storageDir, "store.json");
  try {
    const runtime = createMailerOsdkRuntime({ storagePath });

    // Direct execute without prior VALIDATE_ONLY must fail closed
    const skipped = await runGovernedAction(
      runtime,
      "register-mail-route-rule",
      {
        ...baseRouteParams(),
        dryRunVerified: true,
        status: "verified",
      },
      "VALIDATE_AND_EXECUTE",
    );
    assert.equal(skipped.validationResult, "INVALID");
    assert.equal(skipped.executed, false);
    assert.match(skipped.failureMessages.join(" "), /MISSING_VALIDATE_ONLY_TICKET/);

    // Register route rule, binding, and fresh snapshot
    const routeExec = await executeWithGovernance(
      runtime,
      "register-mail-route-rule",
      baseRouteParams(),
      "VALIDATE_AND_EXECUTE",
    );
    assert.equal(routeExec.execution?.executed, true);

    const bindingExec = await executeWithGovernance(
      runtime,
      "register-mail-binding",
      baseBindingParams(),
      "VALIDATE_AND_EXECUTE",
    );
    assert.equal(bindingExec.execution?.executed, true);

    const snapExec = await executeWithGovernance(
      runtime,
      "register-delivery-authority-snapshot",
      baseSnapshotParams(),
      "VALIDATE_AND_EXECUTE",
    );
    assert.equal(snapExec.execution?.executed, true);

    // Envelope with stale sealedAt outside snapshot freshness window fails closed
    const staleEnv = await executeWithGovernance(
      runtime,
      "record-private-mail-envelope",
      baseEnvelopeParams({ envelopeId: "env-stale", sealedAt: STALE_SEALED_AT }),
      "VALIDATE_AND_EXECUTE",
    );
    assert.equal(staleEnv.validation.validationResult, "INVALID");
    assert.match(staleEnv.validation.failureMessages.join(" "), /DELIVERY_AUTHORITY_STALE/);

    // Valid envelope succeeds
    const envExec = await executeWithGovernance(
      runtime,
      "record-private-mail-envelope",
      baseEnvelopeParams(),
      "VALIDATE_AND_EXECUTE",
    );
    assert.equal(envExec.execution?.executed, true);

    // Record revocation receipt
    const revokeExec = await executeWithGovernance(
      runtime,
      "record-revocation-receipt",
      {
        revocationId: "rev-001",
        snapshotId: "snap-001",
        envelopeId: "env-001",
        tenantId: "tenant-local",
        revokedCid: CIPHERTEXT_CID,
        revocationScope: "local-browser-delivery",
        reasonCode: "user-requested",
        egressPermitted: false,
        revokedAt: REVOKED_AT,
      },
      "VALIDATE_AND_EXECUTE",
    );
    assert.equal(revokeExec.execution?.executed, true);

    // Any subsequent envelope referencing the revoked snapshot fails closed
    const blockedAfterRevoke = await executeWithGovernance(
      runtime,
      "record-private-mail-envelope",
      baseEnvelopeParams({ envelopeId: "env-after-revoke", ciphertextCid: SECOND_CIPHERTEXT_CID }),
      "VALIDATE_AND_EXECUTE",
    );
    assert.equal(blockedAfterRevoke.validation.validationResult, "INVALID");
    assert.match(
      blockedAfterRevoke.validation.failureMessages.join(" "),
      /DELIVERY_AUTHORITY_REVOKED/,
    );

    // Record Otehon verification run linked to MailRouteRule
    const runExec = await executeWithGovernance(
      runtime,
      "record-otehon-verification-run",
      {
        runId: "run-001",
        ruleId: "rule-mailer-001",
        executionPlane: "local-node24",
        apexCommit: PINNED_REFS.apexHead,
        kbbCommit: PINNED_REFS.kbbHead,
        kotobaCommitPrimary: PINNED_REFS.kotobaCommits[0],
        kotobaCommitSecondary: PINNED_REFS.kotobaCommits[1],
        suiteCount: OTEHON_TEST_NAMESPACES.length,
        cleanWorktreesVerified: true,
        dryRunOnly: true,
        egressPermitted: false,
        verifiedAt: REVOKED_AT,
      },
      "VALIDATE_AND_EXECUTE",
    );
    assert.equal(runExec.execution?.executed, true);

    // Reload from persisted storagePath and verify @osdk/client queries & link traversal
    const reloaded = createMailerOsdkRuntime({ storagePath });
    const rules = await reloaded.client($Objects.MailRouteRule).fetchPage();
    assert.equal(rules.data.length, 1);
    assert.equal(rules.data[0].ruleId, "rule-mailer-001");

    const linkedEnvelopes = await reloaded
      .client($Objects.MailRouteRule)
      .where({ ruleId: { $eq: "rule-mailer-001" } })
      .pivotTo("envelopes")
      .fetchPage();
    assert.equal(linkedEnvelopes.data.length, 1);
    assert.equal(linkedEnvelopes.data[0].envelopeId, "env-001");

    const linkedRevocations = await reloaded
      .client($Objects.PrivateMailEnvelope)
      .where({ envelopeId: { $eq: "env-001" } })
      .pivotTo("revocations")
      .fetchPage();
    assert.equal(linkedRevocations.data.length, 1);
    assert.equal(linkedRevocations.data[0].revocationId, "rev-001");

    const linkedRuns = await reloaded
      .client($Objects.MailRouteRule)
      .where({ ruleId: { $eq: "rule-mailer-001" } })
      .pivotTo("verificationRuns")
      .fetchPage();
    assert.equal(linkedRuns.data.length, 1);
    assert.equal(linkedRuns.data[0].runId, "run-001");
  } finally {
    await rm(storageDir, { recursive: true, force: true });
  }
});

test("Green-Cross (ADR-2608130100) and Credential Cards (ADR-0093) fail closed on egress, fallback, plaintext body, and secrets", async () => {
  const runtime = createMailerOsdkRuntime();

  // Egress enabled must be rejected
  const egressBad = await executeWithGovernance(
    runtime,
    "register-mail-route-rule",
    { ...baseRouteParams(), egressPermitted: true },
    "VALIDATE_ONLY",
  );
  assert.equal(egressBad.validation.validationResult, "INVALID");
  assert.match(egressBad.validation.failureMessages.join(" "), /GREEN_CROSS_EGRESS_VIOLATION/);

  // Non-zero plaintext fallback hosts must be rejected
  const fallbackBad = await executeWithGovernance(
    runtime,
    "register-mail-route-rule",
    { ...baseRouteParams(), plaintextFallbackCount: 1 },
    "VALIDATE_ONLY",
  );
  assert.equal(fallbackBad.validation.validationResult, "INVALID");
  assert.match(fallbackBad.validation.failureMessages.join(" "), /GREEN_CROSS_FALLBACK_VIOLATION/);

  // ADR-0093: plaintext body or raw passphrase parameter fields rejected
  const plaintextFieldBad = await executeWithGovernance(
    runtime,
    "register-mail-binding",
    { ...baseBindingParams(), bodyText: "secret mail body" },
    "VALIDATE_ONLY",
  );
  assert.equal(plaintextFieldBad.validation.validationResult, "INVALID");
  assert.match(
    plaintextFieldBad.validation.failureMessages.join(" "),
    /ADR_0093_PLAINTEXT_OR_SECRET_FIELD_FORBIDDEN/,
  );

  // ADR-0093: secret token or private key embedded in string value rejected
  const syntheticPem = ["-----" + "BEGIN", "PRIVATE KEY-----"].join(" ");
  const pemLeakBad = await executeWithGovernance(
    runtime,
    "register-mail-binding",
    {
      ...baseBindingParams(),
      aliasAddress: syntheticPem,
    },
    "VALIDATE_ONLY",
  );
  assert.equal(pemLeakBad.validation.validationResult, "INVALID");
  assert.match(pemLeakBad.validation.failureMessages.join(" "), /ADR_0093_CREDENTIAL_LEAK/);

  const resendLeakBad = await executeWithGovernance(
    runtime,
    "register-delivery-authority-snapshot",
    baseSnapshotParams({ tenantId: "re_1234567890abcdefghij12345" }),
    "VALIDATE_ONLY",
  );
  assert.equal(resendLeakBad.validation.validationResult, "INVALID");
  assert.match(resendLeakBad.validation.failureMessages.join(" "), /ADR_0093_CREDENTIAL_LEAK/);
});

test("OSDK CLI inspect, validate, and SDK manifest integrity succeed", async () => {
  const manifest = await verifySdkManifestIntegrity();
  assert.equal(manifest.ontologyRid, ONTOLOGY_RID);
  assert.ok(manifest.fileCount > 0);

  const inspectRes = await runOsdkCli(["inspect"]);
  assert.equal(inspectRes.ok, true);
  assert.equal(inspectRes.ontologyRid, ONTOLOGY_RID);

  const validateRes = await runOsdkCli(["validate"]);
  assert.equal(validateRes.ok, true);
  assert.equal("governedActionsExecuted" in validateRes && validateRes.governedActionsExecuted, 6);
});
