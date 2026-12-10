"use client";

import { useEffect, useRef, useState } from "react";

export function useSplitDrag() {
  const [split, setSplit] = useState(50);
  const dragging = useRef(false);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!dragging.current) return;
      setSplit(Math.min(70, Math.max(30, (e.clientX / window.innerWidth) * 100)));
    };
    const up = () => (dragging.current = false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);
  return { split, setSplit, dragging };
}
