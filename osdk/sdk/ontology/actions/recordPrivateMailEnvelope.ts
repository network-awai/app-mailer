import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordPrivateMailEnvelope {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    authorDid: {
      displayName: 'AuthorDid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    bccSupported: {
      displayName: 'BccSupported';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    bindingId: {
      displayName: 'BindingId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ciphertextCid: {
      displayName: 'CiphertextCid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ciphertextSha256: {
      displayName: 'CiphertextSha256';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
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
    emailStatus: {
      displayName: 'EmailStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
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
    messageId: {
      displayName: 'MessageId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    recipientCount: {
      displayName: 'RecipientCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    ruleId: {
      displayName: 'RuleId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    schemaVersion: {
      displayName: 'SchemaVersion';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sealedAt: {
      displayName: 'SealedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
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
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Record ciphertext-only private mail envelope metadata after verifying active binding, route rule, and fresh non-revoked delivery authority snapshot.
   */
  export interface Params {
    readonly authorDid: ActionParam.PrimitiveType<'string'>;

    readonly bccSupported: ActionParam.PrimitiveType<'boolean'>;

    readonly bindingId: ActionParam.PrimitiveType<'string'>;

    readonly ciphertextCid: ActionParam.PrimitiveType<'string'>;

    readonly ciphertextSha256: ActionParam.PrimitiveType<'string'>;

    readonly dryRunVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly emailStatus: ActionParam.PrimitiveType<'string'>;

    readonly envelopeId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly messageId: ActionParam.PrimitiveType<'string'>;

    readonly recipientCount: ActionParam.PrimitiveType<'integer'>;

    readonly ruleId: ActionParam.PrimitiveType<'string'>;

    readonly schemaVersion: ActionParam.PrimitiveType<'string'>;

    readonly sealedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly snapshotId: ActionParam.PrimitiveType<'string'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record ciphertext-only private mail envelope metadata after verifying active binding, route rule, and fresh non-revoked delivery authority snapshot.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordPrivateMailEnvelope.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordPrivateMailEnvelope.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record ciphertext-only private mail envelope metadata after verifying active binding, route rule, and fresh non-revoked delivery authority snapshot.
 * @param {ActionParam.PrimitiveType<"string">} authorDid
 * @param {ActionParam.PrimitiveType<"boolean">} bccSupported
 * @param {ActionParam.PrimitiveType<"string">} bindingId
 * @param {ActionParam.PrimitiveType<"string">} ciphertextCid
 * @param {ActionParam.PrimitiveType<"string">} ciphertextSha256
 * @param {ActionParam.PrimitiveType<"boolean">} dryRunVerified
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} emailStatus
 * @param {ActionParam.PrimitiveType<"string">} envelopeId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} messageId
 * @param {ActionParam.PrimitiveType<"integer">} recipientCount
 * @param {ActionParam.PrimitiveType<"string">} ruleId
 * @param {ActionParam.PrimitiveType<"string">} schemaVersion
 * @param {ActionParam.PrimitiveType<"timestamp">} sealedAt
 * @param {ActionParam.PrimitiveType<"string">} snapshotId
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordPrivateMailEnvelope extends ActionDefinition<recordPrivateMailEnvelope.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordPrivateMailEnvelope';
    description: 'Record ciphertext-only private mail envelope metadata after verifying active binding, route rule, and fresh non-revoked delivery authority snapshot.';
    displayName: 'Record Private Mail Envelope';
    modifiedEntities: {
      PrivateMailEnvelope: {
        created: true;
        modified: false;
      };
    };
    parameters: recordPrivateMailEnvelope.ParamsDefinition;
    rid: 'ri.action.record-private-mail-envelope';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-private-mail-envelope';

    signatures: recordPrivateMailEnvelope.Signatures;
  };
  apiName: 'recordPrivateMailEnvelope';
  type: 'action';
  unsanitizedApiName: 'record-private-mail-envelope';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordPrivateMailEnvelope: recordPrivateMailEnvelope = {
  apiName: 'recordPrivateMailEnvelope',
  type: 'action',
  unsanitizedApiName: 'record-private-mail-envelope',
  osdkMetadata: $osdkMetadata,
};
