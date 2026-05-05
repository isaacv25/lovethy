import { describe, expect, it } from "vitest";
import {
  calculateTotalBp,
  postCreatedTransaction,
  reactionReceivedTransaction,
  reactionRemovedTransaction,
  rewardRedeemedTransaction,
} from "./bp";

describe("Blessing Point ledger calculations", () => {
  it("adds base BP for a new post and reaction BP from other users", () => {
    const transactions = [
      postCreatedTransaction("owner"),
      reactionReceivedTransaction("owner", "viewer-a")!,
      reactionReceivedTransaction("owner", "viewer-b")!,
    ];

    expect(calculateTotalBp(transactions)).toBe(60);
  });

  it("subtracts BP when a reaction is removed", () => {
    const transactions = [
      postCreatedTransaction("owner"),
      reactionReceivedTransaction("owner", "viewer")!,
      reactionRemovedTransaction("owner", "viewer")!,
    ];

    expect(calculateTotalBp(transactions)).toBe(50);
  });

  it("does not create reaction BP transactions for self-reactions", () => {
    expect(reactionReceivedTransaction("owner", "owner")).toBeNull();
    expect(reactionRemovedTransaction("owner", "owner")).toBeNull();
  });

  it("records mock reward redemption as a negative ledger entry", () => {
    const transaction = rewardRedeemedTransaction("owner", 500);

    expect(transaction.points).toBe(-500);
    expect(transaction.reason).toBe("REWARD_REDEEMED_MOCK");
  });
});
