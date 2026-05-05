import { ButtonLink } from "@/components/ui/button";
import { PostCard } from "@/components/post-card";
import { getFeed } from "@/lib/data";

export default async function FeedPage() {
  const posts = await getFeed();

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section>
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-navy">Kindness Feed</h1>
            <p className="mt-1 text-sm text-muted">Newest acts of giving and service first.</p>
          </div>
          <ButtonLink href="/create" variant="gold">
            Create
          </ButtonLink>
        </div>
        <div className="mx-auto grid max-w-xl gap-5">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </section>
      <aside className="hidden lg:block">
        <div className="sticky top-24 rounded-lg border border-border bg-white p-5">
          <h2 className="font-black text-navy">Positive-only by design</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Love Thy has reactions, Blessing Points, mock rewards, and reports. It intentionally
            excludes comments, DMs, follows, and public email display for the MVP.
          </p>
        </div>
      </aside>
    </div>
  );
}
