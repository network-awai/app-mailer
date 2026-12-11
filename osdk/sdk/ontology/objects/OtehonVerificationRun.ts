import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { MailRouteRule } from './MailRouteRule.js';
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

export namespace OtehonVerificationRun {
  export type PropertyKeys =
    | 'apexCommit'
    | 'cleanWorktreesVerified'
    | 'dryRunOnly'
    | 'dryRunVerified'
    | 'egressPermitted'
    | 'executionMode'
    | 'executionPlane'
    | 'kbbCommit'
    | 'kotobaCommitPrimary'
    | 'kotobaCommitSecondary'
    | 'ruleId'
    | 'runId'
    | 'status'
    | 'suiteCount'
    | 'validationDigest'
    | 'verifiedAt';

  export interface Links {
    readonly routeRule: $SingleLinkAccessor<MailRouteRule>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ApexCommit'
     */
    readonly apexCommit: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CleanWorktreesVerified'
     */
    readonly cleanWorktreesVerified: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DryRunOnly'
     */
    readonly dryRunOnly: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DryRunVerified'
     */
    readonly dryRunVerified: $PropType['boolean'] | undefined;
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
     *   display name: 'ExecutionPlane'
     */
    readonly executionPlane: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KbbCommit'
     */
    readonly kbbCommit: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KotobaCommitPrimary'
     */
    readonly kotobaCommitPrimary: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KotobaCommitSecondary'
     */
    readonly kotobaCommitSecondary: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RuleId'
     */
    readonly ruleId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RunId'
     */
    readonly runId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SuiteCount'
     */
    readonly suiteCount: $PropType['integer'] | undefined;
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
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<OtehonVerificationRun, OtehonVerificationRun.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof OtehonVerificationRun.Props = keyof OtehonVerificationRun.Props,
  > = $Osdk.Instance<OtehonVerificationRun, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof OtehonVerificationRun.Props = keyof OtehonVerificationRun.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface OtehonVerificationRun extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'OtehonVerificationRun';
  primaryKeyApiName: 'runId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: OtehonVerificationRun.ObjectSet;
    props: OtehonVerificationRun.Props;
    linksType: OtehonVerificationRun.Links;
    strictProps: OtehonVerificationRun.StrictProps;
    requiredProps: 'runId';
    apiName: 'OtehonVerificationRun';
    description: 'Typed otehon/verify-local.mts execution record verifying pinned repository commits, clean worktrees, and all 7 CLJC mail verification suites.';
    displayName: 'Otehon Verification Run';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      routeRule: $ObjectMetadata.Link<MailRouteRule, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'runId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ApexCommit'
       */
      apexCommit: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CleanWorktreesVerified'
       */
      cleanWorktreesVerified: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DryRunOnly'
       */
      dryRunOnly: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DryRunVerified'
       */
      dryRunVerified: $PropertyDef<'boolean', 'nullable', 'single'>;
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
       *   display name: 'ExecutionPlane'
       */
      executionPlane: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KbbCommit'
       */
      kbbCommit: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KotobaCommitPrimary'
       */
      kotobaCommitPrimary: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KotobaCommitSecondary'
       */
      kotobaCommitSecondary: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RuleId'
       */
      ruleId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RunId'
       */
      runId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SuiteCount'
       */
      suiteCount: $PropertyDef<'integer', 'nullable', 'single'>;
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
    };
    rid: 'ri.OtehonVerificationRun';
    status: 'ACTIVE';
    titleProperty: 'executionPlane';
    type: 'object';
    visibility: undefined;
  };
}

export const OtehonVerificationRun = {
  type: 'object',
  apiName: 'OtehonVerificationRun',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'runId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.OtehonVerificationRun',
  },
} satisfies OtehonVerificationRun & { internalDoNotUseMetadata: { rid: string } } as OtehonVerificationRun;
