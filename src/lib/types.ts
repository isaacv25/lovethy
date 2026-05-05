import type { PostCategory, ReactionType } from "@/lib/constants";

export type Profile = {
  id: string;
  displayName: string;
  username: string;
  bio: string | null;
  avatarUrl: string | null;
  totalBp: number;
  postsCount: number;
};

export type ReactionSummary = {
  type: ReactionType;
  count: number;
  reactedByViewer: boolean;
};

export type KindnessPost = {
  id: string;
  user: Profile;
  mediaUrl: string;
  mediaType: "image" | "video";
  caption: string;
  category: PostCategory;
  createdAt: string;
  bpEarned: number;
  reactions: ReactionSummary[];
};

export type LeaderboardEntry = {
  rank: number;
  profile: Profile;
  bp: number;
};

export type LeaderboardPeriod = "all" | "week" | "month" | "year";
