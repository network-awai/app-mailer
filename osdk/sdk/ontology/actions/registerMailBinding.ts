import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerMailBinding {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    aliasAddress: {
      displayName: 'AliasAddress';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    bindingId: {
      displayName: 'BindingId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    boundAt: {
      displayName: 'BoundAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    credentialKeyFingerprint: {
      displayName: 'CredentialKeyFingerprint';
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
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    holderDid: {
      displayName: 'HolderDid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    isActive: {
      displayName: 'IsActive';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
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
   * Register an authenticated alias address to holder DID and public key-fingerprint binding (zero raw credentials).
   */
  export interface Params {
    readonly aliasAddress: ActionParam.PrimitiveType<'string'>;

    readonly bindingId: ActionParam.PrimitiveType<'string'>;

    readonly boundAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly credentialKeyFingerprint: ActionParam.PrimitiveType<'string'>;

    readonly dryRunVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly holderDid: ActionParam.PrimitiveType<'string'>;

    readonly isActive: ActionParam.PrimitiveType<'boolean'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Register an authenticated alias address to holder DID and public key-fingerprint binding (zero raw credentials).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: registerMailBinding.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerMailBinding.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Register an authenticated alias address to holder DID and public key-fingerprint binding (zero raw credentials).
 * @param {ActionParam.PrimitiveType<"string">} aliasAddress
 * @param {ActionParam.PrimitiveType<"string">} bindingId
 * @param {ActionParam.PrimitiveType<"timestamp">} boundAt
 * @param {ActionParam.PrimitiveType<"string">} credentialKeyFingerprint
 * @param {ActionParam.PrimitiveType<"boolean">} dryRunVerified
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} holderDid
 * @param {ActionParam.PrimitiveType<"boolean">} isActive
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface registerMailBinding extends ActionDefinition<registerMailBinding.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerMailBinding';
    description: 'Register an authenticated alias address to holder DID and public key-fingerprint binding (zero raw credentials).';
    displayName: 'Register Mail Binding';
    modifiedEntities: {
      MailBinding: {
        created: true;
        modified: false;
      };
    };
    parameters: registerMailBinding.ParamsDefinition;
    rid: 'ri.action.register-mail-binding';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-mail-binding';

    signatures: registerMailBinding.Signatures;
  };
  apiName: 'registerMailBinding';
  type: 'action';
  unsanitizedApiName: 'register-mail-binding';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerMailBinding: registerMailBinding = {
  apiName: 'registerMailBinding',
  type: 'action',
  unsanitizedApiName: 'register-mail-binding',
  osdkMetadata: $osdkMetadata,
};
