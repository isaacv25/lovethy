import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-3", className)} aria-label="Love Thy home">
      <span className="grid size-10 place-items-center rounded-md bg-navy text-lg font-black text-gold shadow-sm">
        LT
      </span>
      {!compact && (
        <span className="text-xl font-black tracking-normal text-navy">
          Love <span className="text-gold">Thy</span>
        </span>
      )}
    </Link>
  );
}
