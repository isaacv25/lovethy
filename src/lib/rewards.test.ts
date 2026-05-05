import { describe, expect, it } from "vitest";
import { redeemMockReward } from "./rewards";

describe("mock reward redemption", () => {
  it("redeems when the user has enough Blessing Points", () => {
    const result = redeemMockReward("user", 750, 500);

    expect(result.ok).toBe(true);
    expect(result.nextTotal).toBe(250);
    expect(result.transaction?.reason).toBe("REWARD_REDEEMED_MOCK");
  });

  it("refuses redemption when the balance is too low", () => {
    const result = redeemMockReward("user", 300, 500);

    expect(result.ok).toBe(false);
    expect(result.nextTotal).toBe(300);
    expect(result.transaction).toBeNull();
  });
});
