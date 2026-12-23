import { describe, expect, it } from "vitest";
import type { Root } from "applesauce-content/nast";

import { isValidNanoAddress, nanoAddresses } from "../nano-address";

// The genesis account and the burn address are both well known, valid Nano addresses
const GENESIS = "nano_3t6k35gi95xu6tergt6p69ck76ogmitsa8mnijtpxm9fkcm736xtoncuohr3";
const BURN = "nano_1111111111111111111111111111111111111111111111111111hifc8npp";

function transform(value: string) {
  const tree = { type: "root", children: [{ type: "text", value }] } as unknown as Root;
  nanoAddresses()(tree, undefined as never, () => {});
  return tree.children as unknown as { type: string; value: string; address?: string }[];
}

describe("isValidNanoAddress", () => {
  it("accepts valid addresses", () => {
    expect(isValidNanoAddress(GENESIS)).toBe(true);
    expect(isValidNanoAddress(BURN)).toBe(true);
    expect(isValidNanoAddress(GENESIS.replace("nano_", "xrb_"))).toBe(true);
  });

  it("rejects a bad checksum", () => {
    expect(isValidNanoAddress(GENESIS.slice(0, -1) + "4")).toBe(false);
  });

  it("rejects malformed addresses", () => {
    expect(isValidNanoAddress(GENESIS.slice(0, -1))).toBe(false);
    expect(isValidNanoAddress(GENESIS.replace("nano_", "nano-"))).toBe(false);
    expect(isValidNanoAddress(GENESIS.replace("nano_3", "nano_2"))).toBe(false);
  });
});

describe("nanoAddresses", () => {
  it("finds an address in note text", () => {
    const children = transform(`Tips welcome: ${GENESIS} thanks!`);
    expect(children.map((c) => c.type)).toEqual(["text", "nano", "text"]);
    expect(children[1].address).toBe(GENESIS);
    expect(children[2].value).toBe(" thanks!");
  });

  it("finds legacy xrb_ addresses", () => {
    const address = GENESIS.replace("nano_", "xrb_");
    expect(transform(address).map((c) => c.address)).toEqual([address]);
  });

  it("leaves addresses with a bad checksum as text", () => {
    const value = `send to ${GENESIS.slice(0, -1)}4`;
    expect(transform(value)).toEqual([{ type: "text", value }]);
  });

  it("does not match inside a longer word", () => {
    const value = `${GENESIS}a`;
    expect(transform(value)).toEqual([{ type: "text", value }]);
  });
});
