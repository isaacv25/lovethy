import Image from "next/image";
import { initials } from "@/lib/utils";

export function Avatar({
  name,
  src,
  size = "md",
}: {
  name: string;
  src: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const sizeClass = size === "sm" ? "size-9 text-xs" : size === "lg" ? "size-20 text-xl" : "size-12";

  if (src) {
    return (
      <Image
        src={src}
        alt={`${name} avatar`}
        width={size === "lg" ? 80 : 48}
        height={size === "lg" ? 80 : 48}
        className={`${sizeClass} rounded-full object-cover ring-2 ring-white`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} grid shrink-0 place-items-center rounded-full bg-sky/25 font-bold text-navy ring-2 ring-white`}
    >
      {initials(name) || "LT"}
    </span>
  );
}
