import { describe, expect, it } from "vitest";
import { toggleReaction } from "./reactions";

describe("reaction toggling", () => {
  it("adds a reaction and creates a received BP transaction", () => {
    const result = toggleReaction({
      postOwnerId: "owner",
      actorId: "viewer",
      reactionType: "LOVE",
      existingReactionTypes: [],
    });

    expect(result.action).toBe("added");
    expect(result.nextReactionTypes).toEqual(["LOVE"]);
    expect(result.transaction?.points).toBe(5);
  });

  it("removes an existing reaction and subtracts the previous BP", () => {
    const result = toggleReaction({
      postOwnerId: "owner",
      actorId: "viewer",
      reactionType: "BLESSED",
      existingReactionTypes: ["LOVE", "BLESSED"],
    });

    expect(result.action).toBe("removed");
    expect(result.nextReactionTypes).toEqual(["LOVE"]);
    expect(result.transaction?.points).toBe(-5);
  });

  it("blocks self-reactions to prevent BP farming", () => {
    const result = toggleReaction({
      postOwnerId: "owner",
      actorId: "owner",
      reactionType: "INSPIRED",
      existingReactionTypes: [],
    });

    expect(result.allowed).toBe(false);
    expect(result.action).toBe("blocked");
    expect(result.transaction).toBeNull();
  });
});
