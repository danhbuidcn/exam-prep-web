"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

/** `<Link>` that fetches the whole page (data included) as soon as the pointer, finger or keyboard reaches it,
 *  so the click that follows shows it from the client cache (see `staleTimes` in next.config.ts). */
export function NavLink({ href, onPointerEnter, onTouchStart, onFocus, ...rest }: ComponentProps<typeof Link>) {
  const router = useRouter();
  const warm = () => { if (typeof href === "string") router.prefetch(href); };
  return (
    <Link
      href={href}
      onPointerEnter={(e) => { warm(); onPointerEnter?.(e); }}
      onTouchStart={(e) => { warm(); onTouchStart?.(e); }}
      onFocus={(e) => { warm(); onFocus?.(e); }}
      {...rest}
    />
  );
}
