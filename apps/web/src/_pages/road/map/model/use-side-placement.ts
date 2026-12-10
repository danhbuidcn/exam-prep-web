"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

export function useSidePlacement(rootRef: RefObject<HTMLDivElement | null>, topRef: RefObject<HTMLDivElement | null>) {
  const sideRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const top = topRef.current;
    if (top) rootRef.current?.style.setProperty("--rtop-h", `${top.offsetHeight}px`);
  });
  useEffect(() => {
    const side = sideRef.current;
    const root = rootRef.current;
    if (!side || !root) return;
    const place = () => {
      const below = (topRef.current?.offsetHeight ?? 56) + 16;
      root.style.setProperty("--rside-top", `${Math.min(below, window.innerHeight - side.offsetHeight - 16)}px`);
    };
    place();
    const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    watch?.observe(side);
    window.addEventListener("resize", place);
    return () => {
      watch?.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [rootRef, topRef]);
  return sideRef;
}
