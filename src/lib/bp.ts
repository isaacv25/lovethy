import { BASE_POST_BP, REACTION_BP } from "./constants";

export type TransactionReason =
  | "POST_CREATED"
  | "REACTION_RECEIVED"
  | "REACTION_REMOVED"
  | "REWARD_REDEEMED_MOCK";

export type BlessingPointTransaction = {
  userId: string;
  points: number;
  reason: TransactionReason;
  createdAt?: string;
};

export function calculateTotalBp(transactions: BlessingPointTransaction[]) {
  return transactions.reduce((total, transaction) => total + transaction.points, 0);
}

export function postCreatedTransaction(userId: string): BlessingPointTransaction {
  return {
    userId,
    points: BASE_POST_BP,
    reason: "POST_CREATED",
  };
}

export function reactionReceivedTransaction(
  ownerId: string,
  actorId: string,
): BlessingPointTransaction | null {
  if (ownerId === actorId) {
    return null;
  }

  return {
    userId: ownerId,
    points: REACTION_BP,
    reason: "REACTION_RECEIVED",
  };
}

export function reactionRemovedTransaction(
  ownerId: string,
  actorId: string,
): BlessingPointTransaction | null {
  if (ownerId === actorId) {
    return null;
  }

  return {
    userId: ownerId,
    points: -REACTION_BP,
    reason: "REACTION_REMOVED",
  };
}

export function rewardRedeemedTransaction(
  userId: string,
  bpCost: number,
): BlessingPointTransaction {
  return {
    userId,
    points: -Math.abs(bpCost),
    reason: "REWARD_REDEEMED_MOCK",
  };
}
