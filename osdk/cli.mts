import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { OTEHON_TEST_NAMESPACES, PINNED_REFS } from "../otehon/verify-local.mts";
import { runHygieneCheck } from "../scripts/check-hygiene.mts";
import {
  AIUEOS_MAILER_ROUTE,
  GREEN_CROSS_POLICY,
  MAILER_NSID_PREFIX,
  ONTOLOGY_API_NAME,
  ONTOLOGY_RID,
  PRIVATE_MAIL_SCHEMA,
  type ExecutionPlane,
} from "./constants.mts";
import { createMailerOsdkRuntime, executeWithGovernance } from "./runtime.mts";

const osdkDir = import.meta.dirname;
const repoRoot = resolve(osdkDir, "..");

export interface SdkManifestShape {
  ontologyRid: string;
  ontologyApiName: string;
  sdkSha256: string;
  fileCount: number;
  ontologyJsonSha256: string;
  ontologyMetadataSha256: string;
  files: Array<{ path: string; sha256: string }>;
}

export async function verifySdkManifestIntegrity(): Promise<SdkManifestShape> {
  const manifestRaw = await readFile(join(osdkDir, "sdk-manifest.json"), "utf8");
  const manifest = JSON.parse(manifestRaw) as SdkManifestShape;
  if (manifest.ontologyRid !== ONTOLOGY_RID || manifest.ontologyApiName !== ONTOLOGY_API_NAME) {
    throw new Error("SDK manifest ontology identity mismatch");
  }

  const ontologyJson = await readFile(join(osdkDir, "ontology.json"), "utf8");
  const metadataJson = await readFile(join(osdkDir, "ontology-metadata.json"), "utf8");
  const ontologyJsonSha = createHash("sha256").update(ontologyJson, "utf8").digest("hex");
  const metadataJsonSha = createHash("sha256").update(metadataJson, "utf8").digest("hex");

  if (ontologyJsonSha !== manifest.ontologyJsonSha256) {
    throw new Error("osdk/ontology.json SHA-256 differs from sdk-manifest.json");
  }
  if (metadataJsonSha !== manifest.ontologyMetadataSha256) {
    throw new Error("osdk/ontology-metadata.json SHA-256 differs from sdk-manifest.json");
  }

  const hashEntries: Array<{ path: string; bytes: Buffer }> = [
    { path: "ontology.json", bytes: Buffer.from(ontologyJson, "utf8") },
    { path: "ontology-metadata.json", bytes: Buffer.from(metadataJson, "utf8") },
  ];

  for (const entry of manifest.files) {
    const bytes = await readFile(join(osdkDir, entry.path));
    const fileSha = createHash("sha256").update(bytes).digest("hex");
    if (fileSha !== entry.sha256) {
      throw new Error(`SDK file SHA-256 mismatch for ${entry.path}`);
    }
    hashEntries.push({ path: entry.path, bytes });
  }

  hashEntries.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const combined = createHash("sha256");
  for (const { path, bytes } of hashEntries) {
    combined.update(`${path}\0${bytes.length}\0`).update(bytes);
  }
  const recomputed = combined.digest("hex");
  if (recomputed !== manifest.sdkSha256) {
    throw new Error(
      `Combined SDK SHA-256 mismatch: expected ${manifest.sdkSha256}, got ${recomputed}`,
    );
  }

  return manifest;
}

function detectExecutionPlane(): ExecutionPlane {
  return process.platform === "linux" ? "awai-vm-linux" : "local-node24";
}

export async function runOsdkCli(argv: readonly string[]) {
  const [command] = argv;
  if (!command || command === "--help" || command === "-h" || command === "help") {
    return {
      ok: true,
      ontologyRid: ONTOLOGY_RID,
      commands: ["inspect", "validate"],
    };
  }

  if (command === "inspect") {
    const sdk = await verifySdkManifestIntegrity();
    const hygiene = await runHygieneCheck({ repoRoot, verifySdkRegen: false });
    return {
      ok: hygiene.ok,
      ontologyRid: ONTOLOGY_RID,
      ontologyApiName: ONTOLOGY_API_NAME,
      nsidPrefix: MAILER_NSID_PREFIX,
      executionPlane: detectExecutionPlane(),
      sdkSha256: sdk.sdkSha256,
      sdkFileCount: sdk.fileCount,
      surface: hygiene.surface,
    };
  }

  if (command === "validate") {
    const plane = detectExecutionPlane();
    const sdk = await verifySdkManifestIntegrity();
    const hygiene = await runHygieneCheck({ repoRoot, verifySdkRegen: false });
    if (!hygiene.ok) {
      throw new Error(`Hygiene check failed: ${hygiene.errors.join("; ")}`);
    }

    const runtime = createMailerOsdkRuntime();
    const issuedAt = "2026-12-12T00:00:00.000Z";
    const sealedAt = "2026-12-12T00:05:00.000Z";
    const expiresAt = "2026-12-12T01:00:00.000Z";
    const revokedAt = "2026-12-12T00:10:00.000Z";

    const ruleId = `mailer-route-${plane}`;
    const bindingId = `binding-alice-${plane}`;
    const snapshotId = `snapshot-dango-${plane}`;
    const envelopeId = `envelope-e2ee-${plane}`;
    const revocationId = `revocation-local-${plane}`;
    const runId = `otehon-verify-${plane}`;

    const sampleSnapshotCid = "bafkreifxdexoyf3ubugubbw2ywsxpglstcpr72gytkdftfyqrv37jk7ouy";
    const sampleCiphertextCid = "bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku";
    const sampleSha = "a".repeat(64);
    const sampleTrustRootSha = "b".repeat(64);
    const sampleKeyFp = "c".repeat(64);

    const routeRes = await executeWithGovernance(
      runtime,
      "register-mail-route-rule",
      {
        ruleId,
        nsidPrefix: MAILER_NSID_PREFIX,
        wasmComponent: hygiene.surface.aiueosComponent,
        wasmFilename: hygiene.surface.aiueosWasm,
        routeDecision: "dispatcher",
        directReadAllowed: true,
        plaintextFallbackCount: 0,
        memoryPages: hygiene.surface.aiueosMemoryPages,
        fuelLimit: hygiene.surface.aiueosFuelLimit,
        effectsEmpty: hygiene.surface.aiueosEffectsEmpty,
        egressPermitted: false,
        verifiedAt: issuedAt,
      },
      "VALIDATE_AND_EXECUTE",
    );

    const bindingRes = await executeWithGovernance(
      runtime,
      "register-mail-binding",
      {
        bindingId,
        aliasAddress: "alice@etzhayyim.com",
        holderDid: "did:web:alice.etzhayyim.com",
        credentialKeyFingerprint: sampleKeyFp,
        isActive: true,
        egressPermitted: false,
        boundAt: issuedAt,
      },
      "VALIDATE_AND_EXECUTE",
    );

    const snapshotRes = await executeWithGovernance(
      runtime,
      "register-delivery-authority-snapshot",
      {
        snapshotId,
        tenantId: "tenant-etzhayyim-local",
        holderDid: "did:web:alice.etzhayyim.com",
        snapshotCid: sampleSnapshotCid,
        snapshotSha256: sampleSha,
        trustRootSha256: sampleTrustRootSha,
        maxBytes: GREEN_CROSS_POLICY.maxSnapshotBytes,
        isRevoked: false,
        issuedAt,
        expiresAt,
        egressPermitted: false,
      },
      "VALIDATE_AND_EXECUTE",
    );

    const envelopeRes = await executeWithGovernance(
      runtime,
      "record-private-mail-envelope",
      {
        envelopeId,
        messageId: `msg-${plane}-001`,
        schemaVersion: PRIVATE_MAIL_SCHEMA,
        ruleId,
        snapshotId,
        bindingId,
        authorDid: "did:web:alice.etzhayyim.com",
        recipientCount: 2,
        ciphertextCid: sampleCiphertextCid,
        ciphertextSha256: sampleSha,
        emailStatus: "EMAIL_STATUS_TYPE_DELIVERED",
        bccSupported: false,
        egressPermitted: false,
        sealedAt,
      },
      "VALIDATE_AND_EXECUTE",
    );

    const revocationRes = await executeWithGovernance(
      runtime,
      "record-revocation-receipt",
      {
        revocationId,
        snapshotId,
        envelopeId,
        tenantId: "tenant-etzhayyim-local",
        revokedCid: sampleCiphertextCid,
        revocationScope: "local-browser-delivery",
        reasonCode: "user-requested",
        egressPermitted: false,
        revokedAt,
      },
      "VALIDATE_AND_EXECUTE",
    );

    const verificationRes = await executeWithGovernance(
      runtime,
      "record-otehon-verification-run",
      {
        runId,
        ruleId,
        executionPlane: plane,
        apexCommit: PINNED_REFS.apexHead,
        kbbCommit: PINNED_REFS.kbbHead,
        kotobaCommitPrimary: PINNED_REFS.kotobaCommits[0],
        kotobaCommitSecondary: PINNED_REFS.kotobaCommits[1],
        suiteCount: OTEHON_TEST_NAMESPACES.length,
        cleanWorktreesVerified: true,
        dryRunOnly: true,
        egressPermitted: false,
        verifiedAt: revokedAt,
      },
      "VALIDATE_AND_EXECUTE",
    );

    const results = [
      routeRes,
      bindingRes,
      snapshotRes,
      envelopeRes,
      revocationRes,
      verificationRes,
    ];
    const allExecuted = results.every(
      (r) => r.validation.validationResult === "VALID" && r.execution?.executed === true,
    );
    if (!allExecuted) {
      throw new Error(`OSDK validate failed: ${JSON.stringify(results)}`);
    }

    return {
      ok: true,
      ontologyRid: ONTOLOGY_RID,
      executionPlane: plane,
      aiueosComponent: AIUEOS_MAILER_ROUTE.component,
      sdkSha256: sdk.sdkSha256,
      sdkFileCount: sdk.fileCount,
      governedActionsExecuted: results.length,
      receipts: {
        registerMailRouteRule: routeRes.execution?.receiptId,
        registerMailBinding: bindingRes.execution?.receiptId,
        registerDeliveryAuthoritySnapshot: snapshotRes.execution?.receiptId,
        recordPrivateMailEnvelope: envelopeRes.execution?.receiptId,
        recordRevocationReceipt: revocationRes.execution?.receiptId,
        recordOtehonVerificationRun: verificationRes.execution?.receiptId,
      },
    };
  }

  throw new Error(`Unknown osdk command "${command}". Run with --help for usage.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await runOsdkCli(process.argv.slice(2));
  console.log(JSON.stringify(result, null, 2));
}
