import type { SocialGraph } from "nostr-social-graph";

/** Rank a small provider result set without changing its cached order or adding unknown keys to the graph. */
export function rankProfileResults<T extends { pubkey: string }>(
  results: T[],
  graph: SocialGraph,
  viewer: string | undefined,
): T[] {
  if (!viewer || graph.getRoot() !== viewer) return results;

  const { ids } = graph.getInternalData();
  return results
    .map((profile) => {
      const known = ids.has(profile.pubkey);
      return {
        profile,
        distance: known ? graph.getFollowDistance(profile.pubkey) : Infinity,
        friends: known ? graph.followedByFriendsCount(profile.pubkey) : 0,
      };
    })
    .sort((a, b) => a.distance - b.distance || b.friends - a.friends)
    .map(({ profile }) => profile);
}
