import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { Card } from "@/components/ui/card";
import { getLeaderboard } from "@/lib/data";
import type { LeaderboardPeriod } from "@/lib/types";

const periods: Array<{ value: LeaderboardPeriod; label: string }> = [
  { value: "all", label: "All-time" },
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
  { value: "year", label: "Yearly" },
];

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: LeaderboardPeriod }>;
}) {
  const params = await searchParams;
  const period = periods.some((item) => item.value === params.period) ? params.period! : "all";
  const entries = await getLeaderboard(period);

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-black text-navy">Leaderboard</h1>
          <p className="mt-2 text-sm text-muted">Ranked by Blessing Points earned in the selected period.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {periods.map((item) => (
            <Link
              key={item.value}
              href={`/leaderboard?period=${item.value}`}
              className={`rounded-md px-3 py-2 text-sm font-bold ${
                period === item.value ? "bg-navy text-white" : "bg-white text-navy ring-1 ring-border"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      <Card className="mt-6 overflow-hidden">
        <div className="grid grid-cols-[64px_1fr_100px] border-b border-border bg-navy px-4 py-3 text-xs font-bold uppercase tracking-normal text-white">
          <span>Rank</span>
          <span>Member</span>
          <span className="text-right">BP</span>
        </div>
        {entries.map((entry) => (
          <Link
            key={entry.profile.id}
            href={`/users/${entry.profile.username}`}
            className="grid grid-cols-[64px_1fr_100px] items-center border-b border-border px-4 py-4 last:border-0 hover:bg-sky/10"
          >
            <span className="font-mono text-xl font-black text-gold">#{entry.rank}</span>
            <span className="flex min-w-0 items-center gap-3">
              <Avatar name={entry.profile.displayName} src={entry.profile.avatarUrl} size="sm" />
              <span className="min-w-0">
                <span className="block truncate font-bold text-navy">{entry.profile.displayName}</span>
                <span className="block truncate text-sm text-muted">@{entry.profile.username}</span>
              </span>
            </span>
            <span className="text-right font-mono font-black text-navy">{entry.bp}</span>
          </Link>
        ))}
      </Card>
    </div>
  );
}
