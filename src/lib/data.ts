import { subDays, subMonths, subYears } from "@/lib/date";
import { demoPosts, demoProfiles, getDemoLeaderboard, getDemoProfile } from "@/lib/demo-data";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  KindnessPost,
  LeaderboardEntry,
  LeaderboardPeriod,
  Profile,
  ReactionSummary,
} from "@/lib/types";
import { POST_CATEGORIES, REACTIONS, type ReactionType } from "@/lib/constants";

type RawProfile = {
  id: string;
  display_name: string | null;
  username: string;
  bio: string | null;
  avatar_url: string | null;
};

type RawReaction = {
  type: ReactionType;
  user_id: string;
};

type RawPost = {
  id: string;
  caption: string;
  media_url: string;
  media_type: "image" | "video";
  category: string;
  created_at: string;
  user_id: string;
  profiles: RawProfile | RawProfile[] | null;
  reactions: RawReaction[] | null;
};

export async function getViewer() {
  if (!hasSupabaseEnv()) {
    return demoProfiles[0];
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  return getProfileById(user.id);
}

export async function getFeed(): Promise<KindnessPost[]> {
  if (!hasSupabaseEnv()) {
    return demoPosts;
  }

  const viewer = await getViewer();
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("posts")
    .select(
      "id, caption, media_url, media_type, category, created_at, user_id, profiles(id, display_name, username, bio, avatar_url), reactions(type, user_id)",
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !data) {
    return [];
  }

  return Promise.all(
    (data as RawPost[]).map(async (post) => mapPost(post, viewer?.id ?? null)),
  );
}

export async function getProfileById(id: string): Promise<Profile | null> {
  if (!hasSupabaseEnv()) {
    return demoProfiles.find((profile) => profile.id === id) ?? null;
  }

  const supabase = await createServerSupabaseClient();
  const [{ data: profile }, { data: transactions }, { count }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", id).single(),
    supabase.from("blessing_point_transactions").select("points").eq("user_id", id),
    supabase.from("posts").select("id", { count: "exact", head: true }).eq("user_id", id),
  ]);

  if (!profile) {
    return null;
  }

  return mapProfile(profile as RawProfile, transactions, count ?? 0);
}

export async function getProfileByUsername(username: string): Promise<Profile | null> {
  if (!hasSupabaseEnv()) {
    return getDemoProfile(username);
  }

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from("profiles").select("id").eq("username", username).single();

  if (!data?.id) {
    return null;
  }

  return getProfileById(data.id);
}

export async function getPostsByUsername(username: string): Promise<KindnessPost[]> {
  if (!hasSupabaseEnv()) {
    return demoPosts.filter((post) => post.user.username === username);
  }

  const profile = await getProfileByUsername(username);
  if (!profile) {
    return [];
  }

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("posts")
    .select(
      "id, caption, media_url, media_type, category, created_at, user_id, profiles(id, display_name, username, bio, avatar_url), reactions(type, user_id)",
    )
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false });

  return Promise.all(((data as RawPost[] | null) ?? []).map((post) => mapPost(post, null)));
}

export async function getLeaderboard(period: LeaderboardPeriod): Promise<LeaderboardEntry[]> {
  if (!hasSupabaseEnv()) {
    return getDemoLeaderboard();
  }

  const supabase = await createServerSupabaseClient();
  let fromDate: string | null = null;

  if (period === "week") fromDate = subDays(new Date(), 7).toISOString();
  if (period === "month") fromDate = subMonths(new Date(), 1).toISOString();
  if (period === "year") fromDate = subYears(new Date(), 1).toISOString();

  let query = supabase
    .from("blessing_point_transactions")
    .select("user_id, points, created_at, profiles(id, display_name, username, bio, avatar_url)");

  if (fromDate) {
    query = query.gte("created_at", fromDate);
  }

  const { data } = await query;
  const totals = new Map<string, { points: number; profile: RawProfile }>();

  for (const transaction of (data ?? []) as Array<{
    user_id: string;
    points: number;
    profiles: RawProfile | RawProfile[] | null;
  }>) {
    const profile = Array.isArray(transaction.profiles)
      ? transaction.profiles[0]
      : transaction.profiles;

    if (!profile) continue;

    const current = totals.get(transaction.user_id) ?? { points: 0, profile };
    current.points += transaction.points;
    totals.set(transaction.user_id, current);
  }

  return [...totals.values()]
    .sort((a, b) => b.points - a.points)
    .slice(0, 25)
    .map((entry, index) => ({
      rank: index + 1,
      profile: {
        id: entry.profile.id,
        displayName: entry.profile.display_name ?? entry.profile.username,
        username: entry.profile.username,
        bio: entry.profile.bio,
        avatarUrl: entry.profile.avatar_url,
        totalBp: entry.points,
        postsCount: 0,
      },
      bp: entry.points,
    }));
}

function mapReactionSummary(reactions: RawReaction[] | null, viewerId: string | null) {
  return REACTIONS.map<ReactionSummary>((reaction) => ({
    type: reaction.type,
    count: reactions?.filter((item) => item.type === reaction.type).length ?? 0,
    reactedByViewer: Boolean(
      viewerId && reactions?.some((item) => item.type === reaction.type && item.user_id === viewerId),
    ),
  }));
}

async function mapPost(post: RawPost, viewerId: string | null): Promise<KindnessPost> {
  const rawProfile = Array.isArray(post.profiles) ? post.profiles[0] : post.profiles;
  const fallbackProfile: Profile = {
    id: post.user_id,
    displayName: "Kind Neighbor",
    username: "kindneighbor",
    bio: null,
    avatarUrl: null,
    totalBp: 0,
    postsCount: 0,
  };
  const profile = rawProfile
    ? ((await getProfileById(rawProfile.id)) ?? fallbackProfile)
    : fallbackProfile;

  const reactionPoints = (post.reactions ?? []).filter(
    (reaction) => reaction.user_id !== post.user_id,
  ).length;

  return {
    id: post.id,
    user: profile,
    mediaUrl: post.media_url,
    mediaType: post.media_type,
    caption: post.caption,
    category: POST_CATEGORIES.includes(post.category as never)
      ? (post.category as KindnessPost["category"])
      : "Other",
    createdAt: post.created_at,
    bpEarned: 50 + reactionPoints * 5,
    reactions: mapReactionSummary(post.reactions, viewerId),
  };
}

function mapProfile(
  profile: RawProfile,
  transactions: { points: number }[] | null,
  postsCount: number,
): Profile {
  return {
    id: profile.id,
    displayName: profile.display_name ?? profile.username,
    username: profile.username,
    bio: profile.bio,
    avatarUrl: profile.avatar_url,
    totalBp: (transactions ?? []).reduce((total, transaction) => total + transaction.points, 0),
    postsCount,
  };
}
