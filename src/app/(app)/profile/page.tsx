import { notFound } from "next/navigation";
import { ProfileHeader } from "@/components/profile-header";
import { PostCard } from "@/components/post-card";
import { getPostsByUsername, getViewer } from "@/lib/data";

export default async function MyProfilePage() {
  const viewer = await getViewer();
  if (!viewer) notFound();
  const posts = await getPostsByUsername(viewer.username);

  return (
    <div className="mx-auto max-w-3xl">
      <ProfileHeader profile={viewer} isOwnProfile />
      <div className="mt-6 grid gap-5">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
