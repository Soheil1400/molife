"use client";

import { useSyncExternalStore } from "react";
import { getJalaliParts } from "./jalali";

type JalaliToday = {
  year: number;
  month: number;
  day: number;
};

const subscribe = () => () => {};
const getServerSnapshot = () => null;
let cachedToday: JalaliToday | null = null;

function getClientSnapshot(): JalaliToday {
  cachedToday ??= getJalaliParts();
  return cachedToday;
}

export function useJalaliToday() {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
