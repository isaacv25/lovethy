import { Gift, HeartHandshake, Medal, ShieldCheck, Sparkles, UploadCloud } from "lucide-react";
import { Logo } from "@/components/logo";
import { ButtonLink } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <header className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4">
        <Logo />
        <div className="flex items-center gap-2">
          <ButtonLink href="/login" variant="ghost">
            Log in
          </ButtonLink>
          <ButtonLink href="/signup" variant="gold">
            Sign up
          </ButtonLink>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-6 md:grid-cols-[1.05fr_0.95fr] md:items-center md:pt-14">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-border bg-white px-3 py-2 text-sm font-bold text-navy">
            <Sparkles className="size-4 text-gold" />
            Share good deeds. Earn Blessing Points.
          </div>
          <h1 className="max-w-3xl text-5xl font-black leading-tight tracking-normal text-navy md:text-7xl">
            Love Thy
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
            A premium, positive-only social good platform where people post real acts of kindness,
            react with encouragement, and turn impact into mock rewards.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/signup" variant="primary" className="h-12">
              Start giving
            </ButtonLink>
            <ButtonLink href="/feed" variant="secondary" className="h-12">
              View demo feed
            </ButtonLink>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-white p-4 shadow-sm">
          <div className="overflow-hidden rounded-md bg-navy">
            <div className="grid aspect-[4/3] place-items-center bg-[radial-gradient(circle_at_top_left,#67b7dc66,transparent_35%),linear-gradient(135deg,#12213f,#24466d)] p-8 text-white">
              <div className="max-w-sm">
                <div className="mb-6 inline-grid size-16 place-items-center rounded-md bg-gold text-2xl font-black text-navy">
                  LT
                </div>
                <p className="text-3xl font-black leading-tight">
                  Kindness, made visible and rewarding.
                </p>
                <div className="mt-8 grid grid-cols-3 gap-3">
                  {[
                    ["1.2k", "BPs"],
                    ["48", "posts"],
                    ["4", "reactions"],
                  ].map(([value, label]) => (
                    <div key={label} className="rounded-md bg-white/10 p-3">
                      <div className="font-mono text-xl font-black">{value}</div>
                      <div className="text-xs font-bold uppercase tracking-normal text-white/70">
                        {label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-white">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-12 md:grid-cols-4">
          {[
            [UploadCloud, "Photo and video good-deed posts"],
            [HeartHandshake, "Positive reactions only, no comments"],
            [Medal, "All-time and period leaderboards"],
            [Gift, "Mock gift-card rewards with BP ledger"],
          ].map(([Icon, label]) => (
            <div key={label as string} className="rounded-lg border border-border p-5">
              <Icon className="mb-4 size-6 text-gold" />
              <p className="text-sm font-bold leading-6 text-navy">{label as string}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-8 text-sm font-semibold text-muted">
        <ShieldCheck className="size-4" />
        MVP mock rewards only. No real fulfillment or public email display.
      </footer>
    </main>
  );
}
