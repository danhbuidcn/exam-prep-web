"use client";

import { useEffect, useState } from "react";

const WIDE_KEY = "s6.tutor.wide";

export function useTutorFlags() {
  const [wide, setWide] = useState(false);

  useEffect(() => {
    try {
      setWide(localStorage.getItem(WIDE_KEY) === "1");
    } catch {}
  }, []);

  const toggleWide = () => {
    setWide(!wide);
    try {
      localStorage.setItem(WIDE_KEY, !wide ? "1" : "0");
    } catch {}
  };

  return { wide, toggleWide };
}
