import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerMailRouteRule {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    directReadAllowed: {
      displayName: 'DirectReadAllowed';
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
    effectsEmpty: {
      displayName: 'EffectsEmpty';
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
    fuelLimit: {
      displayName: 'FuelLimit';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    memoryPages: {
      displayName: 'MemoryPages';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    nsidPrefix: {
      displayName: 'NsidPrefix';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    plaintextFallbackCount: {
      displayName: 'PlaintextFallbackCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    routeDecision: {
      displayName: 'RouteDecision';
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
    verifiedAt: {
      displayName: 'VerifiedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    wasmComponent: {
      displayName: 'WasmComponent';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    wasmFilename: {
      displayName: 'WasmFilename';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Validate and register an aiueos mailer route admission rule with zero plaintext fallbacks and empty effects.
   */
  export interface Params {
    readonly directReadAllowed: ActionParam.PrimitiveType<'boolean'>;

    readonly dryRunVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly effectsEmpty: ActionParam.PrimitiveType<'boolean'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly fuelLimit: ActionParam.PrimitiveType<'integer'>;

    readonly memoryPages: ActionParam.PrimitiveType<'integer'>;

    readonly nsidPrefix: ActionParam.PrimitiveType<'string'>;

    readonly plaintextFallbackCount: ActionParam.PrimitiveType<'integer'>;

    readonly routeDecision: ActionParam.PrimitiveType<'string'>;

    readonly ruleId: ActionParam.PrimitiveType<'string'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly verifiedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly wasmComponent: ActionParam.PrimitiveType<'string'>;

    readonly wasmFilename: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Validate and register an aiueos mailer route admission rule with zero plaintext fallbacks and empty effects.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: registerMailRouteRule.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerMailRouteRule.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Validate and register an aiueos mailer route admission rule with zero plaintext fallbacks and empty effects.
 * @param {ActionParam.PrimitiveType<"boolean">} directReadAllowed
 * @param {ActionParam.PrimitiveType<"boolean">} dryRunVerified
 * @param {ActionParam.PrimitiveType<"boolean">} effectsEmpty
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"integer">} fuelLimit
 * @param {ActionParam.PrimitiveType<"integer">} memoryPages
 * @param {ActionParam.PrimitiveType<"string">} nsidPrefix
 * @param {ActionParam.PrimitiveType<"integer">} plaintextFallbackCount
 * @param {ActionParam.PrimitiveType<"string">} routeDecision
 * @param {ActionParam.PrimitiveType<"string">} ruleId
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"timestamp">} verifiedAt
 * @param {ActionParam.PrimitiveType<"string">} wasmComponent
 * @param {ActionParam.PrimitiveType<"string">} wasmFilename
 */
export interface registerMailRouteRule extends ActionDefinition<registerMailRouteRule.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerMailRouteRule';
    description: 'Validate and register an aiueos mailer route admission rule with zero plaintext fallbacks and empty effects.';
    displayName: 'Register Mail Route Rule';
    modifiedEntities: {
      MailRouteRule: {
        created: true;
        modified: false;
      };
    };
    parameters: registerMailRouteRule.ParamsDefinition;
    rid: 'ri.action.register-mail-route-rule';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-mail-route-rule';

    signatures: registerMailRouteRule.Signatures;
  };
  apiName: 'registerMailRouteRule';
  type: 'action';
  unsanitizedApiName: 'register-mail-route-rule';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerMailRouteRule: registerMailRouteRule = {
  apiName: 'registerMailRouteRule',
  type: 'action',
  unsanitizedApiName: 'register-mail-route-rule',
  osdkMetadata: $osdkMetadata,
};
