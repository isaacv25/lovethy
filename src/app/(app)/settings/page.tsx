import { logoutAction, updateProfileAction } from "@/app/actions";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getViewer } from "@/lib/data";

export default async function SettingsPage() {
  const viewer = await getViewer();

  if (!viewer) return null;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-black text-navy">Edit profile</h1>
      <p className="mt-2 text-sm text-muted">Keep your public profile warm, accurate, and email-free.</p>

      <Card className="mt-6 p-5">
        <div className="mb-6 flex items-center gap-4">
          <Avatar name={viewer.displayName} src={viewer.avatarUrl} size="lg" />
          <div>
            <p className="font-bold text-navy">{viewer.displayName}</p>
            <p className="text-sm text-muted">@{viewer.username}</p>
          </div>
        </div>
        <form action={updateProfileAction} className="space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-navy">Display name</span>
            <input
              name="displayName"
              required
              defaultValue={viewer.displayName}
              className="h-11 w-full rounded-md border border-border bg-white px-3 text-sm"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-navy">Username</span>
            <input
              name="username"
              required
              defaultValue={viewer.username}
              className="h-11 w-full rounded-md border border-border bg-white px-3 text-sm"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-navy">Bio</span>
            <textarea
              name="bio"
              rows={4}
              maxLength={180}
              defaultValue={viewer.bio ?? ""}
              className="w-full resize-none rounded-md border border-border bg-white p-3 text-sm leading-6"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-navy">Avatar</span>
            <input
              name="avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="w-full rounded-md border border-border bg-white p-3 text-sm"
            />
          </label>
          <Button type="submit">Save profile</Button>
        </form>
      </Card>

      <form action={logoutAction} className="mt-5">
        <Button variant="secondary" type="submit">
          Log out
        </Button>
      </form>
    </div>
  );
}
