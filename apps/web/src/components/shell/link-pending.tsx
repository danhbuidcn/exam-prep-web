"use client";

import { useLinkStatus } from "next/link";

/** Small pulsing dot shown inside a <Link> (which must be `relative`) from the moment it is clicked until the next page is ready.
 *  Absolute position, so it never moves the layout. */
export function LinkPending({ className = "right-2 top-1/2 -translate-y-1/2" }: { className?: string }) {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return <span role="presentation" data-link-pending className={`pointer-events-none absolute size-1.5 animate-pulse rounded-full bg-primary ${className}`} />;
}
