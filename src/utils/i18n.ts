import type { Locale } from "@/model/constants";
import { fa } from "./i18n/fa";
import { en } from "./i18n/en";

export const dictionaries = { fa, en } as const;

export type Dictionary = (typeof dictionaries)[Locale];

export function t(locale: Locale) {
  return dictionaries[locale];
}
