import { textNoteTransformers } from "applesauce-content/text";
import { useRenderedContent } from "applesauce-react/hooks";
import { NostrEvent } from "nostr-tools";
import React from "react";

import MediaOwnerProvider from "../../../../providers/local/media-owner";
import { components } from "../../../../components/content";
import {
  renderGenericUrl,
  renderImageUrl,
  renderSoundCloudUrl,
  renderWavlakeUrl,
} from "../../../../components/content/links";
import { bipDefinitions } from "../../../../components/content/transform/bip-notation";
import { nipDefinitions } from "../../../../components/content/transform/nip-notation";
import { moneroAddresses } from "../../../../components/content/transform/monero-address";
import { nanoAddresses } from "../../../../components/content/transform/nano-address";

const StreamChatMessageContentSymbol = Symbol.for("stream-chat-message-content");
const transformers = [...textNoteTransformers, nipDefinitions, bipDefinitions, moneroAddresses, nanoAddresses];
const linkRenderers = [renderImageUrl, renderWavlakeUrl, renderSoundCloudUrl, renderGenericUrl];

const ChatMessageContent = React.memo(({ event }: { event: NostrEvent }) => {
  const content = useRenderedContent(event, components, {
    transformers,
    linkRenderers,
    cacheKey: StreamChatMessageContentSymbol,
  });

  return <MediaOwnerProvider owner={event.pubkey}>{content}</MediaOwnerProvider>;
});

export default ChatMessageContent;
