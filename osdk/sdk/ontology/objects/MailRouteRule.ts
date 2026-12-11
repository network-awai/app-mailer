import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { PrivateMailEnvelope } from './PrivateMailEnvelope.js';
import type { OtehonVerificationRun } from './OtehonVerificationRun.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace MailRouteRule {
  export type PropertyKeys =
    | 'directReadAllowed'
    | 'dryRunVerified'
    | 'effectsEmpty'
    | 'egressPermitted'
    | 'executionMode'
    | 'fuelLimit'
    | 'memoryPages'
    | 'nsidPrefix'
    | 'plaintextFallbackCount'
    | 'routeDecision'
    | 'ruleId'
    | 'status'
    | 'validationDigest'
    | 'verifiedAt'
    | 'wasmComponent'
    | 'wasmFilename';

  export interface Links {
    readonly envelopes: PrivateMailEnvelope.ObjectSet;
    readonly verificationRuns: OtehonVerificationRun.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'DirectReadAllowed'
     */
    readonly directReadAllowed: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DryRunVerified'
     */
    readonly dryRunVerified: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EffectsEmpty'
     */
    readonly effectsEmpty: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FuelLimit'
     */
    readonly fuelLimit: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'MemoryPages'
     */
    readonly memoryPages: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'NsidPrefix'
     */
    readonly nsidPrefix: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PlaintextFallbackCount'
     */
    readonly plaintextFallbackCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RouteDecision'
     */
    readonly routeDecision: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RuleId'
     */
    readonly ruleId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'VerifiedAt'
     */
    readonly verifiedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'WasmComponent'
     */
    readonly wasmComponent: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'WasmFilename'
     */
    readonly wasmFilename: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<MailRouteRule, MailRouteRule.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof MailRouteRule.Props = keyof MailRouteRule.Props,
  > = $Osdk.Instance<MailRouteRule, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof MailRouteRule.Props = keyof MailRouteRule.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface MailRouteRule extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'MailRouteRule';
  primaryKeyApiName: 'ruleId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: MailRouteRule.ObjectSet;
    props: MailRouteRule.Props;
    linksType: MailRouteRule.Links;
    strictProps: MailRouteRule.StrictProps;
    requiredProps: 'ruleId';
    apiName: 'MailRouteRule';
    description: 'Pure aiueos mailer route admission rule (aiueos/mailer-route.edn & mailer_route.cljk) enforcing fail-closed JSON validation and zero plaintext fallback hosts.';
    displayName: 'Mail Route Rule';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      envelopes: $ObjectMetadata.Link<PrivateMailEnvelope, true>;
      verificationRuns: $ObjectMetadata.Link<OtehonVerificationRun, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'ruleId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'DirectReadAllowed'
       */
      directReadAllowed: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DryRunVerified'
       */
      dryRunVerified: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EffectsEmpty'
       */
      effectsEmpty: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FuelLimit'
       */
      fuelLimit: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'MemoryPages'
       */
      memoryPages: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'NsidPrefix'
       */
      nsidPrefix: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PlaintextFallbackCount'
       */
      plaintextFallbackCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RouteDecision'
       */
      routeDecision: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RuleId'
       */
      ruleId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'VerifiedAt'
       */
      verifiedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'WasmComponent'
       */
      wasmComponent: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'WasmFilename'
       */
      wasmFilename: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.MailRouteRule';
    status: 'ACTIVE';
    titleProperty: 'nsidPrefix';
    type: 'object';
    visibility: undefined;
  };
}

export const MailRouteRule = {
  type: 'object',
  apiName: 'MailRouteRule',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'ruleId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.MailRouteRule',
  },
} satisfies MailRouteRule & { internalDoNotUseMetadata: { rid: string } } as MailRouteRule;
