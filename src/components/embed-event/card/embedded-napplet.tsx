import { Box, Card, CardProps, Flex, Heading, LinkBox, Text } from "@chakra-ui/react";
import { NostrEvent } from "nostr-tools";
import { Link as RouterLink } from "react-router-dom";

import { getNappletAddress, getNappletDescription, getNappletTitle } from "../../../helpers/nostr/napplets";
import HoverLinkOverlay from "../../hover-link-overlay";
import NappletIconImage from "../../napplets/napplet-icon";
import UserAvatarLink from "../../user/user-avatar-link";
import UserLink from "../../user/user-link";

/** An inline napplet manifest that opens the napplet when clicked */
export default function EmbeddedNapplet({ napplet, ...props }: Omit<CardProps, "children"> & { napplet: NostrEvent }) {
  const address = getNappletAddress(napplet);
  const description = getNappletDescription(napplet);

  return (
    <Card as={LinkBox} display="flex" flexDirection="row" gap="3" p="3" {...props}>
      <NappletIconImage event={napplet} boxSize="16" />
      <Box minW="0" flex="1">
        <Heading size="md" isTruncated>
          <HoverLinkOverlay as={RouterLink} to={`/app/${address}`}>
            {getNappletTitle(napplet)}
          </HoverLinkOverlay>
        </Heading>
        <Flex gap="2" alignItems="center" minW="0">
          <UserAvatarLink pubkey={napplet.pubkey} size="xs" />
          <UserLink pubkey={napplet.pubkey} isTruncated />
        </Flex>
        {description && (
          <Text color="GrayText" noOfLines={2}>
            {description}
          </Text>
        )}
      </Box>
    </Card>
  );
}
