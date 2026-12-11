import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { DeliveryAuthoritySnapshot } from './DeliveryAuthoritySnapshot.js';
import type { PrivateMailEnvelope } from './PrivateMailEnvelope.js';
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

export namespace RevocationReceipt {
  export type PropertyKeys =
    | 'dryRunVerified'
    | 'egressPermitted'
    | 'envelopeId'
    | 'executionMode'
    | 'reasonCode'
    | 'revocationId'
    | 'revocationScope'
    | 'revokedAt'
    | 'revokedCid'
    | 'snapshotId'
    | 'status'
    | 'tenantId'
    | 'validationDigest';

  export interface Links {
    readonly authoritySnapshot: $SingleLinkAccessor<DeliveryAuthoritySnapshot>;
    readonly envelope: $SingleLinkAccessor<PrivateMailEnvelope>;
  }

  export interface Props {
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
     *   display name: 'EnvelopeId'
     */
    readonly envelopeId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReasonCode'
     */
    readonly reasonCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RevocationId'
     */
    readonly revocationId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'RevocationScope'
     */
    readonly revocationScope: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RevokedAt'
     */
    readonly revokedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RevokedCid'
     */
    readonly revokedCid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SnapshotId'
     */
    readonly snapshotId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TenantId'
     */
    readonly tenantId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<RevocationReceipt, RevocationReceipt.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof RevocationReceipt.Props = keyof RevocationReceipt.Props,
  > = $Osdk.Instance<RevocationReceipt, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof RevocationReceipt.Props = keyof RevocationReceipt.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface RevocationReceipt extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'RevocationReceipt';
  primaryKeyApiName: 'revocationId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: RevocationReceipt.ObjectSet;
    props: RevocationReceipt.Props;
    linksType: RevocationReceipt.Links;
    strictProps: RevocationReceipt.StrictProps;
    requiredProps: 'revocationId';
    apiName: 'RevocationReceipt';
    description: 'Signed local revocation receipt blocking future delivery or plaintext release for a revoked CID or delivery authority snapshot.';
    displayName: 'Revocation Receipt';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      authoritySnapshot: $ObjectMetadata.Link<DeliveryAuthoritySnapshot, false>;
      envelope: $ObjectMetadata.Link<PrivateMailEnvelope, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'revocationId';
    primaryKeyType: 'string';
    properties: {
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
       *   display name: 'EnvelopeId'
       */
      envelopeId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReasonCode'
       */
      reasonCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RevocationId'
       */
      revocationId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RevocationScope'
       */
      revocationScope: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RevokedAt'
       */
      revokedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RevokedCid'
       */
      revokedCid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SnapshotId'
       */
      snapshotId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TenantId'
       */
      tenantId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.RevocationReceipt';
    status: 'ACTIVE';
    titleProperty: 'revokedCid';
    type: 'object';
    visibility: undefined;
  };
}

export const RevocationReceipt = {
  type: 'object',
  apiName: 'RevocationReceipt',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'revocationId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.RevocationReceipt',
  },
} satisfies RevocationReceipt & { internalDoNotUseMetadata: { rid: string } } as RevocationReceipt;
