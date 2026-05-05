import { notFound } from "next/navigation";
import { ProfileHeader } from "@/components/profile-header";
import { PostCard } from "@/components/post-card";
import { getPostsByUsername, getProfileByUsername } from "@/lib/data";

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getProfileByUsername(username);
  if (!profile) notFound();
  const posts = await getPostsByUsername(profile.username);

  return (
    <div className="mx-auto max-w-3xl">
      <ProfileHeader profile={profile} />
      <div className="mt-6 grid gap-5">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
