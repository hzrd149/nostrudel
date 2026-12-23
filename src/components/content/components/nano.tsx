import { NanoAddressToken } from "../transform/nano-address";
import InlineNanoCard from "../../nano/inline-nano-card";
import ExpandableEmbed from "./content-embed";

export default function NanoAddress({ node }: { node: NanoAddressToken }) {
  return (
    <ExpandableEmbed label="Nano Address" url={`nano:${node.address}`} hideOnDefaultOpen>
      <InlineNanoCard address={node.address} zIndex={1} position="relative" />
    </ExpandableEmbed>
  );
}
