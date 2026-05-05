import { Flag } from "lucide-react";
import Link from "next/link";
import { reportPostAction, toggleReactionAction } from "@/app/actions";
import { Avatar } from "@/components/avatar";
import { Card } from "@/components/ui/card";
import { REACTIONS } from "@/lib/constants";
import type { KindnessPost } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function PostCard({ post }: { post: KindnessPost }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 p-4">
        <Link href={`/users/${post.user.username}`} className="flex min-w-0 items-center gap-3">
          <Avatar name={post.user.displayName} src={post.user.avatarUrl} size="sm" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-navy">{post.user.displayName}</span>
            <span className="block truncate text-xs text-muted">@{post.user.username}</span>
          </span>
        </Link>
        <span className="rounded-md bg-gold/20 px-2.5 py-1 text-xs font-bold text-navy">
          +{post.bpEarned} BP
        </span>
      </div>

      <div className="bg-navy/5">
        {post.mediaType === "video" ? (
          <video src={post.mediaUrl} controls className="aspect-square w-full object-cover" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.mediaUrl} alt="" className="aspect-square w-full object-cover" />
        )}
      </div>

      <div className="space-y-4 p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-md bg-sky/15 px-2.5 py-1 text-navy">{post.category}</span>
          <span className="text-muted">{formatDate(post.createdAt)}</span>
        </div>

        <p className="text-sm leading-6 text-navy">{post.caption}</p>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {REACTIONS.map((reaction) => {
            const summary = post.reactions.find((item) => item.type === reaction.type);
            return (
              <form key={reaction.type} action={toggleReactionAction}>
                <input type="hidden" name="postId" value={post.id} />
                <input type="hidden" name="type" value={reaction.type} />
                <button
                  className={`flex h-10 w-full items-center justify-center gap-2 rounded-md border px-2 text-sm font-semibold transition ${
                    summary?.reactedByViewer
                      ? "border-gold bg-gold/20 text-navy"
                      : "border-border bg-white text-navy hover:bg-sky/10"
                  }`}
                  type="submit"
                  aria-label={`${reaction.label} reaction`}
                >
                  <span>{reaction.emoji}</span>
                  <span className="truncate">{summary?.count ?? 0}</span>
                </button>
              </form>
            );
          })}
        </div>

        <form action={reportPostAction} className="flex justify-end">
          <input type="hidden" name="postId" value={post.id} />
          <button
            type="submit"
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-navy"
          >
            <Flag className="size-3.5" />
            Report
          </button>
        </form>
      </div>
    </Card>
  );
}
