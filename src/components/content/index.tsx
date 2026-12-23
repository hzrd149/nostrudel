import { type ComponentType } from "react";
import { type ComponentMap } from "applesauce-react/hooks";
import { type CashuToken } from "applesauce-content/text/cashu";
import { type LightningInvoice as LightningInvoiceToken } from "applesauce-content/text/lightning";

import BlossomContent, { BlossomContentLink } from "./components/blossom";
import BipDefinition from "./components/bip";
import Cashu from "./components/cashu";
import { ImageGallery } from "./components/gallery";
import { InlineEmoji } from "./components/ininle-emoji";
import LightningInvoice from "./components/lightning";
import { NostrMentionCard, NostrMentionLink } from "./components/mention";
import NipDefinition from "./components/nip";
import MoneroAddress from "./components/monero";
import NanoAddress from "./components/nano";
import HashtagLink from "./links/hashtag";
import { type BIPToken } from "./transform/bip-notation";
import { type NIPToken } from "./transform/nip-notation";
import { type MoneroAddressToken } from "./transform/monero-address";
import { type NanoAddressToken } from "./transform/nano-address";

type ExtendedComponentMap = ComponentMap & {
  cashu?: ComponentType<{ node: CashuToken }>;
  lightning?: ComponentType<{ node: LightningInvoiceToken }>;
  nip?: ComponentType<{ node: NIPToken }>;
  bip?: ComponentType<{ node: BIPToken }>;
  monero?: ComponentType<{ node: MoneroAddressToken }>;
  nano?: ComponentType<{ node: NanoAddressToken }>;
};

export const components: ExtendedComponentMap = {
  blossom: BlossomContent,
  text: ({ node }) => <span>{node.value}</span>,
  mention: NostrMentionCard,
  cashu: Cashu,
  emoji: ({ node }) => <InlineEmoji url={node.url} code={node.code} />,
  hashtag: HashtagLink,
  nip: NipDefinition,
  bip: BipDefinition,
  gallery: ({ node }) => <ImageGallery images={node.links} />,
  lightning: ({ node }) => <LightningInvoice invoice={node.invoice} />,
  monero: MoneroAddress,
  nano: NanoAddress,
};

export const onlyLinkComponents: ComponentMap = {
  blossom: BlossomContentLink,
  text: ({ node }) => <span>{node.value}</span>,
  mention: NostrMentionLink,
  emoji: ({ node }) => <InlineEmoji url={node.url} code={node.code} />,
  hashtag: HashtagLink,
  nip: NipDefinition,
  bip: BipDefinition,
  monero: MoneroAddress,
  nano: NanoAddress,
  // Disabled components that do not render a link
  // cashu: Cashu,
  // gallery: ({ node }) => <ImageGallery images={node.links} />,
  // lightning: ({ node }) => <LightningInvoice invoice={node.invoice} />,
};
