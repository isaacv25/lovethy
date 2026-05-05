import type { ReactionType } from "./constants";
import {
  reactionReceivedTransaction,
  reactionRemovedTransaction,
  type BlessingPointTransaction,
} from "./bp";

export type ReactionToggleInput = {
  postOwnerId: string;
  actorId: string;
  reactionType: ReactionType;
  existingReactionTypes: ReactionType[];
};

export type ReactionToggleResult = {
  allowed: boolean;
  action: "added" | "removed" | "blocked";
  nextReactionTypes: ReactionType[];
  transaction: BlessingPointTransaction | null;
};

export function toggleReaction(input: ReactionToggleInput): ReactionToggleResult {
  if (input.postOwnerId === input.actorId) {
    return {
      allowed: false,
      action: "blocked",
      nextReactionTypes: input.existingReactionTypes,
      transaction: null,
    };
  }

  const exists = input.existingReactionTypes.includes(input.reactionType);

  if (exists) {
    return {
      allowed: true,
      action: "removed",
      nextReactionTypes: input.existingReactionTypes.filter(
        (reaction) => reaction !== input.reactionType,
      ),
      transaction: reactionRemovedTransaction(input.postOwnerId, input.actorId),
    };
  }

  return {
    allowed: true,
    action: "added",
    nextReactionTypes: [...input.existingReactionTypes, input.reactionType],
    transaction: reactionReceivedTransaction(input.postOwnerId, input.actorId),
  };
}
