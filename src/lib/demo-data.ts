import { REACTIONS, type PostCategory } from "@/lib/constants";
import type { KindnessPost, LeaderboardEntry, Profile, ReactionSummary } from "@/lib/types";

const now = new Date();

export const demoProfiles: Profile[] = [
  {
    id: "demo-ava",
    displayName: "Ava Thompson",
    username: "avahelps",
    bio: "Turning spare Saturdays into food pantry runs.",
    avatarUrl: null,
    totalBp: 1275,
    postsCount: 12,
  },
  {
    id: "demo-malik",
    displayName: "Malik Johnson",
    username: "malikserves",
    bio: "Community cleanups, coat drives, and neighborly things.",
    avatarUrl: null,
    totalBp: 1040,
    postsCount: 9,
  },
  {
    id: "demo-sofia",
    displayName: "Sofia Rivera",
    username: "sofiagives",
    bio: "Volunteer tutor and donation drive organizer.",
    avatarUrl: null,
    totalBp: 875,
    postsCount: 7,
  },
];

function reactions(counts: Partial<Record<(typeof REACTIONS)[number]["type"], number>>) {
  return REACTIONS.map<ReactionSummary>((reaction) => ({
    type: reaction.type,
    count: counts[reaction.type] ?? 0,
    reactedByViewer: reaction.type === "LOVE",
  }));
}

function daysAgo(days: number) {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

export const demoPosts: KindnessPost[] = [
  {
    id: "post-1",
    user: demoProfiles[0],
    mediaUrl:
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?q=80&w=1200&auto=format&fit=crop",
    mediaType: "image",
    caption:
      "Packed weekend grocery kits with the church pantry team for families who needed a softer week.",
    category: "Food" satisfies PostCategory,
    createdAt: daysAgo(1),
    bpEarned: 170,
    reactions: reactions({ LOVE: 12, BLESSED: 8, RESPECT: 5, INSPIRED: 3 }),
  },
  {
    id: "post-2",
    user: demoProfiles[1],
    mediaUrl:
      "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=1200&auto=format&fit=crop",
    mediaType: "image",
    caption: "Collected warm coats and sorted sizes before dropping them at the shelter downtown.",
    category: "Clothing",
    createdAt: daysAgo(3),
    bpEarned: 135,
    reactions: reactions({ LOVE: 9, BLESSED: 4, RESPECT: 5, INSPIRED: 1 }),
  },
  {
    id: "post-3",
    user: demoProfiles[2],
    mediaUrl:
      "https://images.unsplash.com/photo-1559027615-cd4628902d4a?q=80&w=1200&auto=format&fit=crop",
    mediaType: "image",
    caption: "Tutoring circle after school. Three students finished their reading goals today.",
    category: "Volunteering",
    createdAt: daysAgo(5),
    bpEarned: 110,
    reactions: reactions({ LOVE: 6, BLESSED: 3, RESPECT: 4, INSPIRED: 4 }),
  },
];

export function getDemoProfile(username = "avahelps") {
  return demoProfiles.find((profile) => profile.username === username) ?? demoProfiles[0];
}

export function getDemoLeaderboard(): LeaderboardEntry[] {
  return [...demoProfiles]
    .sort((a, b) => b.totalBp - a.totalBp)
    .map((profile, index) => ({
      rank: index + 1,
      profile,
      bp: profile.totalBp,
    }));
}
