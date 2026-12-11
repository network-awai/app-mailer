import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createClient, type Client } from "@osdk/client";
import { PINNED_REFS } from "../otehon/verify-local.mts";
import {
  AIUEOS_MAILER_ROUTE,
  EMAIL_STATUS_TYPES,
  EXECUTION_PLANES,
  GREEN_CROSS_POLICY,
  MAILER_NSID_PREFIX,
  ONTOLOGY_API_NAME,
  OPERATION_STATUSES,
  PRIVATE_MAIL_SCHEMA,
  REVOCATION_REASONS,
  ROUTE_DECISIONS,
  type ExecutionMode,
} from "./constants.mts";
import {
  $Actions,
  $Objects,
  $ontologyRid,
  recordOtehonVerificationRun,
  recordPrivateMailEnvelope,
  recordRevocationReceipt,
  registerDeliveryAuthoritySnapshot,
  registerMailBinding,
  registerMailRouteRule,
} from "./sdk/dist/index.js";

const osdkDir = import.meta.dirname;

export const DEFAULT_METADATA_PATH = join(osdkDir, "ontology-metadata.json");
export const ONTOLOGY_RID = $ontologyRid;

const SHA256_HEX_RE = /^[0-9a-f]{64}$/;
const RAW_CID_V1_RE = /^b[a-z2-7]{50,}$/;
const DID_RE = /^did:[a-z0-9]+:[a-zA-Z0-9._:%-]+$/;
const EMAIL_ADDRESS_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const FORBIDDEN_HOST_RE = /(^|\.)gftd(\.|$)/i;

const FORBIDDEN_CREDENTIAL_OR_PLAINTEXT_KEYS = new Set([
  "bodytext",
  "bodyhtml",
  "body_text",
  "body_html",
  "plaintext",
  "plaintextbody",
  "plaintext_body",
  "privatekey",
  "private_key",
  "passphrase",
  "rawpassphrase",
  "raw_passphrase",
  "secrettoken",
  "secret_token",
  "apikey",
  "api_key",
  "resendapikey",
  "resend_api_key",
  "password",
]);

const SECRET_LEAK_PATTERNS: ReadonlyArray<{ name: string; re: RegExp }> = [
  { name: "postgres-uri", re: /postgres(?:ql)?:\/\/[^/\s]+:[^@\s]+@/i },
  { name: "github-pat", re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/ },
  { name: "github-fine-grained-pat", re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "resend-api-key", re: /\bre_[A-Za-z0-9_]{20,}\b/ },
  {
    name: "private-key-pem",
    re: new RegExp(`-----${"BEGIN"} (?:RSA |EC |ED25519 |OPENSSH )?PRIVATE KEY-----`),
  },
  {
    name: "credential-assignment-marker",
    re: /\b(?:private[_-]?key|passphrase|secret[_-]?token|api[_-]?secret|signing[_-]?key|bearer[_-]?secret|plaintext[_-]?body)\s*[:=]/i,
  },
  { name: "macos-keychain-cli", re: /\bsecurity\s+find-generic-password\b/i },
];

export type ValidationCriterion = {
  configuredFailureMessage?: string;
  result: "VALID" | "INVALID";
};

export type FoundryValidationResult = {
  result: "VALID" | "INVALID";
  submissionCriteria: ValidationCriterion[];
  parameters: Record<
    string,
    {
      result: "VALID" | "INVALID";
      evaluatedConstraints: Array<{ type: string; failureMessage?: string }>;
      required: boolean;
    }
  >;
};

export type StoredObject = Record<string, unknown> & {
  __apiName: string;
  __primaryKey: string;
  __title: string;
};

export type StoreSnapshot = {
  objects: Record<string, Record<string, StoredObject>>;
};

export type ActionBinding = {
  kind: "upsert";
  objectType:
    | "MailRouteRule"
    | "MailBinding"
    | "DeliveryAuthoritySnapshot"
    | "PrivateMailEnvelope"
    | "RevocationReceipt"
    | "OtehonVerificationRun";
  primaryKey: string;
};

export const ACTION_BINDINGS = {
  "register-mail-route-rule": {
    kind: "upsert",
    objectType: "MailRouteRule",
    primaryKey: "ruleId",
  },
  "register-mail-binding": {
    kind: "upsert",
    objectType: "MailBinding",
    primaryKey: "bindingId",
  },
  "register-delivery-authority-snapshot": {
    kind: "upsert",
    objectType: "DeliveryAuthoritySnapshot",
    primaryKey: "snapshotId",
  },
  "record-private-mail-envelope": {
    kind: "upsert",
    objectType: "PrivateMailEnvelope",
    primaryKey: "envelopeId",
  },
  "record-revocation-receipt": {
    kind: "upsert",
    objectType: "RevocationReceipt",
    primaryKey: "revocationId",
  },
  "record-otehon-verification-run": {
    kind: "upsert",
    objectType: "OtehonVerificationRun",
    primaryKey: "runId",
  },
} as const satisfies Record<string, ActionBinding>;

export type ActionApiName = keyof typeof ACTION_BINDINGS;

export function assertSafeEndpoint(endpointUrl: string): URL {
  const parsed = new URL(endpointUrl);
  const host = parsed.hostname.toLowerCase();
  if (FORBIDDEN_HOST_RE.test(host)) {
    throw new Error(`OSDK_FORBIDDEN_HOST: ${host}`);
  }
  if (host !== "127.0.0.1" && host !== "localhost" && host !== "::1" && host !== "[::1]") {
    throw new Error(`OSDK_NON_LOOPBACK_REFUSED: ${endpointUrl}`);
  }
  if (parsed.port === String(GREEN_CROSS_POLICY.reservedPort)) {
    throw new Error(
      "OSDK_RESERVED_PORT_8788_REFUSED: never bind or mutate Yataverse OSDK port 8788",
    );
  }
  return parsed;
}

function canonicalizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => canonicalizeValue(item));
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const child = (value as Record<string, unknown>)[key];
      if (child !== undefined) {
        sorted[key] = canonicalizeValue(child);
      }
    }
    return sorted;
  }
  return value;
}

export function computeActionDigest(
  actionApiName: string,
  parameters: Record<string, unknown>,
): string {
  const normalized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(parameters)) {
    if (
      key === "executionMode" ||
      key === "dryRunVerified" ||
      key === "validationDigest" ||
      key === "status"
    ) {
      continue;
    }
    if (value !== undefined) {
      normalized[key] = value;
    }
  }
  const canonical = JSON.stringify({
    actionApiName,
    parameters: canonicalizeValue(normalized),
  });
  return createHash("sha256").update(canonical).digest("hex");
}

function scanSecurityText(text: string, fieldName: string, failures: string[]): void {
  if (FORBIDDEN_HOST_RE.test(text)) {
    failures.push(`FORBIDDEN_GFTD_HOST in "${fieldName}"`);
  }
  for (const pattern of SECRET_LEAK_PATTERNS) {
    if (pattern.re.test(text)) {
      failures.push(`ADR_0093_CREDENTIAL_LEAK (${pattern.name}) in "${fieldName}"`);
    }
  }
}

function parseIsoMs(iso: string): number {
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : Number.NaN;
}

function validateDomainParameters(
  actionApiName: ActionApiName,
  params: Record<string, unknown>,
  mode: ExecutionMode,
  objects: Record<string, Record<string, StoredObject>>,
): string[] {
  const failures: string[] = [];
  const str = (key: string) => (typeof params[key] === "string" ? params[key] : "");
  const num = (key: string) => (typeof params[key] === "number" ? params[key] : Number.NaN);

  for (const [key, value] of Object.entries(params)) {
    if (FORBIDDEN_CREDENTIAL_OR_PLAINTEXT_KEYS.has(key.toLowerCase())) {
      failures.push(
        `ADR_0093_PLAINTEXT_OR_SECRET_FIELD_FORBIDDEN: parameter "${key}" is prohibited in OSDK objects/actions`,
      );
    }
    if (typeof value === "string") {
      scanSecurityText(value, key, failures);
    }
  }

  if (params.egressPermitted !== false) {
    failures.push("GREEN_CROSS_EGRESS_VIOLATION (ADR-2608130100): egressPermitted must be false");
  }

  const status = str("status");
  if (!OPERATION_STATUSES.includes(status as (typeof OPERATION_STATUSES)[number])) {
    failures.push(`invalid status "${status}"`);
  }

  const digest = str("validationDigest");
  if (!SHA256_HEX_RE.test(digest)) {
    failures.push("validationDigest must be 64 lowercase hex chars");
  }

  if (mode === "VALIDATE_AND_EXECUTE" && params.dryRunVerified !== true) {
    failures.push("dryRunVerified must be true for VALIDATE_AND_EXECUTE");
  }

  if (actionApiName === "register-mail-route-rule") {
    if (str("nsidPrefix") !== MAILER_NSID_PREFIX) {
      failures.push(`nsidPrefix must equal "${MAILER_NSID_PREFIX}"`);
    }
    if (str("wasmComponent") !== AIUEOS_MAILER_ROUTE.component) {
      failures.push(`wasmComponent must equal "${AIUEOS_MAILER_ROUTE.component}"`);
    }
    if (str("wasmFilename") !== AIUEOS_MAILER_ROUTE.wasm) {
      failures.push(`wasmFilename must equal "${AIUEOS_MAILER_ROUTE.wasm}"`);
    }
    if (!ROUTE_DECISIONS.includes(str("routeDecision") as (typeof ROUTE_DECISIONS)[number])) {
      failures.push(`invalid routeDecision "${str("routeDecision")}"`);
    }
    if (num("plaintextFallbackCount") !== 0) {
      failures.push(
        "GREEN_CROSS_FALLBACK_VIOLATION: plaintextFallbackCount must be 0 (fail-closed fallback-ok)",
      );
    }
    if (num("memoryPages") !== AIUEOS_MAILER_ROUTE.memoryPages) {
      failures.push(`memoryPages must equal ${AIUEOS_MAILER_ROUTE.memoryPages}`);
    }
    if (num("fuelLimit") !== AIUEOS_MAILER_ROUTE.fuelLimit) {
      failures.push(`fuelLimit must equal ${AIUEOS_MAILER_ROUTE.fuelLimit}`);
    }
    if (params.effectsEmpty !== true) {
      failures.push("aiueos/mailer-route.edn must remain pure (:effects #{})");
    }
  } else if (actionApiName === "register-mail-binding") {
    if (!EMAIL_ADDRESS_RE.test(str("aliasAddress"))) {
      failures.push(`aliasAddress must be a valid email address (got "${str("aliasAddress")}")`);
    }
    if (!DID_RE.test(str("holderDid"))) {
      failures.push(`holderDid must be a valid DID (got "${str("holderDid")}")`);
    }
    if (!SHA256_HEX_RE.test(str("credentialKeyFingerprint"))) {
      failures.push("credentialKeyFingerprint must be a 64-char SHA-256 hex fingerprint");
    }
    if (typeof params.isActive !== "boolean") {
      failures.push("isActive must be boolean");
    }
  } else if (actionApiName === "register-delivery-authority-snapshot") {
    if (!str("tenantId")) {
      failures.push("tenantId is required");
    }
    if (!DID_RE.test(str("holderDid"))) {
      failures.push(`holderDid must be a valid DID (got "${str("holderDid")}")`);
    }
    if (!RAW_CID_V1_RE.test(str("snapshotCid"))) {
      failures.push("snapshotCid must be a valid base32 CIDv1");
    }
    if (!SHA256_HEX_RE.test(str("snapshotSha256"))) {
      failures.push("snapshotSha256 must be 64 lowercase hex chars");
    }
    if (!SHA256_HEX_RE.test(str("trustRootSha256"))) {
      failures.push("trustRootSha256 must be 64 lowercase hex chars");
    }
    const maxBytes = num("maxBytes");
    if (!Number.isInteger(maxBytes) || maxBytes < 1 || maxBytes > GREEN_CROSS_POLICY.maxSnapshotBytes) {
      failures.push(`maxBytes must be between 1 and ${GREEN_CROSS_POLICY.maxSnapshotBytes}`);
    }
    const issuedMs = parseIsoMs(str("issuedAt"));
    const expiresMs = parseIsoMs(str("expiresAt"));
    if (!Number.isFinite(issuedMs) || !Number.isFinite(expiresMs) || expiresMs <= issuedMs) {
      failures.push("SNAPSHOT_FRESHNESS_INVALID: expiresAt must be strictly after issuedAt");
    }
  } else if (actionApiName === "record-private-mail-envelope") {
    if (str("schemaVersion") !== PRIVATE_MAIL_SCHEMA) {
      failures.push(`schemaVersion must equal "${PRIVATE_MAIL_SCHEMA}"`);
    }
    if (params.bccSupported !== false) {
      failures.push("PRIVATE_MAIL_BCC_FORBIDDEN: bccSupported must be false per private_mail.cljc");
    }
    if (!DID_RE.test(str("authorDid"))) {
      failures.push(`authorDid must be a valid DID (got "${str("authorDid")}")`);
    }
    const recipientCount = num("recipientCount");
    if (
      !Number.isInteger(recipientCount) ||
      recipientCount < 1 ||
      recipientCount > GREEN_CROSS_POLICY.maxRecipients
    ) {
      failures.push(`recipientCount must be between 1 and ${GREEN_CROSS_POLICY.maxRecipients}`);
    }
    if (!RAW_CID_V1_RE.test(str("ciphertextCid"))) {
      failures.push("ciphertextCid must be a valid base32 CIDv1");
    }
    if (!SHA256_HEX_RE.test(str("ciphertextSha256"))) {
      failures.push("ciphertextSha256 must be 64 lowercase hex chars");
    }
    if (!EMAIL_STATUS_TYPES.includes(str("emailStatus") as (typeof EMAIL_STATUS_TYPES)[number])) {
      failures.push(`invalid emailStatus "${str("emailStatus")}"`);
    }

    const rule = objects.MailRouteRule?.[str("ruleId")];
    if (!rule) {
      failures.push(`LINK_INTEGRITY_ERROR: MailRouteRule "${str("ruleId")}" not found`);
    } else if (rule.routeDecision === "reject" || rule.plaintextFallbackCount !== 0) {
      failures.push(`ROUTE_RULE_REFUSED: MailRouteRule "${str("ruleId")}" does not admit delivery`);
    }

    const binding = objects.MailBinding?.[str("bindingId")];
    if (!binding) {
      failures.push(`LINK_INTEGRITY_ERROR: MailBinding "${str("bindingId")}" not found`);
    } else if (binding.isActive !== true) {
      failures.push(`INACTIVE_MAIL_BINDING: MailBinding "${str("bindingId")}" is inactive`);
    } else if (binding.holderDid !== str("authorDid")) {
      failures.push(
        `BINDING_AUTHOR_MISMATCH: authorDid "${str("authorDid")}" does not match binding holderDid "${String(binding.holderDid)}"`,
      );
    }

    const snapshot = objects.DeliveryAuthoritySnapshot?.[str("snapshotId")];
    if (!snapshot) {
      failures.push(
        `DELIVERY_AUTHORITY_MISSING: DeliveryAuthoritySnapshot "${str("snapshotId")}" not found`,
      );
    } else {
      if (snapshot.isRevoked === true) {
        failures.push(
          `DELIVERY_AUTHORITY_REVOKED: snapshot "${str("snapshotId")}" is marked revoked`,
        );
      }
      const existingRevocations = Object.values(objects.RevocationReceipt ?? {});
      const revokedMatch = existingRevocations.find(
        (r) => r.snapshotId === str("snapshotId") || r.revokedCid === str("ciphertextCid"),
      );
      if (revokedMatch) {
        failures.push(
          `DELIVERY_AUTHORITY_REVOKED: active RevocationReceipt "${String(revokedMatch.revocationId)}" blocks delivery`,
        );
      }
      const sealedMs = parseIsoMs(str("sealedAt"));
      const issuedMs = parseIsoMs(String(snapshot.issuedAt ?? ""));
      const expiresMs = parseIsoMs(String(snapshot.expiresAt ?? ""));
      if (
        !Number.isFinite(sealedMs) ||
        !Number.isFinite(issuedMs) ||
        !Number.isFinite(expiresMs) ||
        sealedMs < issuedMs ||
        sealedMs >= expiresMs
      ) {
        failures.push(
          `DELIVERY_AUTHORITY_STALE: sealedAt "${str("sealedAt")}" is outside snapshot freshness window [${String(snapshot.issuedAt)}, ${String(snapshot.expiresAt)})`,
        );
      }
    }
  } else if (actionApiName === "record-revocation-receipt") {
    const snapshot = objects.DeliveryAuthoritySnapshot?.[str("snapshotId")];
    if (!snapshot) {
      failures.push(
        `LINK_INTEGRITY_ERROR: DeliveryAuthoritySnapshot "${str("snapshotId")}" not found`,
      );
    }
    const envelope = objects.PrivateMailEnvelope?.[str("envelopeId")];
    if (!envelope) {
      failures.push(
        `LINK_INTEGRITY_ERROR: PrivateMailEnvelope "${str("envelopeId")}" not found`,
      );
    }
    if (!RAW_CID_V1_RE.test(str("revokedCid"))) {
      failures.push("revokedCid must be a valid base32 CIDv1");
    }
    if (!REVOCATION_REASONS.includes(str("reasonCode") as (typeof REVOCATION_REASONS)[number])) {
      failures.push(`invalid reasonCode "${str("reasonCode")}"`);
    }
    if (!str("revocationScope")) {
      failures.push("revocationScope is required");
    }
  } else if (actionApiName === "record-otehon-verification-run") {
    if (!objects.MailRouteRule?.[str("ruleId")]) {
      failures.push(`LINK_INTEGRITY_ERROR: MailRouteRule "${str("ruleId")}" not found`);
    }
    if (!EXECUTION_PLANES.includes(str("executionPlane") as (typeof EXECUTION_PLANES)[number])) {
      failures.push(`invalid executionPlane "${str("executionPlane")}"`);
    }
    if (str("apexCommit") !== PINNED_REFS.apexHead) {
      failures.push(`apexCommit mismatch: expected ${PINNED_REFS.apexHead}`);
    }
    if (str("kbbCommit") !== PINNED_REFS.kbbHead) {
      failures.push(`kbbCommit mismatch: expected ${PINNED_REFS.kbbHead}`);
    }
    if (str("kotobaCommitPrimary") !== PINNED_REFS.kotobaCommits[0]) {
      failures.push(`kotobaCommitPrimary mismatch: expected ${PINNED_REFS.kotobaCommits[0]}`);
    }
    if (str("kotobaCommitSecondary") !== PINNED_REFS.kotobaCommits[1]) {
      failures.push(`kotobaCommitSecondary mismatch: expected ${PINNED_REFS.kotobaCommits[1]}`);
    }
    if (num("suiteCount") !== 7) {
      failures.push(`suiteCount must equal 7 (got ${num("suiteCount")})`);
    }
    if (params.cleanWorktreesVerified !== true) {
      failures.push("cleanWorktreesVerified must be true");
    }
  }

  return failures;
}

type OntologyMetadataShape = {
  ontology: {
    rid: string;
    apiName: string;
    displayName: string;
    description: string;
  };
  objectTypes: Record<string, { objectType: { apiName: string; titleProperty: string } }>;
  actionTypes: Record<string, { apiName: string }>;
};

export interface MailerOsdkRuntime {
  readonly client: Client;
  readonly ontologyRid: string;
  readonly endpointUrl: string;
  readonly requests: ReadonlyArray<{ method: string; path: string; body?: unknown }>;
  getSnapshot(): StoreSnapshot;
  hasValidationTicket(digest: string): boolean;
}

export function createMailerOsdkRuntime(options?: {
  endpointUrl?: string;
  storagePath?: string;
  metadataPath?: string;
  token?: string;
}): MailerOsdkRuntime {
  const endpointUrl = options?.endpointUrl ?? "http://127.0.0.1:18932";
  assertSafeEndpoint(endpointUrl);

  const metadataPath = options?.metadataPath ?? DEFAULT_METADATA_PATH;
  const metadata = JSON.parse(readFileSync(metadataPath, "utf8")) as OntologyMetadataShape;

  const objects: Record<string, Record<string, StoredObject>> = {
    MailRouteRule: {},
    MailBinding: {},
    DeliveryAuthoritySnapshot: {},
    PrivateMailEnvelope: {},
    RevocationReceipt: {},
    OtehonVerificationRun: {},
  };

  if (options?.storagePath && existsSync(options.storagePath)) {
    const saved = JSON.parse(readFileSync(options.storagePath, "utf8")) as StoreSnapshot;
    for (const [typeName, entries] of Object.entries(saved.objects ?? {})) {
      objects[typeName] = { ...(objects[typeName] ?? {}), ...entries };
    }
  }

  const persist = () => {
    if (!options?.storagePath) return;
    mkdirSync(dirname(options.storagePath), { recursive: true });
    const tmpPath = `${options.storagePath}.${process.pid}.tmp`;
    writeFileSync(tmpPath, `${JSON.stringify({ objects }, null, 2)}\n`, "utf8");
    renameSync(tmpPath, options.storagePath);
  };

  const validationTickets = new Map<string, { actionApiName: string; validatedAt: string }>();
  const requests: Array<{ method: string; path: string; body?: unknown }> = [];

  const actionMetaByApiName = new Map<string, OntologyMetadataShape["actionTypes"][string]>();
  for (const [key, value] of Object.entries(metadata.actionTypes)) {
    actionMetaByApiName.set(key, value);
    actionMetaByApiName.set(value.apiName, value);
  }

  const jsonResponse = (payload: unknown, status = 200) =>
    new Response(JSON.stringify(payload), {
      status,
      headers: { "content-type": "application/json" },
    });

  const fetchImpl: typeof fetch = async (input, init) => {
    const reqUrl = input instanceof Request ? input.url : String(input);
    const parsed = new URL(reqUrl);
    const pathname = parsed.pathname;
    const method = (input instanceof Request ? input.method : init?.method ?? "GET").toUpperCase();

    let rawBody = "";
    if (input instanceof Request) {
      rawBody = await input.clone().text();
    } else if (typeof init?.body === "string") {
      rawBody = init.body;
    }
    const parsedBody = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : undefined;
    requests.push({ method, path: pathname + parsed.search, body: parsedBody });

    if (method === "GET" && pathname === "/api/v2/ontologies") {
      return jsonResponse({ data: [metadata.ontology] });
    }

    const objMetaMatch = pathname.match(
      /^\/api\/v2\/ontologies\/[^/]+\/objectTypes\/([^/]+)\/fullMetadata$/,
    );
    if (method === "GET" && objMetaMatch) {
      const typeName = decodeURIComponent(objMetaMatch[1]);
      const objMeta = metadata.objectTypes[typeName];
      if (!objMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectTypeNotFound" }, 404);
      }
      return jsonResponse(objMeta);
    }

    const actMetaMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actionTypes\/([^/]+)$/);
    if (method === "GET" && actMetaMatch) {
      const apiName = decodeURIComponent(actMetaMatch[1]);
      const actMeta = actionMetaByApiName.get(apiName);
      if (!actMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }
      return jsonResponse(actMeta);
    }

    const getObjMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/objects\/([^/]+)\/([^/]+)$/);
    if (method === "GET" && getObjMatch) {
      const typeName = decodeURIComponent(getObjMatch[1]);
      const pk = decodeURIComponent(getObjMatch[2]);
      const record = objects[typeName]?.[pk];
      if (!record) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectNotFound" }, 404);
      }
      return jsonResponse(record);
    }

    if (method === "POST" && pathname.endsWith("/objectSets/loadObjects")) {
      const objectSet = parsedBody?.objectSet as Record<string, unknown> | undefined;
      const pageSize = typeof parsedBody?.pageSize === "number" ? parsedBody.pageSize : 100;
      let rows: StoredObject[] = [];

      if (objectSet?.type === "base" && typeof objectSet.objectType === "string") {
        rows = Object.values(objects[objectSet.objectType] ?? {});
      } else if (objectSet?.type === "filter") {
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const where = objectSet.where as
          | { type?: string; field?: string; value?: unknown }
          | undefined;
        if (inner?.type === "base" && typeof inner.objectType === "string") {
          rows = Object.values(objects[inner.objectType] ?? {});
          if (where?.type === "eq" && typeof where.field === "string") {
            rows = rows.filter((row) => row[where.field!] === where.value);
          }
        }
      } else if (objectSet?.type === "searchAround" && typeof objectSet.link === "string") {
        const link = objectSet.link;
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const innerObjectType =
          inner?.type === "filter"
            ? String((inner.objectSet as Record<string, unknown> | undefined)?.objectType ?? "")
            : String(inner?.objectType ?? "");
        const filterIds = new Set<string>();
        if (inner?.type === "filter") {
          const where = inner.where as { type?: string; value?: unknown } | undefined;
          if (where?.type === "eq" && typeof where.value === "string") {
            filterIds.add(where.value);
          }
        }
        if (link === "envelopes") {
          const fkField =
            innerObjectType === "DeliveryAuthoritySnapshot"
              ? "snapshotId"
              : innerObjectType === "MailBinding"
                ? "bindingId"
                : "ruleId";
          rows = Object.values(objects.PrivateMailEnvelope ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row[fkField] ?? "")),
          );
        } else if (link === "revocations") {
          const fkField =
            innerObjectType === "PrivateMailEnvelope" ? "envelopeId" : "snapshotId";
          rows = Object.values(objects.RevocationReceipt ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row[fkField] ?? "")),
          );
        } else if (link === "verificationRuns") {
          rows = Object.values(objects.OtehonVerificationRun ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.ruleId ?? "")),
          );
        }
      }

      const slice = rows.slice(0, pageSize);
      return jsonResponse({
        data: slice,
        totalCount: String(rows.length),
      });
    }

    const applyMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actions\/([^/]+)\/apply$/);
    if (method === "POST" && applyMatch) {
      const rawActionName = decodeURIComponent(applyMatch[1]);
      const resolvedApiName =
        rawActionName in ACTION_BINDINGS
          ? (rawActionName as ActionApiName)
          : (Object.keys(ACTION_BINDINGS) as ActionApiName[]).find(
              (kebab) =>
                kebab.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase()) === rawActionName,
            );
      const binding: ActionBinding | undefined = resolvedApiName
        ? ACTION_BINDINGS[resolvedApiName]
        : undefined;
      if (!binding || !resolvedApiName) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }

      const parameters = (parsedBody?.parameters ?? {}) as Record<string, unknown>;
      const reqOptions = (parsedBody?.options ?? {}) as { mode?: string; returnEdits?: string };
      const mode: ExecutionMode =
        reqOptions.mode === "VALIDATE_ONLY" ? "VALIDATE_ONLY" : "VALIDATE_AND_EXECUTE";

      const failures = validateDomainParameters(resolvedApiName, parameters, mode, objects);
      const computedDigest = computeActionDigest(resolvedApiName, parameters);
      const providedDigest = String(parameters.validationDigest ?? "");
      if (providedDigest !== computedDigest) {
        failures.push(
          `VALIDATION_DIGEST_MISMATCH: expected "${computedDigest}", got "${providedDigest}"`,
        );
      }

      if (mode === "VALIDATE_AND_EXECUTE") {
        const ticket = validationTickets.get(computedDigest);
        if (!ticket || ticket.actionApiName !== resolvedApiName) {
          failures.push(
            "MISSING_VALIDATE_ONLY_TICKET: run VALIDATE_ONLY before VALIDATE_AND_EXECUTE",
          );
        }
      }

      const validation: FoundryValidationResult = {
        result: failures.length === 0 ? "VALID" : "INVALID",
        submissionCriteria:
          failures.length === 0
            ? [{ result: "VALID" }]
            : failures.map((msg) => ({ result: "INVALID", configuredFailureMessage: msg })),
        parameters: {},
      };

      if (mode === "VALIDATE_ONLY") {
        if (validation.result === "VALID") {
          validationTickets.set(computedDigest, {
            actionApiName: resolvedApiName,
            validatedAt: new Date().toISOString(),
          });
        }
        return jsonResponse({ validation });
      }

      if (validation.result === "INVALID") {
        return jsonResponse({ validation });
      }

      const objMeta = metadata.objectTypes[binding.objectType]?.objectType;
      const pk = String(parameters[binding.primaryKey] ?? "");
      const titleProp = objMeta?.titleProperty ?? binding.primaryKey;
      const stored: StoredObject = {
        ...parameters,
        __apiName: binding.objectType,
        __primaryKey: pk,
        __title: String(parameters[titleProp] ?? pk),
      };
      objects[binding.objectType][pk] = stored;
      persist();

      return jsonResponse({
        validation,
        edits: {
          type: "edits",
          edits: [{ type: "addObject", primaryKey: pk, objectType: binding.objectType }],
          addedObjectCount: 1,
          modifiedObjectsCount: 0,
          deletedObjectsCount: 0,
          addedLinksCount: 0,
          deletedLinksCount: 0,
        },
      });
    }

    return jsonResponse({ errorCode: "NOT_FOUND", errorName: "NotFound" }, 404);
  };

  const client = createClient(
    endpointUrl,
    $ontologyRid,
    async () => options?.token ?? "awai-mailer-local-osdk-token",
    undefined,
    fetchImpl,
  );

  return {
    client,
    ontologyRid: $ontologyRid,
    endpointUrl,
    requests,
    getSnapshot: () => structuredClone({ objects }),
    hasValidationTicket: (digest: string) => validationTickets.has(digest),
  };
}

export type GovernedExecutionResult = {
  executionMode: ExecutionMode;
  actionApiName: ActionApiName;
  validationDigest: string;
  validationResult: "VALID" | "INVALID";
  executed: boolean;
  receiptId: string;
  failureMessages: string[];
};

const ACTION_DEF_BY_API_NAME = {
  "register-mail-route-rule": registerMailRouteRule,
  "register-mail-binding": registerMailBinding,
  "register-delivery-authority-snapshot": registerDeliveryAuthoritySnapshot,
  "record-private-mail-envelope": recordPrivateMailEnvelope,
  "record-revocation-receipt": recordRevocationReceipt,
  "record-otehon-verification-run": recordOtehonVerificationRun,
} as const;

export async function runGovernedAction(
  runtime: MailerOsdkRuntime,
  actionApiName: ActionApiName,
  rawParameters: Record<string, unknown>,
  mode: ExecutionMode,
): Promise<GovernedExecutionResult> {
  const actionDef = ACTION_DEF_BY_API_NAME[actionApiName];
  const digest = computeActionDigest(actionApiName, rawParameters);
  const validationDigest =
    typeof rawParameters.validationDigest === "string" &&
    SHA256_HEX_RE.test(rawParameters.validationDigest)
      ? rawParameters.validationDigest
      : digest;

  const preflightFailures: string[] = [];
  for (const key of Object.keys(rawParameters)) {
    if (FORBIDDEN_CREDENTIAL_OR_PLAINTEXT_KEYS.has(key.toLowerCase())) {
      preflightFailures.push(
        `ADR_0093_PLAINTEXT_OR_SECRET_FIELD_FORBIDDEN: parameter "${key}" is prohibited in OSDK objects/actions`,
      );
    }
  }
  if (preflightFailures.length > 0) {
    return {
      executionMode: mode,
      actionApiName,
      validationDigest,
      validationResult: "INVALID",
      executed: false,
      receiptId: `${ONTOLOGY_API_NAME}:${actionApiName}:${mode === "VALIDATE_ONLY" ? "validate" : "exec"}:${validationDigest.slice(0, 12)}`,
      failureMessages: preflightFailures,
    };
  }

  const parameters: Record<string, unknown> = {
    ...rawParameters,
    executionMode: mode,
    validationDigest,
  };

  const actionClient = runtime.client(actionDef as never) as unknown as {
    applyAction: (
      params: Record<string, unknown>,
      options: { $validateOnly?: boolean; $returnEdits?: boolean },
    ) => Promise<
      | FoundryValidationResult
      | {
          validation?: FoundryValidationResult;
          type?: string;
        }
    >;
  };

  if (mode === "VALIDATE_ONLY") {
    const resp = await actionClient.applyAction(parameters, { $validateOnly: true });
    const validation: FoundryValidationResult =
      resp && "result" in resp
        ? resp
        : resp && "validation" in resp && resp.validation
          ? resp.validation
          : {
              result: "INVALID",
              submissionCriteria: [
                { result: "INVALID", configuredFailureMessage: "MISSING_VALIDATION_RESPONSE" },
              ],
              parameters: {},
            };
    const failureMessages = (validation.submissionCriteria ?? [])
      .filter((c) => c.result === "INVALID")
      .map((c) => c.configuredFailureMessage ?? "validation failed");
    return {
      executionMode: "VALIDATE_ONLY",
      actionApiName,
      validationDigest,
      validationResult: validation.result,
      executed: false,
      receiptId: `${ONTOLOGY_API_NAME}:${actionApiName}:validate:${validationDigest.slice(0, 12)}`,
      failureMessages,
    };
  }

  try {
    const resp = await actionClient.applyAction(parameters, { $returnEdits: true });
    const validation: FoundryValidationResult | undefined =
      resp && "result" in resp
        ? resp
        : resp && "validation" in resp
          ? resp.validation
          : undefined;
    if (validation && validation.result === "INVALID") {
      const failureMessages = (validation.submissionCriteria ?? [])
        .filter((c) => c.result === "INVALID")
        .map((c) => c.configuredFailureMessage ?? "execution rejected");
      return {
        executionMode: "VALIDATE_AND_EXECUTE",
        actionApiName,
        validationDigest,
        validationResult: "INVALID",
        executed: false,
        receiptId: `${ONTOLOGY_API_NAME}:${actionApiName}:exec:${validationDigest.slice(0, 12)}`,
        failureMessages,
      };
    }
    return {
      executionMode: "VALIDATE_AND_EXECUTE",
      actionApiName,
      validationDigest,
      validationResult: "VALID",
      executed: true,
      receiptId: `${ONTOLOGY_API_NAME}:${actionApiName}:exec:${validationDigest.slice(0, 12)}`,
      failureMessages: [],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return {
      executionMode: "VALIDATE_AND_EXECUTE",
      actionApiName,
      validationDigest,
      validationResult: "INVALID",
      executed: false,
      receiptId: `${ONTOLOGY_API_NAME}:${actionApiName}:exec:${validationDigest.slice(0, 12)}`,
      failureMessages: [msg],
    };
  }
}

export async function executeWithGovernance(
  runtime: MailerOsdkRuntime,
  actionApiName: ActionApiName,
  baseParameters: Record<string, unknown>,
  targetMode: ExecutionMode,
): Promise<{
  validation: GovernedExecutionResult;
  execution?: GovernedExecutionResult;
}> {
  const validation = await runGovernedAction(
    runtime,
    actionApiName,
    {
      ...baseParameters,
      dryRunVerified: false,
      status: "validated",
    },
    "VALIDATE_ONLY",
  );

  if (targetMode === "VALIDATE_ONLY" || validation.validationResult !== "VALID") {
    return { validation };
  }

  const execution = await runGovernedAction(
    runtime,
    actionApiName,
    {
      ...baseParameters,
      dryRunVerified: true,
      validationDigest: validation.validationDigest,
      status: "verified",
    },
    "VALIDATE_AND_EXECUTE",
  );

  return { validation, execution };
}

export { $Actions, $Objects, $ontologyRid };
