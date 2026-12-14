// Per-night price rules (SRS). Pure and timezone-free: dates are calendar dates
// ("YYYY-MM-DD") in Vietnam local time; a night is identified by its check-in date.
// Priority: holiday price (if the product has one for that period) > weekend price
// (if the weekday is in `weekendDays`) > weekday price.

export type DateString = string; // YYYY-MM-DD

export type HolidayPrice = {
  name: string;
  startDate: DateString;
  endDate: DateString; // inclusive
  price: number;
};

export type NightPriceInput = {
  weekdayPrice: number;
  weekendPrice: number;
  holidayPrices: HolidayPrice[];
  /** JS weekday numbers, 0 = Sunday ... 6 = Saturday. Default: Friday and Saturday nights. */
  weekendDays?: number[];
};

export type NightPrice = {
  date: DateString;
  price: number;
  kind: "HOLIDAY" | "WEEKEND" | "WEEKDAY";
  label?: string;
};

export const DEFAULT_WEEKEND_DAYS = [5, 6];
export const MAX_RANGE_NIGHTS = 62;

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseDate(value: DateString): Date | null {
  const m = DATE_RE.exec(value);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d
    ? date
    : null;
}

function format(date: Date): DateString {
  return date.toISOString().slice(0, 10);
}

export function priceForNight(date: DateString, input: NightPriceInput): NightPrice {
  const parsed = parseDate(date);
  if (!parsed) throw new Error("INVALID_DATE");

  const holiday = input.holidayPrices.find((h) => h.startDate <= date && date <= h.endDate);
  if (holiday) return { date, price: holiday.price, kind: "HOLIDAY", label: holiday.name };

  const weekendDays = input.weekendDays ?? DEFAULT_WEEKEND_DAYS;
  if (weekendDays.includes(parsed.getUTCDay())) {
    return { date, price: input.weekendPrice, kind: "WEEKEND" };
  }
  return { date, price: input.weekdayPrice, kind: "WEEKDAY" };
}

/** Prices for every night from `checkIn` (inclusive) to `checkOut` (exclusive). No totals. */
export function nightlyPrices(
  checkIn: DateString,
  checkOut: DateString,
  input: NightPriceInput,
): NightPrice[] {
  const start = parseDate(checkIn);
  const end = parseDate(checkOut);
  if (!start || !end || end <= start) throw new Error("INVALID_RANGE");
  const nights = (end.getTime() - start.getTime()) / 86_400_000;
  if (nights > MAX_RANGE_NIGHTS) throw new Error("RANGE_TOO_LONG");

  const result: NightPrice[] = [];
  for (let i = 0; i < nights; i++) {
    result.push(priceForNight(format(new Date(start.getTime() + i * 86_400_000)), input));
  }
  return result;
}

export function periodsOverlap(
  a: { startDate: DateString; endDate: DateString },
  b: { startDate: DateString; endDate: DateString },
) {
  return a.startDate <= b.endDate && b.startDate <= a.endDate;
}
