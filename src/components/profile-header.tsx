import { Pencil } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { Metric } from "@/components/metric";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Profile } from "@/lib/types";

export function ProfileHeader({
  profile,
  isOwnProfile = false,
}: {
  profile: Profile;
  isOwnProfile?: boolean;
}) {
  return (
    <Card className="p-5">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={profile.displayName} src={profile.avatarUrl} size="lg" />
          <div>
            <h1 className="text-2xl font-black text-navy">{profile.displayName}</h1>
            <p className="font-semibold text-muted">@{profile.username}</p>
            {profile.bio && <p className="mt-2 max-w-xl text-sm leading-6 text-navy">{profile.bio}</p>}
          </div>
        </div>
        {isOwnProfile && (
          <ButtonLink href="/settings" variant="secondary">
            <Pencil className="size-4" />
            Edit
          </ButtonLink>
        )}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-5">
        <Metric label="Blessing Points" value={profile.totalBp} />
        <Metric label="Posts" value={profile.postsCount} />
      </div>
    </Card>
  );
}
