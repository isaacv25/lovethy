"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { POST_CATEGORIES, REACTIONS, REWARD_CATALOG } from "@/lib/constants";
import { validateMediaFile } from "@/lib/media";
import { validateCaption } from "@/lib/moderation";
import { getProfileByUsername } from "@/lib/data";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const usernameSchema = z
  .string()
  .trim()
  .min(3)
  .max(24)
  .regex(/^[a-z0-9_]+$/i);

async function requireSupabaseUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user };
}

export async function signUpAction(formData: FormData) {
  if (!hasSupabaseEnv()) {
    redirect("/feed");
  }

  const supabase = await createServerSupabaseClient();
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("displayName") ?? "");
  const username = usernameSchema.parse(String(formData.get("username") ?? "").toLowerCase());

  const existing = await getProfileByUsername(username);
  if (existing) {
    redirect("/signup?error=username");
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: displayName,
        username,
      },
    },
  });

  if (error) {
    redirect("/signup?error=auth");
  }

  redirect("/feed");
}

export async function loginAction(formData: FormData) {
  if (!hasSupabaseEnv()) {
    redirect("/feed");
  }

  const supabase = await createServerSupabaseClient();
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect("/login?error=auth");
  }

  redirect("/feed");
}

export async function logoutAction() {
  if (hasSupabaseEnv()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }

  redirect("/");
}

export async function createPostAction(formData: FormData) {
  if (!hasSupabaseEnv()) {
    redirect("/feed?demo=1");
  }

  const { supabase, user } = await requireSupabaseUser();
  const caption = String(formData.get("caption") ?? "");
  const category = String(formData.get("category") ?? "Other");
  const file = formData.get("media");

  const captionError = validateCaption(caption);
  if (captionError) redirect(`/create?error=${encodeURIComponent(captionError)}`);

  if (!POST_CATEGORIES.includes(category as never)) {
    redirect("/create?error=Invalid%20category");
  }

  const mediaError = validateMediaFile(file instanceof File ? file : null);
  if (mediaError || !(file instanceof File)) {
    redirect(`/create?error=${encodeURIComponent(mediaError ?? "Upload media")}`);
  }

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "media";
  const safeName = `${crypto.randomUUID()}.${extension}`;
  const path = `${user.id}/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from("kindness-media")
    .upload(path, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    redirect("/create?error=Upload%20failed");
  }

  const { data } = supabase.storage.from("kindness-media").getPublicUrl(path);
  const mediaType = file.type.startsWith("video/") ? "video" : "image";

  const { error } = await supabase.rpc("create_post_with_bp", {
    p_caption: caption.trim(),
    p_category: category,
    p_media_type: mediaType,
    p_media_url: data.publicUrl,
  });

  if (error) {
    redirect("/create?error=Post%20could%20not%20be%20saved");
  }

  revalidatePath("/feed");
  redirect("/feed");
}

export async function toggleReactionAction(formData: FormData) {
  if (!hasSupabaseEnv()) {
    revalidatePath("/feed");
    return;
  }

  const { supabase } = await requireSupabaseUser();
  const postId = String(formData.get("postId") ?? "");
  const type = String(formData.get("type") ?? "");

  if (!REACTIONS.some((reaction) => reaction.type === type)) {
    return;
  }

  await supabase.rpc("toggle_reaction", {
    p_post_id: postId,
    p_type: type,
  });

  revalidatePath("/feed");
  revalidatePath("/leaderboard");
}

export async function redeemRewardAction(formData: FormData) {
  const rewardId = String(formData.get("rewardId") ?? "");

  if (!REWARD_CATALOG.some((reward) => reward.id === rewardId)) {
    return;
  }

  if (!hasSupabaseEnv()) {
    redirect("/rewards?success=demo");
  }

  const { supabase } = await requireSupabaseUser();
  const { error } = await supabase.rpc("mock_redeem_reward", {
    p_reward_id: rewardId,
  });

  if (error) {
    redirect("/rewards?error=points");
  }

  revalidatePath("/rewards");
  revalidatePath("/leaderboard");
  redirect("/rewards?success=1");
}

export async function updateProfileAction(formData: FormData) {
  if (!hasSupabaseEnv()) {
    redirect("/profile");
  }

  const { supabase, user } = await requireSupabaseUser();
  const displayName = String(formData.get("displayName") ?? "").trim();
  const username = usernameSchema.parse(String(formData.get("username") ?? "").toLowerCase());
  const bio = String(formData.get("bio") ?? "").trim().slice(0, 180);
  const avatar = formData.get("avatar");
  let avatarUrl: string | null = null;

  if (avatar instanceof File && avatar.size > 0) {
    const extension = avatar.name.split(".").pop()?.toLowerCase() ?? "png";
    const path = `${user.id}/avatar.${extension}`;
    const { error } = await supabase.storage
      .from("avatars")
      .upload(path, avatar, { contentType: avatar.type, upsert: true });

    if (!error) {
      avatarUrl = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
    }
  }

  const updates: Record<string, string | null> = {
    display_name: displayName,
    username,
    bio,
  };

  if (avatarUrl) updates.avatar_url = avatarUrl;

  await supabase.from("profiles").update(updates).eq("id", user.id);

  revalidatePath("/profile");
  revalidatePath("/settings");
  redirect("/profile");
}

export async function reportPostAction(formData: FormData) {
  if (!hasSupabaseEnv()) {
    return;
  }

  const { supabase, user } = await requireSupabaseUser();
  const postId = String(formData.get("postId") ?? "");

  if (!postId) return;

  await supabase.from("reports").insert({
    post_id: postId,
    reporter_id: user.id,
    reason: "MVP placeholder report",
  });
}
