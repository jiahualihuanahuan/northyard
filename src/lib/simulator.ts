/** Public sell-vs-rent net-equity calculator. Defaults are generic — no property details. */

export const DEFAULT_TITLE = "Sell & Invest vs. Hold & Rent Simulator";
export const TITLE_MAX_LENGTH = 80;

/** HST applied automatically on the brokerage commission only, not on the legal fee. */
export const COMMISSION_HST = 13;

export const SLIDERS = {
  price: { min: 100_000, max: 2_500_000, step: 5_000, default: 470_000 },
  mortgage: { min: 0, max: 2_000_000, step: 1_000, default: 202_000 },
  rent: { min: 0, max: 10_000, step: 25, default: 2_400 },
  maint: { min: 0, max: 3_000, step: 25, default: 500 },
  tax: { min: 0, max: 20_000, step: 50, default: 2_450 },
  pmt: { min: 0, max: 10_000, step: 5, default: 1_565 },
  appreciation: { min: -15, max: 15, step: 0.5, default: -4 },
  alt_rate: { min: 0, max: 15, step: 0.5, default: 4.5 },
  years: { min: 1, max: 20, step: 1, default: 5 },
  commission: { min: 0, max: 10, step: 0.1, default: 4 },
  legal: { min: 0, max: 10_000, step: 50, default: 1_500 },
  paydown: { min: 0, max: 100_000, step: 500, default: 10_000 },
} as const;

export type SliderKey = keyof typeof SLIDERS;

export type SimulatorInputs = {
  [K in SliderKey]: number;
};

export type SimulatorSearch = Partial<SimulatorInputs> & { title?: string };

export const DEFAULTS: SimulatorInputs = {
  price: SLIDERS.price.default,
  mortgage: SLIDERS.mortgage.default,
  rent: SLIDERS.rent.default,
  maint: SLIDERS.maint.default,
  tax: SLIDERS.tax.default,
  pmt: SLIDERS.pmt.default,
  appreciation: SLIDERS.appreciation.default,
  alt_rate: SLIDERS.alt_rate.default,
  years: SLIDERS.years.default,
  commission: SLIDERS.commission.default,
  legal: SLIDERS.legal.default,
  paydown: SLIDERS.paydown.default,
};

const NUMBER_KEYS = Object.keys(SLIDERS) as SliderKey[];

/**
 * Parse a query value, honoring 0. Missing, blank, or non-numeric values fall
 * back to the default; finite numbers are clamped to the slider range.
 */
export function parseNumberParam(raw: unknown, min: number, max: number, fallback: number): number {
  if (raw == null || raw === "") return fallback;
  const n = typeof raw === "number" ? raw : Number(String(raw).trim());
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

/** Render as text only: strip tags, collapse whitespace, cap length. */
export function parseTitleParam(raw: unknown, fallback = DEFAULT_TITLE): string {
  if (typeof raw !== "string") return fallback;
  const text = raw
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, TITLE_MAX_LENGTH);
  return text || fallback;
}

function hasOwnParam(search: Record<string, unknown>, key: string): boolean {
  return (
    Object.prototype.hasOwnProperty.call(search, key) && search[key] != null && search[key] !== ""
  );
}

/**
 * Keep only params that were actually in the query, so `/simulator` does not
 * get rewritten into a URL packed with defaults. Invalid numbers still resolve
 * to the default (and then appear in the search object).
 */
export function parseSimulatorSearch(search: Record<string, unknown>): SimulatorSearch {
  const out: SimulatorSearch = {};
  for (const key of NUMBER_KEYS) {
    if (!hasOwnParam(search, key)) continue;
    const { min, max, default: fallback } = SLIDERS[key];
    let value = parseNumberParam(search[key], min, max, fallback);
    if (key === "years") value = Math.round(value);
    out[key] = value;
  }
  if (hasOwnParam(search, "title")) {
    out.title = parseTitleParam(search.title);
  }
  return out;
}

export function resolveSimulatorState(
  search: SimulatorSearch,
): SimulatorInputs & { title: string } {
  return { ...DEFAULTS, title: DEFAULT_TITLE, ...search };
}

/** Commission + HST on the commission, plus a fixed legal fee. */
export function sellingCosts(price: number, commission: number, legal: number): number {
  const raw = price * (commission / 100) * (1 + COMMISSION_HST / 100) + legal;
  return Math.round(raw * 100) / 100;
}

export function netProceeds(price: number, commission: number, legal: number): number {
  return price - sellingCosts(price, commission, legal);
}

export function netCashToday(
  input: Pick<SimulatorInputs, "price" | "mortgage" | "commission" | "legal">,
): number {
  return Math.max(0, netProceeds(input.price, input.commission, input.legal) - input.mortgage);
}

/** Rent minus maintenance, property tax, and the mortgage payment. Pre-income-tax. */
export function monthlyCashFlow(
  input: Pick<SimulatorInputs, "rent" | "maint" | "tax" | "pmt">,
): number {
  return input.rent - input.maint - input.tax / 12 - input.pmt;
}

export function equityAtYear(input: SimulatorInputs, t: number): { sell: number; rent: number } {
  const sell = netCashToday(input) * Math.pow(1 + input.alt_rate / 100, t);
  const futurePrice = input.price * Math.pow(1 + input.appreciation / 100, t);
  const futureNet = netProceeds(futurePrice, input.commission, input.legal);
  const remMortgage = Math.max(0, input.mortgage - input.paydown * t);
  const rent = futureNet - remMortgage + monthlyCashFlow(input) * 12 * t;
  return { sell, rent };
}

export function projectEquity(input: SimulatorInputs): {
  labels: string[];
  sell: number[];
  rent: number[];
} {
  const years = Math.max(SLIDERS.years.min, Math.min(SLIDERS.years.max, Math.round(input.years)));
  const labels: string[] = [];
  const sell: number[] = [];
  const rent: number[] = [];
  for (let t = 0; t <= years; t++) {
    labels.push(`Year ${t}`);
    const point = equityAtYear(input, t);
    sell.push(point.sell);
    rent.push(point.rent);
  }
  return { labels, sell, rent };
}

function formatParam(value: number): string {
  return String(value);
}

export function buildSimulatorQuery(state: SimulatorInputs & { title: string }): string {
  const params = new URLSearchParams();
  for (const key of NUMBER_KEYS) {
    params.set(key, formatParam(state[key]));
  }
  if (state.title !== DEFAULT_TITLE) params.set("title", state.title);
  return params.toString();
}

export function formatCurrency(value: number): string {
  const rounded = Math.round(value);
  const abs = Math.abs(rounded).toLocaleString("en-CA");
  return rounded < 0 ? `-$${abs}` : `$${abs}`;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatYears(value: number): string {
  return value === 1 ? "1 yr" : `${value} yrs`;
}
