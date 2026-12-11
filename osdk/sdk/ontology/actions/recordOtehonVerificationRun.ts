import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordOtehonVerificationRun {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    apexCommit: {
      displayName: 'ApexCommit';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    cleanWorktreesVerified: {
      displayName: 'CleanWorktreesVerified';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    dryRunOnly: {
      displayName: 'DryRunOnly';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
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
    executionPlane: {
      displayName: 'ExecutionPlane';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    kbbCommit: {
      displayName: 'KbbCommit';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    kotobaCommitPrimary: {
      displayName: 'KotobaCommitPrimary';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    kotobaCommitSecondary: {
      displayName: 'KotobaCommitSecondary';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ruleId: {
      displayName: 'RuleId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    runId: {
      displayName: 'RunId';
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
    suiteCount: {
      displayName: 'SuiteCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    verifiedAt: {
      displayName: 'VerifiedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
  };

  /**
   * Record a typed otehon/verify-local.mts verification receipt with pinned commit hashes and 7 CLJC mail suites.
   */
  export interface Params {
    readonly apexCommit: ActionParam.PrimitiveType<'string'>;

    readonly cleanWorktreesVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly dryRunOnly: ActionParam.PrimitiveType<'boolean'>;

    readonly dryRunVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly executionPlane: ActionParam.PrimitiveType<'string'>;

    readonly kbbCommit: ActionParam.PrimitiveType<'string'>;

    readonly kotobaCommitPrimary: ActionParam.PrimitiveType<'string'>;

    readonly kotobaCommitSecondary: ActionParam.PrimitiveType<'string'>;

    readonly ruleId: ActionParam.PrimitiveType<'string'>;

    readonly runId: ActionParam.PrimitiveType<'string'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly suiteCount: ActionParam.PrimitiveType<'integer'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly verifiedAt: ActionParam.PrimitiveType<'timestamp'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a typed otehon/verify-local.mts verification receipt with pinned commit hashes and 7 CLJC mail suites.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordOtehonVerificationRun.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordOtehonVerificationRun.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a typed otehon/verify-local.mts verification receipt with pinned commit hashes and 7 CLJC mail suites.
 * @param {ActionParam.PrimitiveType<"string">} apexCommit
 * @param {ActionParam.PrimitiveType<"boolean">} cleanWorktreesVerified
 * @param {ActionParam.PrimitiveType<"boolean">} dryRunOnly
 * @param {ActionParam.PrimitiveType<"boolean">} dryRunVerified
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} executionPlane
 * @param {ActionParam.PrimitiveType<"string">} kbbCommit
 * @param {ActionParam.PrimitiveType<"string">} kotobaCommitPrimary
 * @param {ActionParam.PrimitiveType<"string">} kotobaCommitSecondary
 * @param {ActionParam.PrimitiveType<"string">} ruleId
 * @param {ActionParam.PrimitiveType<"string">} runId
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"integer">} suiteCount
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"timestamp">} verifiedAt
 */
export interface recordOtehonVerificationRun extends ActionDefinition<recordOtehonVerificationRun.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordOtehonVerificationRun';
    description: 'Record a typed otehon/verify-local.mts verification receipt with pinned commit hashes and 7 CLJC mail suites.';
    displayName: 'Record Otehon Verification Run';
    modifiedEntities: {
      OtehonVerificationRun: {
        created: true;
        modified: false;
      };
    };
    parameters: recordOtehonVerificationRun.ParamsDefinition;
    rid: 'ri.action.record-otehon-verification-run';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-otehon-verification-run';

    signatures: recordOtehonVerificationRun.Signatures;
  };
  apiName: 'recordOtehonVerificationRun';
  type: 'action';
  unsanitizedApiName: 'record-otehon-verification-run';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordOtehonVerificationRun: recordOtehonVerificationRun = {
  apiName: 'recordOtehonVerificationRun',
  type: 'action',
  unsanitizedApiName: 'record-otehon-verification-run',
  osdkMetadata: $osdkMetadata,
};
