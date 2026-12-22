"use client";

import { useEffect, useState } from "react";
import { getJalaliParts } from "./jalali";

export function useJalaliToday() {
  const [today, setToday] = useState<{
    year: number;
    month: number;
    day: number;
  } | null>(null);

  useEffect(() => {
    setToday(getJalaliParts());
  }, []);

  return today;
}
