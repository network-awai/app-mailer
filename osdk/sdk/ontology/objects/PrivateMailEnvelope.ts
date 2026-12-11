import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { MailRouteRule } from './MailRouteRule.js';
import type { DeliveryAuthoritySnapshot } from './DeliveryAuthoritySnapshot.js';
import type { MailBinding } from './MailBinding.js';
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

export namespace PrivateMailEnvelope {
  export type PropertyKeys =
    | 'authorDid'
    | 'bccSupported'
    | 'bindingId'
    | 'ciphertextCid'
    | 'ciphertextSha256'
    | 'dryRunVerified'
    | 'egressPermitted'
    | 'emailStatus'
    | 'envelopeId'
    | 'executionMode'
    | 'messageId'
    | 'recipientCount'
    | 'ruleId'
    | 'schemaVersion'
    | 'sealedAt'
    | 'snapshotId'
    | 'status'
    | 'validationDigest';

  export interface Links {
    readonly authoritySnapshot: $SingleLinkAccessor<DeliveryAuthoritySnapshot>;
    readonly mailBinding: $SingleLinkAccessor<MailBinding>;
    readonly revocations: RevocationReceipt.ObjectSet;
    readonly routeRule: $SingleLinkAccessor<MailRouteRule>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AuthorDid'
     */
    readonly authorDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BccSupported'
     */
    readonly bccSupported: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BindingId'
     */
    readonly bindingId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CiphertextCid'
     */
    readonly ciphertextCid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CiphertextSha256'
     */
    readonly ciphertextSha256: $PropType['string'] | undefined;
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
     *   display name: 'EmailStatus'
     */
    readonly emailStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EnvelopeId'
     */
    readonly envelopeId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'MessageId'
     */
    readonly messageId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RecipientCount'
     */
    readonly recipientCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RuleId'
     */
    readonly ruleId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SchemaVersion'
     */
    readonly schemaVersion: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SealedAt'
     */
    readonly sealedAt: $PropType['timestamp'] | undefined;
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
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<PrivateMailEnvelope, PrivateMailEnvelope.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PrivateMailEnvelope.Props = keyof PrivateMailEnvelope.Props,
  > = $Osdk.Instance<PrivateMailEnvelope, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PrivateMailEnvelope.Props = keyof PrivateMailEnvelope.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface PrivateMailEnvelope extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'PrivateMailEnvelope';
  primaryKeyApiName: 'envelopeId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: PrivateMailEnvelope.ObjectSet;
    props: PrivateMailEnvelope.Props;
    linksType: PrivateMailEnvelope.Links;
    strictProps: PrivateMailEnvelope.StrictProps;
    requiredProps: 'envelopeId';
    apiName: 'PrivateMailEnvelope';
    description: 'Ciphertext-only E2EE private mail envelope metadata (awai.mail/private-message-v1). Stores zero plaintext body, private keys, or raw passphrases per ADR-0093.';
    displayName: 'Private Mail Envelope';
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
      mailBinding: $ObjectMetadata.Link<MailBinding, false>;
      revocations: $ObjectMetadata.Link<RevocationReceipt, true>;
      routeRule: $ObjectMetadata.Link<MailRouteRule, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'envelopeId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AuthorDid'
       */
      authorDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BccSupported'
       */
      bccSupported: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BindingId'
       */
      bindingId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CiphertextCid'
       */
      ciphertextCid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CiphertextSha256'
       */
      ciphertextSha256: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'EmailStatus'
       */
      emailStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EnvelopeId'
       */
      envelopeId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'MessageId'
       */
      messageId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecipientCount'
       */
      recipientCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RuleId'
       */
      ruleId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SchemaVersion'
       */
      schemaVersion: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SealedAt'
       */
      sealedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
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
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.PrivateMailEnvelope';
    status: 'ACTIVE';
    titleProperty: 'messageId';
    type: 'object';
    visibility: undefined;
  };
}

export const PrivateMailEnvelope = {
  type: 'object',
  apiName: 'PrivateMailEnvelope',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'envelopeId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.PrivateMailEnvelope',
  },
} satisfies PrivateMailEnvelope & { internalDoNotUseMetadata: { rid: string } } as PrivateMailEnvelope;
