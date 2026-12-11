export const ONTOLOGY_RID = "ri.ontology.itonami.ontology.app-mailer" as const;
export const ONTOLOGY_API_NAME = "app-mailer" as const;
export const ONTOLOGY_DISPLAY_NAME =
  "Awai Private Mail, Route Admission & Delivery Authority Ontology" as const;

export const MAILER_VERSION = "0.2.0" as const;
export const MAILER_NSID_PREFIX = "ai.etzhayyim.apps.mailer." as const;
export const PRIVATE_MAIL_SCHEMA = "awai.mail/private-message-v1" as const;

export const AIUEOS_MAILER_ROUTE = {
  component: ":app/mailer-route",
  kind: ":app",
  trust: ":untrusted",
  source: "mailer_route.cljk",
  wasm: "mailer_route.wasm",
  entry: "main",
  exports: [":app/main", ":app/admission", ":app/fallback-ok", ":app/query-merge"] as const,
  effectsEmpty: true,
  memoryPages: 16,
  fuelLimit: 5_000_000,
} as const;

export const ROUTE_DECISIONS = ["dispatcher", "pds", "direct-read", "reject"] as const;
export type RouteDecision = (typeof ROUTE_DECISIONS)[number];

export const EMAIL_STATUS_TYPES = [
  "EMAIL_STATUS_TYPE_UNSPECIFIED",
  "EMAIL_STATUS_TYPE_QUEUED",
  "EMAIL_STATUS_TYPE_SENDING",
  "EMAIL_STATUS_TYPE_SENT",
  "EMAIL_STATUS_TYPE_DELIVERED",
  "EMAIL_STATUS_TYPE_BOUNCED",
  "EMAIL_STATUS_TYPE_FAILED",
] as const;
export type EmailStatusType = (typeof EMAIL_STATUS_TYPES)[number];

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const OPERATION_STATUSES = ["validated", "planned", "verified", "rejected"] as const;
export type OperationStatus = (typeof OPERATION_STATUSES)[number];

export const EXECUTION_PLANES = ["awai-vm-linux", "local-node24"] as const;
export type ExecutionPlane = (typeof EXECUTION_PLANES)[number];

export const REVOCATION_REASONS = [
  "user-requested",
  "key-compromise",
  "binding-superseded",
  "policy-violation",
] as const;
export type RevocationReason = (typeof REVOCATION_REASONS)[number];

export const GREEN_CROSS_POLICY = {
  adr: "ADR-2608130100",
  credentialCardAdr: "ADR-0093",
  egressPermitted: false,
  keychainProhibited: true,
  reservedPort: 8788,
  maxSnapshotBytes: 65_536,
  maxRecipients: 32,
  bccSupported: false,
} as const;
