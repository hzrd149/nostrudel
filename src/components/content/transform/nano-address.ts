import { Transformer } from "unified";
import { Root, findAndReplace, Node } from "applesauce-content/nast";
import { blake2b } from "@noble/hashes/blake2.js";

export interface NanoAddressToken extends Node {
  type: "nano";
  address: string;
  value: string;
}

declare module "applesauce-content/nast" {
  export interface NanoAddressToken extends Node {
    type: "nano";
    address: string;
    value: string;
  }

  export interface ContentMap {
    nano: NanoAddressToken;
  }
}

// Nano (XNO) addresses are "nano_" (or the legacy "xrb_") followed by 60 characters of Nano's base32
// alphabet (no 0, 2, l or v): 52 for the 256-bit public key and 8 for a 40-bit blake2b checksum.
const ALPHABET = "13456789abcdefghijkmnopqrstuwxyz";
const NANO_ADDRESS = /(?<![0-9a-z_])((?:nano|xrb)_[13][13-9a-km-uw-z]{59})(?![0-9a-z_])/g;

function decodeBase32(chars: string, bits: number): Uint8Array {
  let value = 0n;
  for (const char of chars) value = (value << 5n) | BigInt(ALPHABET.indexOf(char));
  // the encoding is padded at the front, drop the extra leading bits
  const bytes = new Uint8Array(bits / 8);
  for (let i = bytes.length - 1; i >= 0; i--) {
    bytes[i] = Number(value & 0xffn);
    value >>= 8n;
  }
  return bytes;
}

/** Checks the blake2b checksum at the end of a Nano address */
export function isValidNanoAddress(address: string): boolean {
  const match = /^(?:nano|xrb)_([13][13-9a-km-uw-z]{51})([13-9a-km-uw-z]{8})$/.exec(address);
  if (!match) return false;
  const publicKey = decodeBase32(match[1], 256);
  const checksum = decodeBase32(match[2], 40);
  const expected = blake2b(publicKey, { dkLen: 5 }).reverse();
  return expected.every((byte, i) => byte === checksum[i]);
}

export function nanoAddresses(): Transformer<Root> {
  return (tree) => {
    findAndReplace(tree, [
      [
        NANO_ADDRESS,
        (match: string) =>
          isValidNanoAddress(match)
            ? {
                type: "nano",
                address: match,
                value: match,
              }
            : false,
      ],
    ]);
  };
}
