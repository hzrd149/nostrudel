import { SocialGraph } from "nostr-social-graph";
import { describe, expect, it } from "vitest";

import { rankProfileResults } from "./profile-search";

const key = (n: number) => n.toString(16).padStart(64, "0");
const profile = (n: number) => ({ pubkey: key(n), query: "alex" });

describe("profile search ranking", () => {
  it("prefers nearby matches, then more shared follows, without changing provider ties or the cache", () => {
    const graph = new SocialGraph(key(1));
    graph.addFollower(key(1), key(2));
    graph.addFollower(key(1), key(3));
    graph.addFollower(key(2), key(4));
    graph.addFollower(key(3), key(4));
    graph.addFollower(key(2), key(5));
    const results = [8, 5, 4, 7, 3, 2].map(profile);
    const ranked = rankProfileResults(results, graph, key(1));
    expect(ranked).toEqual([3, 2, 4, 5, 8, 7].map(profile));
    expect(results).toEqual([8, 5, 4, 7, 3, 2].map(profile));
    expect(graph.getInternalData().ids.has(key(8))).toBe(false);
  });

  it("ignores the fallback graph and a previous account's graph", () => {
    const graph = new SocialGraph(key(1));
    graph.addFollower(key(1), key(2));
    const results = [7, 2].map(profile);
    expect(rankProfileResults(results, graph, undefined)).toEqual(results);
    expect(rankProfileResults(results, graph, key(3))).toEqual(results);
  });
});
