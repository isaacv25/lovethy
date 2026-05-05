import { Gift } from "lucide-react";
import { redeemRewardAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { REWARD_CATALOG } from "@/lib/constants";
import { getViewer } from "@/lib/data";

export default async function RewardsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const params = await searchParams;
  const viewer = await getViewer();

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-black text-navy">Mock Rewards</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            MVP gift cards are placeholders only. No real fulfillment happens yet.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-white p-4">
          <div className="text-xs font-bold uppercase tracking-normal text-muted">Your balance</div>
          <div className="font-mono text-3xl font-black text-navy">{viewer?.totalBp ?? 0} BP</div>
        </div>
      </div>

      {params.success && (
        <p className="mt-5 rounded-md bg-green/15 p-3 text-sm font-bold text-navy">
          Mock redemption recorded in the BP ledger.
        </p>
      )}
      {params.error && (
        <p className="mt-5 rounded-md bg-rose/10 p-3 text-sm font-bold text-navy">
          Not enough Blessing Points for that reward yet.
        </p>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {REWARD_CATALOG.map((reward) => (
          <Card key={reward.id} className="p-5">
            <div className={`mb-5 grid size-12 place-items-center rounded-md ${reward.accent}`}>
              <Gift className="size-6" />
            </div>
            <h2 className="text-lg font-black text-navy">{reward.name}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Costs {reward.bpCost} BP. This creates a negative ledger transaction in the MVP.
            </p>
            <form action={redeemRewardAction} className="mt-5">
              <input type="hidden" name="rewardId" value={reward.id} />
              <Button type="submit" variant="gold" className="w-full">
                Mock Redeem
              </Button>
            </form>
          </Card>
        ))}
      </div>
    </div>
  );
}
