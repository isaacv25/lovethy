import { Gift, Home, Medal, PlusCircle, Settings, UserRound } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { Avatar } from "@/components/avatar";
import type { Profile } from "@/lib/types";

const nav = [
  { href: "/feed", label: "Feed", icon: Home },
  { href: "/create", label: "Create", icon: PlusCircle },
  { href: "/rewards", label: "Rewards", icon: Gift },
  { href: "/leaderboard", label: "Leaders", icon: Medal },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function AppShell({ children, viewer }: { children: React.ReactNode; viewer: Profile }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold text-navy hover:bg-navy/5"
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            ))}
          </nav>
          <Link href="/settings" aria-label="Settings">
            <div className="flex items-center gap-3 rounded-md px-2 py-1 hover:bg-navy/5">
              <Avatar name={viewer.displayName} src={viewer.avatarUrl} size="sm" />
              <Settings className="hidden size-4 text-muted sm:block" />
            </div>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 md:py-8">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-border bg-white md:hidden">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold text-navy"
          >
            <item.icon className="size-5" />
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
