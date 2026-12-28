export type FundCategory = "goldFunds" | "iranFixedIncome";
export type AllocationKey = "bullion" | "coin" | "silver" | "bonds" | "cash" | "equityCommodity" | "other" | "unclassified";
export type AllocationRow = { key: AllocationKey; percent: number | null };
export type FundAllocation = { rows: AllocationRow[]; date: string; dateKind: "review" | "report"; source: string };
type Values = readonly [number | null, number | null, number | null, number | null];

// Fundbase public gold-fund composition table, reviewed 2026-12-28.
// Underlying portfolio report date not stated by the table. Preserve its rounding and nulls.
const gold: Record<string, Values> = {
  gf_ganj: [100, 0, 0, 0],
  gf_neginfars: [97.6, 2.4, 0, 0],
  gf_zar: [88.5, 11.5, 0, 0],
  gf_tala: [88.2, 11.8, 0, 0],
  gf_emerald: [89.8, 10.2, 0, 0],
  gf_dorna: [100, 0, 0, 0],
  gf_nafis: [93.4, 6.6, 0, 0],
  gf_mesghal: [95, 4.9, 0, 0.1],
  gf_atash: [99.9, 0, 0, 0.1],
  gf_dafineh: [94.1, 5.8, 0, 0.1],
  gf_golda: [91.2, 8.7, 0, 0.1],
  gf_zarvan: [99.8, 0, 0, 0.1],
  gf_zariran: [91.2, 8.7, 0, 0.2],
  gf_riton: [98.9, 0.8, 0, 0.3],
  gf_hamyan: [99.7, 0, 0, 0.3],
  gf_gholakgold: [99.7, 0, 0, 0.3],
  gf_nab: [89.9, 9.8, 0, 0.3],
  gf_zomorod: [97.6, 2.1, 0, 0.3],
  gf_jamtala: [90.5, 9.1, 0, 0.4],
  gf_ayar: [88.2, 11.2, 0.6, 0],
  gf_altun: [94, 5.3, 0, 0.7],
  gf_tabesh: [99, 0, 0, 1],
  gf_goldis: [90.2, 8.6, 0.9, 0.3],
  gf_kahroba: [82.7, 15.9, 0.5, 0.9],
  gf_mehrgold: [93.9, 4.6, null, 1.6],
  gf_derakhshan: [98.1, 0, 0, 1.9],
  gf_rozgold: [98, 0, 0.6, 1.4],
  gf_zargar: [97.3, 0.6, 0, 2.1],
  gf_ghirat: [97.7, 0, 0, 2.3],
  gf_gohar: [89.2, 8.3, 0.3, 2.3],
  gf_javaher: [97.2, 0, 1.3, 1.5],
  gf_zarfam: [96, 1.1, 1.9, 1.1],
  gf_lian: [94.6, 0, 0, 5.4],
  gf_raztoranj: [88.4, 5.7, 3.5, 2.4],
  gf_miras: [91.2, 0, 1.7, 7],
  gf_taj: [0, 0, null, 100],
  gf_hira: [0, 0, null, 100],
};

// BourseEye individual fund composition reports. Values are bonds, cash/deposits,
// shares/commodity certificates, other; absent categories stay null.
const fixed: Record<string, { values: Values; date: string; source: string }> = {
  fi_pasargad: { values: [47.97, 36.94, 4.71, 0.43], date: "2026-12-26", source: "https://bourseeye.com/funds/988" },
  fi_yaghout: { values: [43.59, 44.18, 0.59, 0.56], date: "2026-12-26", source: "https://bourseeye.com/funds/1194" },
  fi_avand: { values: [46.47, 49.25, 0.98, 0.67], date: "2026-12-26", source: "https://bourseeye.com/funds/1519" },
  fi_sepr: { values: [37.56, 23.83, 6.72, 0.21], date: "2026-12-26", source: "https://bourseeye.com/funds/1236" },
  fi_kara: { values: [33.37, 53.32, 0.94, 0.53], date: "2026-12-26", source: "https://bourseeye.com/funds/1096" },
  fi_kian: { values: [41.6, 41.14, 4.18, 0.57], date: "2026-12-26", source: "https://bourseeye.com/funds/1106" },
  fi_afran: { values: [24.27, 58.15, 2.13, 0.5], date: "2026-12-26", source: "https://bourseeye.com/funds/1098" },
  fi_etemad: { values: [51.25, 41.8, 2.68, 0.74], date: "2026-12-26", source: "https://bourseeye.com/funds/1181" },
  fi_labkhand: { values: [37.8, 44.86, 0.45, 0.12], date: "2026-12-26", source: "https://bourseeye.com/funds/1110" },
  fi_tadavom: { values: [38.18, 55.81, null, 0.46], date: "2026-12-25", source: "https://bourseeye.com/funds/995" },
  fi_firouza: { values: [51.81, 31.02, 3.11, 0.26], date: "2026-12-26", source: "https://bourseeye.com/funds/1372" },
  fi_onyx: { values: [41.25, 53.67, 2.49, 0.81], date: "2026-12-25", source: "https://bourseeye.com/funds/990" },
  fi_karin: { values: [56.89, 40.36, null, 1.83], date: "2026-12-25", source: "https://bourseeye.com/funds/1233" },
  fi_sepidma: { values: [40.52, 47.08, 1.73, 1.61], date: "2026-12-20", source: "https://bourseeye.com/funds/1254" },
  fi_sobat: { values: [41.06, 45.93, null, 1.34], date: "2026-12-25", source: "https://bourseeye.com/funds/1294" },
  fi_farda: { values: [34.51, 54.42, 0.57, 0.47], date: "2026-12-15", source: "https://bourseeye.com/funds/1009" },
  fi_owsata: { values: [38.97, 55.12, 0.07, 0.76], date: "2026-12-26", source: "https://bourseeye.com/funds/1196" },
  fi_tooska: { values: [29.73, 60.91, 0.31, 0.29], date: "2026-12-26", source: "https://bourseeye.com/funds/994" },
  fi_atiehmellat: { values: [45.25, 52.81, 0.12, 0.58], date: "2026-12-26", source: "https://bourseeye.com/funds/1079" },
  fi_karamad: { values: [56.09, 34.08, 2.76, 0.29], date: "2026-12-20", source: "https://bourseeye.com/funds/1162" },
  fi_mahour: { values: [38.89, 45.65, 5.11, 3.44], date: "2026-12-26", source: "https://bourseeye.com/funds/1380" },
  fi_setareh: { values: [71.79, 24.65, 2.6, 0.21], date: "2026-12-26", source: "https://bourseeye.com/funds/1260" },
  fi_homay: { values: [48.62, 39.76, null, 0.69], date: "2026-12-26", source: "https://bourseeye.com/funds/1142" },
  fi_sahel: { values: [31.18, 64.01, 0.29, 0.6], date: "2026-12-15", source: "https://bourseeye.com/funds/1184" },
  fi_kaj: { values: [38.84, 56.2, 1, 0.54], date: "2026-12-27", source: "https://bourseeye.com/funds/1097" },
  fi_shamim: { values: [50.85, 40.42, 0.25, 0.43], date: "2026-12-20", source: "https://bourseeye.com/funds/1276" },
  fi_samar: { values: [37.97, 56.91, 1.03, 0.57], date: "2026-12-26", source: "https://bourseeye.com/funds/1313" },
  fi_asan: { values: [48.62, 49.42, 0.97, 0.14], date: "2026-12-26", source: "https://bourseeye.com/funds/1241" },
  fi_zomorodk: { values: [41.87, 47.37, 4.26, 1.21], date: "2026-12-26", source: "https://bourseeye.com/funds/1118" },
  fi_orkideh: { values: [43.8, 43.78, 0.02, 0.53], date: "2026-12-19", source: "https://bourseeye.com/funds/1137" },
  fi_kamand: { values: [46.87, 26.34, 3.05, 0.39], date: "2026-12-26", source: "https://bourseeye.com/funds/999" },
};

const goldKeys: AllocationKey[] = ["bullion", "coin", "silver", "other"];
const fixedKeys: AllocationKey[] = ["bonds", "cash", "equityCommodity", "other"];
const rowsFor = (keys: AllocationKey[], values: Values): AllocationRow[] =>
  keys.map((key, index) => ({ key, percent: values[index] }));

export function fundAllocation(id: string, category: FundCategory): FundAllocation | undefined {
  if (category === "goldFunds") {
    const values = gold[id];
    return values ? { rows: rowsFor(goldKeys, values), date: "2026-12-28", dateKind: "review", source: "https://fundbase.ir/gold-fund" } : undefined;
  }
  const record = fixed[id];
  if (!record) return undefined;
  const rows = rowsFor(fixedKeys, record.values);
  // The provider exposes only selected asset groups. Do not equate the
  // undisclosed remainder with another specific class (e.g. fund units).
  const sum = record.values.reduce<number>((total, value) => total + (value ?? 0), 0);
  const remainder = Math.round((100 - sum) * 100) / 100;
  if (remainder > 0.05) rows.push({ key: "unclassified", percent: remainder });
  return { rows, date: record.date, dateKind: "report", source: record.source };
}

