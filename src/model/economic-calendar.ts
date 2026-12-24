export type EconomicCalendarValue = {
  value: number;
  unit: string | null;
  scale: string | null;
};

export type EconomicCalendarEvent = {
  id: string;
  title: string;
  titleFa: string;
  period: string | null;
  at: string;
  importance: number;
  previous: EconomicCalendarValue | null;
  forecast: EconomicCalendarValue | null;
  actual: EconomicCalendarValue | null;
};

export type EconomicCalendarResponse = {
  month: string;
  events: EconomicCalendarEvent[];
  updatedAt: string;
};
