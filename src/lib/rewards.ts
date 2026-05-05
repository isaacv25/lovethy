import { rewardRedeemedTransaction, type BlessingPointTransaction } from "./bp";

export type RewardRedemptionResult =
  | {
      ok: true;
      nextTotal: number;
      transaction: BlessingPointTransaction;
      message: string;
    }
  | {
      ok: false;
      nextTotal: number;
      transaction: null;
      message: string;
    };

export function redeemMockReward(
  userId: string,
  currentBp: number,
  bpCost: number,
): RewardRedemptionResult {
  if (currentBp < bpCost) {
    return {
      ok: false,
      nextTotal: currentBp,
      transaction: null,
      message: "Not enough Blessing Points yet.",
    };
  }

  const transaction = rewardRedeemedTransaction(userId, bpCost);

  return {
    ok: true,
    nextTotal: currentBp + transaction.points,
    transaction,
    message: "Mock reward redeemed.",
  };
}
