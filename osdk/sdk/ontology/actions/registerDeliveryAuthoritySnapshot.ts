import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerDeliveryAuthoritySnapshot {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    dryRunVerified: {
      displayName: 'DryRunVerified';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    expiresAt: {
      displayName: 'ExpiresAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    holderDid: {
      displayName: 'HolderDid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    isRevoked: {
      displayName: 'IsRevoked';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    issuedAt: {
      displayName: 'IssuedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    maxBytes: {
      displayName: 'MaxBytes';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    snapshotCid: {
      displayName: 'SnapshotCid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    snapshotId: {
      displayName: 'SnapshotId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    snapshotSha256: {
      displayName: 'SnapshotSha256';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    status: {
      displayName: 'Status';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    tenantId: {
      displayName: 'TenantId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    trustRootSha256: {
      displayName: 'TrustRootSha256';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Register a signed dango delivery authority snapshot with bounded size (<=65536 bytes) and freshness window.
   */
  export interface Params {
    readonly dryRunVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly expiresAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly holderDid: ActionParam.PrimitiveType<'string'>;

    readonly isRevoked: ActionParam.PrimitiveType<'boolean'>;

    readonly issuedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly maxBytes: ActionParam.PrimitiveType<'integer'>;

    readonly snapshotCid: ActionParam.PrimitiveType<'string'>;

    readonly snapshotId: ActionParam.PrimitiveType<'string'>;

    readonly snapshotSha256: ActionParam.PrimitiveType<'string'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly tenantId: ActionParam.PrimitiveType<'string'>;

    readonly trustRootSha256: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Register a signed dango delivery authority snapshot with bounded size (<=65536 bytes) and freshness window.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: registerDeliveryAuthoritySnapshot.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerDeliveryAuthoritySnapshot.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Register a signed dango delivery authority snapshot with bounded size (<=65536 bytes) and freshness window.
 * @param {ActionParam.PrimitiveType<"boolean">} dryRunVerified
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"timestamp">} expiresAt
 * @param {ActionParam.PrimitiveType<"string">} holderDid
 * @param {ActionParam.PrimitiveType<"boolean">} isRevoked
 * @param {ActionParam.PrimitiveType<"timestamp">} issuedAt
 * @param {ActionParam.PrimitiveType<"integer">} maxBytes
 * @param {ActionParam.PrimitiveType<"string">} snapshotCid
 * @param {ActionParam.PrimitiveType<"string">} snapshotId
 * @param {ActionParam.PrimitiveType<"string">} snapshotSha256
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"string">} tenantId
 * @param {ActionParam.PrimitiveType<"string">} trustRootSha256
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface registerDeliveryAuthoritySnapshot extends ActionDefinition<registerDeliveryAuthoritySnapshot.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerDeliveryAuthoritySnapshot';
    description: 'Register a signed dango delivery authority snapshot with bounded size (<=65536 bytes) and freshness window.';
    displayName: 'Register Delivery Authority Snapshot';
    modifiedEntities: {
      DeliveryAuthoritySnapshot: {
        created: true;
        modified: false;
      };
    };
    parameters: registerDeliveryAuthoritySnapshot.ParamsDefinition;
    rid: 'ri.action.register-delivery-authority-snapshot';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-delivery-authority-snapshot';

    signatures: registerDeliveryAuthoritySnapshot.Signatures;
  };
  apiName: 'registerDeliveryAuthoritySnapshot';
  type: 'action';
  unsanitizedApiName: 'register-delivery-authority-snapshot';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerDeliveryAuthoritySnapshot: registerDeliveryAuthoritySnapshot = {
  apiName: 'registerDeliveryAuthoritySnapshot',
  type: 'action',
  unsanitizedApiName: 'register-delivery-authority-snapshot',
  osdkMetadata: $osdkMetadata,
};
