import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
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

export namespace MailBinding {
  export type PropertyKeys =
    | 'aliasAddress'
    | 'bindingId'
    | 'boundAt'
    | 'credentialKeyFingerprint'
    | 'dryRunVerified'
    | 'egressPermitted'
    | 'executionMode'
    | 'holderDid'
    | 'isActive'
    | 'status'
    | 'validationDigest';

  export interface Links {
    readonly envelopes: PrivateMailEnvelope.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AliasAddress'
     */
    readonly aliasAddress: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BindingId'
     */
    readonly bindingId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'BoundAt'
     */
    readonly boundAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CredentialKeyFingerprint'
     */
    readonly credentialKeyFingerprint: $PropType['string'] | undefined;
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
     *   display name: 'HolderDid'
     */
    readonly holderDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'IsActive'
     */
    readonly isActive: $PropType['boolean'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<MailBinding, MailBinding.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof MailBinding.Props = keyof MailBinding.Props,
  > = $Osdk.Instance<MailBinding, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof MailBinding.Props = keyof MailBinding.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface MailBinding extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'MailBinding';
  primaryKeyApiName: 'bindingId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: MailBinding.ObjectSet;
    props: MailBinding.Props;
    linksType: MailBinding.Links;
    strictProps: MailBinding.StrictProps;
    requiredProps: 'bindingId';
    apiName: 'MailBinding';
    description: 'Authenticated address-to-holder DID and key-fingerprint binding aligned with proto/v1/mailer.proto AliasAddress and otehon/src/mail/private_mail.cljc :bindings!.';
    displayName: 'Mail Binding';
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
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'bindingId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AliasAddress'
       */
      aliasAddress: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BindingId'
       */
      bindingId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BoundAt'
       */
      boundAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CredentialKeyFingerprint'
       */
      credentialKeyFingerprint: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'HolderDid'
       */
      holderDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IsActive'
       */
      isActive: $PropertyDef<'boolean', 'nullable', 'single'>;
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
    rid: 'ri.MailBinding';
    status: 'ACTIVE';
    titleProperty: 'aliasAddress';
    type: 'object';
    visibility: undefined;
  };
}

export const MailBinding = {
  type: 'object',
  apiName: 'MailBinding',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'bindingId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.MailBinding',
  },
} satisfies MailBinding & { internalDoNotUseMetadata: { rid: string } } as MailBinding;
