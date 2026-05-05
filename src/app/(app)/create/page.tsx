import { createPostAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { POST_CATEGORIES } from "@/lib/constants";

export default async function CreatePostPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-black text-navy">Create a good-deed post</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        Upload one photo or video, add a kind caption, and earn 50 BP when it posts.
      </p>

      <Card className="mt-6 p-5">
        {params.error && (
          <p className="mb-4 rounded-md bg-rose/10 p-3 text-sm font-semibold text-navy">
            {params.error}
          </p>
        )}
        <form action={createPostAction} className="space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-navy">Photo or video</span>
            <input
              name="media"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
              required
              className="w-full rounded-md border border-border bg-white p-3 text-sm"
            />
            <span className="mt-2 block text-xs text-muted">JPG, PNG, WEBP, GIF, MP4, WEBM. Max 25 MB.</span>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-navy">Caption</span>
            <textarea
              name="caption"
              required
              rows={5}
              maxLength={500}
              placeholder="Tell the story of the kindness shown."
              className="w-full resize-none rounded-md border border-border bg-white p-3 text-sm leading-6"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-navy">Category</span>
            <select
              name="category"
              className="h-11 w-full rounded-md border border-border bg-white px-3 text-sm"
            >
              {POST_CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>

          <Button type="submit" variant="primary">
            Publish good deed
          </Button>
        </form>
      </Card>
    </div>
  );
}
