"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { bankLabel, bankLogo, bankMap } from "@/utils/banks";
import { loanCatalogQuery } from "@/utils/queries";
import type { Locale } from "@/model/constants";

export function useLoanCatalog() {
  const query = useQuery(loanCatalogQuery());
  const banks = query.data?.banks ?? [];
  const offers = query.data?.offers ?? [];
  const map = useMemo(() => bankMap([...banks, ...(query.data?.inactiveBanks ?? [])]), [banks, query.data?.inactiveBanks]);

  return {
    ...query,
    banks,
    offers,
    map,
    bankLabel: (id: string, locale: Locale) => bankLabel(id, locale, map),
    bankLogo: (id: string) => bankLogo(id, map),
    isBankId: (id: string) => banks.some(bank => bank.id === id),
  };
}
