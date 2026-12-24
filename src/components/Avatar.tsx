import { cn } from "@/lib/utils.ts";
import type { ComponentProps } from "react";

function getInitials(name: string): string {
  const parts = name.match(/[\p{L}\p{N}]+/gu);

  if (!parts) {
    return "?";
  }

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return parts[0].slice(0, 2).toUpperCase();
}

function getHue(name: string) {
  let hash = 0;

  for (const character of name) {
    hash = (hash * 31 + character.codePointAt(0)!) >>> 0;
  }

  return hash % 360;
}

export function Avatar({
  name,
  shape = "circle",
  className,
  ...props
}: ComponentProps<"div"> & {
  name: string;
  shape?: "circle" | "square";
}) {
  const initials = getInitials(name);
  const hue = getHue(name);

  return (
    <div
      className={cn(
        "@container flex size-9 shrink-0 items-center justify-center font-medium  motion-safe:transition-colors duration-300 select-none",
        shape === "circle" ? "rounded-full" : "rounded-md",
        className,
      )}
      style={{
        backgroundColor: `oklch(0.75 0.16 ${hue})`,
        color: `oklch(0.18 0.01 0)`,
      }}
      title={name}
      aria-label={name}
      {...props}
    >
      <span className="text-[42cqi] leading-none">{initials}</span>
    </div>
  );
}
