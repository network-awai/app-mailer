import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { PrivateMailEnvelope } from './PrivateMailEnvelope.js';
import type { RevocationReceipt } from './RevocationReceipt.js';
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

export namespace DeliveryAuthoritySnapshot {
  export type PropertyKeys =
    | 'dryRunVerified'
    | 'egressPermitted'
    | 'executionMode'
    | 'expiresAt'
    | 'holderDid'
    | 'isRevoked'
    | 'issuedAt'
    | 'maxBytes'
    | 'snapshotCid'
    | 'snapshotId'
    | 'snapshotSha256'
    | 'status'
    | 'tenantId'
    | 'trustRootSha256'
    | 'validationDigest';

  export interface Links {
    readonly envelopes: PrivateMailEnvelope.ObjectSet;
    readonly revocations: RevocationReceipt.ObjectSet;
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
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExpiresAt'
     */
    readonly expiresAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'HolderDid'
     */
    readonly holderDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'IsRevoked'
     */
    readonly isRevoked: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'IssuedAt'
     */
    readonly issuedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'MaxBytes'
     */
    readonly maxBytes: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SnapshotCid'
     */
    readonly snapshotCid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SnapshotId'
     */
    readonly snapshotId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'SnapshotSha256'
     */
    readonly snapshotSha256: $PropType['string'] | undefined;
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
     *   display name: 'TrustRootSha256'
     */
    readonly trustRootSha256: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<DeliveryAuthoritySnapshot, DeliveryAuthoritySnapshot.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof DeliveryAuthoritySnapshot.Props = keyof DeliveryAuthoritySnapshot.Props,
  > = $Osdk.Instance<DeliveryAuthoritySnapshot, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof DeliveryAuthoritySnapshot.Props = keyof DeliveryAuthoritySnapshot.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface DeliveryAuthoritySnapshot extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'DeliveryAuthoritySnapshot';
  primaryKeyApiName: 'snapshotId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: DeliveryAuthoritySnapshot.ObjectSet;
    props: DeliveryAuthoritySnapshot.Props;
    linksType: DeliveryAuthoritySnapshot.Links;
    strictProps: DeliveryAuthoritySnapshot.StrictProps;
    requiredProps: 'snapshotId';
    apiName: 'DeliveryAuthoritySnapshot';
    description: 'Signed dango delivery authority snapshot (otehon/src/mail/{otehon,browser}_delivery_host.cljc) with freshness bounds and fail-closed revocation status.';
    displayName: 'Delivery Authority Snapshot';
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
      revocations: $ObjectMetadata.Link<RevocationReceipt, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'snapshotId';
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
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExpiresAt'
       */
      expiresAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HolderDid'
       */
      holderDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IsRevoked'
       */
      isRevoked: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IssuedAt'
       */
      issuedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'MaxBytes'
       */
      maxBytes: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SnapshotCid'
       */
      snapshotCid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SnapshotId'
       */
      snapshotId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SnapshotSha256'
       */
      snapshotSha256: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'TrustRootSha256'
       */
      trustRootSha256: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.DeliveryAuthoritySnapshot';
    status: 'ACTIVE';
    titleProperty: 'tenantId';
    type: 'object';
    visibility: undefined;
  };
}

export const DeliveryAuthoritySnapshot = {
  type: 'object',
  apiName: 'DeliveryAuthoritySnapshot',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'snapshotId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.DeliveryAuthoritySnapshot',
  },
} satisfies DeliveryAuthoritySnapshot & { internalDoNotUseMetadata: { rid: string } } as DeliveryAuthoritySnapshot;
