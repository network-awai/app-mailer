import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordRevocationReceipt {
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
    envelopeId: {
      displayName: 'EnvelopeId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    reasonCode: {
      displayName: 'ReasonCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    revocationId: {
      displayName: 'RevocationId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    revocationScope: {
      displayName: 'RevocationScope';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    revokedAt: {
      displayName: 'RevokedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    revokedCid: {
      displayName: 'RevokedCid';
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
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Record a signed local revocation receipt against an existing DeliveryAuthoritySnapshot and PrivateMailEnvelope.
   */
  export interface Params {
    readonly dryRunVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly envelopeId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly reasonCode: ActionParam.PrimitiveType<'string'>;

    readonly revocationId: ActionParam.PrimitiveType<'string'>;

    readonly revocationScope: ActionParam.PrimitiveType<'string'>;

    readonly revokedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly revokedCid: ActionParam.PrimitiveType<'string'>;

    readonly snapshotId: ActionParam.PrimitiveType<'string'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly tenantId: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a signed local revocation receipt against an existing DeliveryAuthoritySnapshot and PrivateMailEnvelope.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordRevocationReceipt.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordRevocationReceipt.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a signed local revocation receipt against an existing DeliveryAuthoritySnapshot and PrivateMailEnvelope.
 * @param {ActionParam.PrimitiveType<"boolean">} dryRunVerified
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} envelopeId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} reasonCode
 * @param {ActionParam.PrimitiveType<"string">} revocationId
 * @param {ActionParam.PrimitiveType<"string">} revocationScope
 * @param {ActionParam.PrimitiveType<"timestamp">} revokedAt
 * @param {ActionParam.PrimitiveType<"string">} revokedCid
 * @param {ActionParam.PrimitiveType<"string">} snapshotId
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"string">} tenantId
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordRevocationReceipt extends ActionDefinition<recordRevocationReceipt.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordRevocationReceipt';
    description: 'Record a signed local revocation receipt against an existing DeliveryAuthoritySnapshot and PrivateMailEnvelope.';
    displayName: 'Record Revocation Receipt';
    modifiedEntities: {
      RevocationReceipt: {
        created: true;
        modified: false;
      };
    };
    parameters: recordRevocationReceipt.ParamsDefinition;
    rid: 'ri.action.record-revocation-receipt';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-revocation-receipt';

    signatures: recordRevocationReceipt.Signatures;
  };
  apiName: 'recordRevocationReceipt';
  type: 'action';
  unsanitizedApiName: 'record-revocation-receipt';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordRevocationReceipt: recordRevocationReceipt = {
  apiName: 'recordRevocationReceipt',
  type: 'action',
  unsanitizedApiName: 'record-revocation-receipt',
  osdkMetadata: $osdkMetadata,
};
