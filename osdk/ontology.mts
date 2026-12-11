import { defineCreateObjectAction, defineLink, defineObject } from "@osdk/maker";
import {
  EMAIL_STATUS_TYPES,
  EXECUTION_MODES,
  EXECUTION_PLANES,
  OPERATION_STATUSES,
  REVOCATION_REASONS,
  ROUTE_DECISIONS,
} from "./constants.mts";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const requiredStr = () => ({ customParameterType: "string" as const, required: true });
const requiredInt = () => ({ customParameterType: "integer" as const, required: true });
const requiredBool = () => ({ customParameterType: "boolean" as const, required: true });
const requiredTs = () => ({ customParameterType: "timestamp" as const, required: true });
const requiredChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const mailRouteRule = defineObject({
  apiName: "MailRouteRule",
  displayName: "Mail Route Rule",
  pluralDisplayName: "Mail Route Rules",
  description:
    "Pure aiueos mailer route admission rule (aiueos/mailer-route.edn & mailer_route.cljk) enforcing fail-closed JSON validation and zero plaintext fallback hosts.",
  primaryKeyPropertyApiName: "ruleId",
  titlePropertyApiName: "nsidPrefix",
  properties: {
    ruleId: str(),
    nsidPrefix: str(),
    wasmComponent: str(),
    wasmFilename: str(),
    routeDecision: str(),
    directReadAllowed: bool(),
    plaintextFallbackCount: int(),
    memoryPages: int(),
    fuelLimit: int(),
    effectsEmpty: bool(),
    egressPermitted: bool(),
    dryRunVerified: bool(),
    executionMode: str(),
    validationDigest: str(),
    status: str(),
    verifiedAt: ts(),
  },
});

export const mailBinding = defineObject({
  apiName: "MailBinding",
  displayName: "Mail Binding",
  pluralDisplayName: "Mail Bindings",
  description:
    "Authenticated address-to-holder DID and key-fingerprint binding aligned with proto/v1/mailer.proto AliasAddress and otehon/src/mail/private_mail.cljc :bindings!.",
  primaryKeyPropertyApiName: "bindingId",
  titlePropertyApiName: "aliasAddress",
  properties: {
    bindingId: str(),
    aliasAddress: str(),
    holderDid: str(),
    credentialKeyFingerprint: str(),
    isActive: bool(),
    egressPermitted: bool(),
    dryRunVerified: bool(),
    executionMode: str(),
    validationDigest: str(),
    status: str(),
    boundAt: ts(),
  },
});

export const deliveryAuthoritySnapshot = defineObject({
  apiName: "DeliveryAuthoritySnapshot",
  displayName: "Delivery Authority Snapshot",
  pluralDisplayName: "Delivery Authority Snapshots",
  description:
    "Signed dango delivery authority snapshot (otehon/src/mail/{otehon,browser}_delivery_host.cljc) with freshness bounds and fail-closed revocation status.",
  primaryKeyPropertyApiName: "snapshotId",
  titlePropertyApiName: "tenantId",
  properties: {
    snapshotId: str(),
    tenantId: str(),
    holderDid: str(),
    snapshotCid: str(),
    snapshotSha256: str(),
    trustRootSha256: str(),
    maxBytes: int(),
    isRevoked: bool(),
    issuedAt: ts(),
    expiresAt: ts(),
    egressPermitted: bool(),
    dryRunVerified: bool(),
    executionMode: str(),
    validationDigest: str(),
    status: str(),
  },
});

export const privateMailEnvelope = defineObject({
  apiName: "PrivateMailEnvelope",
  displayName: "Private Mail Envelope",
  pluralDisplayName: "Private Mail Envelopes",
  description:
    "Ciphertext-only E2EE private mail envelope metadata (awai.mail/private-message-v1). Stores zero plaintext body, private keys, or raw passphrases per ADR-0093.",
  primaryKeyPropertyApiName: "envelopeId",
  titlePropertyApiName: "messageId",
  properties: {
    envelopeId: str(),
    messageId: str(),
    schemaVersion: str(),
    ruleId: str(),
    snapshotId: str(),
    bindingId: str(),
    authorDid: str(),
    recipientCount: int(),
    ciphertextCid: str(),
    ciphertextSha256: str(),
    emailStatus: str(),
    bccSupported: bool(),
    egressPermitted: bool(),
    dryRunVerified: bool(),
    executionMode: str(),
    validationDigest: str(),
    status: str(),
    sealedAt: ts(),
  },
});

export const revocationReceipt = defineObject({
  apiName: "RevocationReceipt",
  displayName: "Revocation Receipt",
  pluralDisplayName: "Revocation Receipts",
  description:
    "Signed local revocation receipt blocking future delivery or plaintext release for a revoked CID or delivery authority snapshot.",
  primaryKeyPropertyApiName: "revocationId",
  titlePropertyApiName: "revokedCid",
  properties: {
    revocationId: str(),
    snapshotId: str(),
    envelopeId: str(),
    tenantId: str(),
    revokedCid: str(),
    revocationScope: str(),
    reasonCode: str(),
    egressPermitted: bool(),
    dryRunVerified: bool(),
    executionMode: str(),
    validationDigest: str(),
    status: str(),
    revokedAt: ts(),
  },
});

export const otehonVerificationRun = defineObject({
  apiName: "OtehonVerificationRun",
  displayName: "Otehon Verification Run",
  pluralDisplayName: "Otehon Verification Runs",
  description:
    "Typed otehon/verify-local.mts execution record verifying pinned repository commits, clean worktrees, and all 7 CLJC mail verification suites.",
  primaryKeyPropertyApiName: "runId",
  titlePropertyApiName: "executionPlane",
  properties: {
    runId: str(),
    ruleId: str(),
    executionPlane: str(),
    apexCommit: str(),
    kbbCommit: str(),
    kotobaCommitPrimary: str(),
    kotobaCommitSecondary: str(),
    suiteCount: int(),
    cleanWorktreesVerified: bool(),
    dryRunOnly: bool(),
    egressPermitted: bool(),
    dryRunVerified: bool(),
    executionMode: str(),
    validationDigest: str(),
    status: str(),
    verifiedAt: ts(),
  },
});

export const routeRuleEnvelopesLink = defineLink({
  apiName: "route-rule-envelopes",
  one: {
    object: mailRouteRule,
    metadata: {
      apiName: "envelopes",
      displayName: "Private Mail Envelope",
      pluralDisplayName: "Private Mail Envelopes",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: privateMailEnvelope,
    metadata: {
      apiName: "routeRule",
      displayName: "Mail Route Rule",
      pluralDisplayName: "Mail Route Rules",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "ruleId",
});

export const snapshotEnvelopesLink = defineLink({
  apiName: "snapshot-envelopes",
  one: {
    object: deliveryAuthoritySnapshot,
    metadata: {
      apiName: "envelopes",
      displayName: "Private Mail Envelope",
      pluralDisplayName: "Private Mail Envelopes",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: privateMailEnvelope,
    metadata: {
      apiName: "authoritySnapshot",
      displayName: "Delivery Authority Snapshot",
      pluralDisplayName: "Delivery Authority Snapshots",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "snapshotId",
});

export const bindingEnvelopesLink = defineLink({
  apiName: "binding-envelopes",
  one: {
    object: mailBinding,
    metadata: {
      apiName: "envelopes",
      displayName: "Private Mail Envelope",
      pluralDisplayName: "Private Mail Envelopes",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: privateMailEnvelope,
    metadata: {
      apiName: "mailBinding",
      displayName: "Mail Binding",
      pluralDisplayName: "Mail Bindings",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "bindingId",
});

export const snapshotRevocationsLink = defineLink({
  apiName: "snapshot-revocations",
  one: {
    object: deliveryAuthoritySnapshot,
    metadata: {
      apiName: "revocations",
      displayName: "Revocation Receipt",
      pluralDisplayName: "Revocation Receipts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: revocationReceipt,
    metadata: {
      apiName: "authoritySnapshot",
      displayName: "Delivery Authority Snapshot",
      pluralDisplayName: "Delivery Authority Snapshots",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "snapshotId",
});

export const envelopeRevocationsLink = defineLink({
  apiName: "envelope-revocations",
  one: {
    object: privateMailEnvelope,
    metadata: {
      apiName: "revocations",
      displayName: "Revocation Receipt",
      pluralDisplayName: "Revocation Receipts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: revocationReceipt,
    metadata: {
      apiName: "envelope",
      displayName: "Private Mail Envelope",
      pluralDisplayName: "Private Mail Envelopes",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "envelopeId",
});

export const routeRuleVerificationRunsLink = defineLink({
  apiName: "route-rule-verification-runs",
  one: {
    object: mailRouteRule,
    metadata: {
      apiName: "verificationRuns",
      displayName: "Otehon Verification Run",
      pluralDisplayName: "Otehon Verification Runs",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: otehonVerificationRun,
    metadata: {
      apiName: "routeRule",
      displayName: "Mail Route Rule",
      pluralDisplayName: "Mail Route Rules",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "ruleId",
});

export const registerMailRouteRule = defineCreateObjectAction({
  objectType: mailRouteRule,
  apiName: "register-mail-route-rule",
  displayName: "Register Mail Route Rule",
  description:
    "Validate and register an aiueos mailer route admission rule with zero plaintext fallbacks and empty effects.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    ruleId: requiredStr(),
    nsidPrefix: requiredStr(),
    wasmComponent: requiredStr(),
    wasmFilename: requiredStr(),
    routeDecision: requiredChoice(ROUTE_DECISIONS),
    directReadAllowed: requiredBool(),
    plaintextFallbackCount: requiredInt(),
    memoryPages: requiredInt(),
    fuelLimit: requiredInt(),
    effectsEmpty: requiredBool(),
    egressPermitted: requiredBool(),
    dryRunVerified: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    status: requiredChoice(OPERATION_STATUSES),
    verifiedAt: requiredTs(),
  },
});

export const registerMailBinding = defineCreateObjectAction({
  objectType: mailBinding,
  apiName: "register-mail-binding",
  displayName: "Register Mail Binding",
  description:
    "Register an authenticated alias address to holder DID and public key-fingerprint binding (zero raw credentials).",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    bindingId: requiredStr(),
    aliasAddress: requiredStr(),
    holderDid: requiredStr(),
    credentialKeyFingerprint: requiredStr(),
    isActive: requiredBool(),
    egressPermitted: requiredBool(),
    dryRunVerified: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    status: requiredChoice(OPERATION_STATUSES),
    boundAt: requiredTs(),
  },
});

export const registerDeliveryAuthoritySnapshot = defineCreateObjectAction({
  objectType: deliveryAuthoritySnapshot,
  apiName: "register-delivery-authority-snapshot",
  displayName: "Register Delivery Authority Snapshot",
  description:
    "Register a signed dango delivery authority snapshot with bounded size (<=65536 bytes) and freshness window.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    snapshotId: requiredStr(),
    tenantId: requiredStr(),
    holderDid: requiredStr(),
    snapshotCid: requiredStr(),
    snapshotSha256: requiredStr(),
    trustRootSha256: requiredStr(),
    maxBytes: requiredInt(),
    isRevoked: requiredBool(),
    issuedAt: requiredTs(),
    expiresAt: requiredTs(),
    egressPermitted: requiredBool(),
    dryRunVerified: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    status: requiredChoice(OPERATION_STATUSES),
  },
});

export const recordPrivateMailEnvelope = defineCreateObjectAction({
  objectType: privateMailEnvelope,
  apiName: "record-private-mail-envelope",
  displayName: "Record Private Mail Envelope",
  description:
    "Record ciphertext-only private mail envelope metadata after verifying active binding, route rule, and fresh non-revoked delivery authority snapshot.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    envelopeId: requiredStr(),
    messageId: requiredStr(),
    schemaVersion: requiredStr(),
    ruleId: requiredStr(),
    snapshotId: requiredStr(),
    bindingId: requiredStr(),
    authorDid: requiredStr(),
    recipientCount: requiredInt(),
    ciphertextCid: requiredStr(),
    ciphertextSha256: requiredStr(),
    emailStatus: requiredChoice(EMAIL_STATUS_TYPES),
    bccSupported: requiredBool(),
    egressPermitted: requiredBool(),
    dryRunVerified: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    status: requiredChoice(OPERATION_STATUSES),
    sealedAt: requiredTs(),
  },
});

export const recordRevocationReceipt = defineCreateObjectAction({
  objectType: revocationReceipt,
  apiName: "record-revocation-receipt",
  displayName: "Record Revocation Receipt",
  description:
    "Record a signed local revocation receipt against an existing DeliveryAuthoritySnapshot and PrivateMailEnvelope.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    revocationId: requiredStr(),
    snapshotId: requiredStr(),
    envelopeId: requiredStr(),
    tenantId: requiredStr(),
    revokedCid: requiredStr(),
    revocationScope: requiredStr(),
    reasonCode: requiredChoice(REVOCATION_REASONS),
    egressPermitted: requiredBool(),
    dryRunVerified: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    status: requiredChoice(OPERATION_STATUSES),
    revokedAt: requiredTs(),
  },
});

export const recordOtehonVerificationRun = defineCreateObjectAction({
  objectType: otehonVerificationRun,
  apiName: "record-otehon-verification-run",
  displayName: "Record Otehon Verification Run",
  description:
    "Record a typed otehon/verify-local.mts verification receipt with pinned commit hashes and 7 CLJC mail suites.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    runId: requiredStr(),
    ruleId: requiredStr(),
    executionPlane: requiredChoice(EXECUTION_PLANES),
    apexCommit: requiredStr(),
    kbbCommit: requiredStr(),
    kotobaCommitPrimary: requiredStr(),
    kotobaCommitSecondary: requiredStr(),
    suiteCount: requiredInt(),
    cleanWorktreesVerified: requiredBool(),
    dryRunOnly: requiredBool(),
    egressPermitted: requiredBool(),
    dryRunVerified: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    status: requiredChoice(OPERATION_STATUSES),
    verifiedAt: requiredTs(),
  },
});
