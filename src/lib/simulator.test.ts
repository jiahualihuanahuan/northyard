import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  COMMISSION_HST,
  DEFAULT_TITLE,
  DEFAULTS,
  SLIDERS,
  TITLE_MAX_LENGTH,
  buildSimulatorQuery,
  equityAtYear,
  monthlyCashFlow,
  netCashToday,
  parseNumberParam,
  parseSimulatorSearch,
  parseTitleParam,
  projectEquity,
  resolveSimulatorState,
  sellingCosts,
} from "./simulator.ts";

const SLIDER_KEYS = [
  "price",
  "mortgage",
  "rent",
  "maint",
  "tax",
  "pmt",
  "paydown",
  "commission",
  "legal",
  "appreciation",
  "alt_rate",
  "years",
] as const;

describe("defaults and ranges", () => {
  it("uses Jenny's reviewed generic defaults, with every input as a slider", () => {
    assert.equal(DEFAULTS.price, 470_000);
    assert.equal(DEFAULTS.mortgage, 202_000);
    assert.equal(DEFAULTS.rent, 2_400);
    assert.equal(DEFAULTS.maint, 500);
    assert.equal(DEFAULTS.tax, 2_450);
    assert.equal(DEFAULTS.pmt, 1_565);
    assert.equal(DEFAULTS.paydown, 10_000);
    assert.equal(DEFAULTS.commission, 4);
    assert.equal(DEFAULTS.legal, 1_500);
    assert.equal(DEFAULTS.appreciation, -4);
    assert.equal(DEFAULTS.alt_rate, 4.5);
    assert.equal(DEFAULTS.years, 5);
    assert.equal(COMMISSION_HST, 13);
    assert.equal(DEFAULT_TITLE, "Sell & Invest vs. Hold & Rent Simulator");
    for (const key of SLIDER_KEYS) {
      assert.ok(key in SLIDERS, `${key} should be a slider`);
    }
    assert.equal("cashflow" in SLIDERS, false);
  });

  it("places every default inside its slider range and on a step", () => {
    for (const key of SLIDER_KEYS) {
      const { min, max, step, default: value } = SLIDERS[key];
      assert.ok(value >= min && value <= max, `${key} default ${value} outside ${min}–${max}`);
      const steps = (value - min) / step;
      assert.ok(
        Math.abs(steps - Math.round(steps)) < 1e-8,
        `${key} default ${value} is not on step ${step}`,
      );
    }
  });

  it("lets property tax cover 2300–2600 and a wider range", () => {
    assert.ok(SLIDERS.tax.min <= 2300);
    assert.ok(SLIDERS.tax.max >= 2600);
  });
});

describe("parseNumberParam", () => {
  const { min, max, default: fallback } = SLIDERS.appreciation;

  it("honors 0 instead of falling back to the default", () => {
    assert.equal(parseNumberParam(0, min, max, fallback), 0);
    assert.equal(parseNumberParam("0", min, max, fallback), 0);
  });

  it("uses the default when the param is missing, blank, or invalid", () => {
    assert.equal(parseNumberParam(undefined, min, max, fallback), -4);
    assert.equal(parseNumberParam(null, min, max, fallback), -4);
    assert.equal(parseNumberParam("", min, max, fallback), -4);
    assert.equal(parseNumberParam("abc", min, max, fallback), -4);
    assert.equal(parseNumberParam(NaN, min, max, fallback), -4);
    assert.equal(parseNumberParam(Infinity, min, max, fallback), -4);
  });

  it("clamps to the slider range", () => {
    assert.equal(parseNumberParam(-40, min, max, fallback), min);
    assert.equal(parseNumberParam(40, min, max, fallback), max);
  });
});

describe("parseSimulatorSearch", () => {
  it("leaves an empty query empty so /simulator is not rewritten with defaults", () => {
    assert.deepEqual(parseSimulatorSearch({}), {});
    const resolved = resolveSimulatorState({});
    assert.equal(resolved.appreciation, -4);
    assert.equal(resolved.price, 470_000);
    assert.equal(resolved.title, DEFAULT_TITLE);
  });

  it("honors appreciation=0 in the query string", () => {
    const parsed = parseSimulatorSearch({ appreciation: "0" });
    assert.deepEqual(parsed, { appreciation: 0 });
    assert.equal(resolveSimulatorState(parsed).appreciation, 0);
    assert.equal(resolveSimulatorState(parsed).price, DEFAULTS.price);
  });

  it("honors zero values for rent, tax, commission, legal, and paydown", () => {
    const parsed = parseSimulatorSearch({
      rent: 0,
      tax: "0",
      commission: "0",
      legal: 0,
      paydown: "0",
    });
    assert.equal(parsed.rent, 0);
    assert.equal(parsed.tax, 0);
    assert.equal(parsed.commission, 0);
    assert.equal(parsed.legal, 0);
    assert.equal(parsed.paydown, 0);
  });

  it("ignores the old cashflow param", () => {
    const parsed = parseSimulatorSearch({ cashflow: "-50", appreciation: "0" });
    assert.equal("cashflow" in parsed, false);
    assert.equal(parsed.appreciation, 0);
  });

  it("clamps and rounds years to an integer", () => {
    assert.equal(parseSimulatorSearch({ years: "7.6" }).years, 8);
    assert.equal(parseSimulatorSearch({ years: "99" }).years, SLIDERS.years.max);
    assert.equal(parseSimulatorSearch({ years: "0" }).years, SLIDERS.years.min);
  });
});

describe("parseTitleParam", () => {
  it("strips tags, trims, and caps length so the title is text only", () => {
    assert.equal(parseTitleParam("<b>Hello</b>  world"), "Hello world");
    assert.equal(parseTitleParam("<img src=x onerror=alert(1)>Safe"), "Safe");
    assert.equal(parseTitleParam("   "), DEFAULT_TITLE);
    assert.equal(parseTitleParam(42), DEFAULT_TITLE);
    const long = "A".repeat(TITLE_MAX_LENGTH + 20);
    assert.equal(parseTitleParam(long).length, TITLE_MAX_LENGTH);
  });
});

describe("math", () => {
  it("computes selling costs as commission + 13% HST on commission, plus legal", () => {
    assert.equal(sellingCosts(470_000, 4, 1_500), 22_744);
  });

  it("computes net cash today as max(0, price - selling costs - mortgage)", () => {
    assert.equal(netCashToday(DEFAULTS), 245_256);
    assert.equal(
      netCashToday({ price: 200_000, mortgage: 202_000, commission: 4, legal: 1_500 }),
      0,
    );
  });

  it("computes default net monthly cash flow as rent - maint - tax/12 - pmt (~$131)", () => {
    const monthly = monthlyCashFlow(DEFAULTS);
    assert.ok(Math.abs(monthly - (2400 - 500 - 2450 / 12 - 1565)) < 1e-10);
    assert.equal(Math.round(monthly), 131);
  });

  it("compounds sale proceeds at the alternative rate", () => {
    const { sell } = equityAtYear({ ...DEFAULTS, appreciation: 0 }, 5);
    const expected = 245_256 * Math.pow(1.045, 5);
    assert.ok(Math.abs(sell - expected) < 1e-6);
  });

  it("applies the same selling-cost formula to a future sale when appreciation is 0", () => {
    const input = { ...DEFAULTS, appreciation: 0, years: 5 };
    const { rent } = equityAtYear(input, 5);
    const futureNet = 470_000 - 22_744;
    const remMortgage = 202_000 - 10_000 * 5;
    const cash = monthlyCashFlow(input) * 12 * 5;
    assert.ok(Math.abs(rent - (futureNet - remMortgage + cash)) < 1e-6);
  });

  it("projects one point per year including year 0", () => {
    const series = projectEquity({ ...DEFAULTS, years: 5 });
    assert.equal(series.labels.length, 6);
    assert.equal(series.sell[0], netCashToday(DEFAULTS));
    assert.equal(series.sell.at(-1), equityAtYear(DEFAULTS, 5).sell);
    assert.equal(series.rent.at(-1), equityAtYear(DEFAULTS, 5).rent);
  });
});

describe("buildSimulatorQuery", () => {
  it("writes appreciation=0 when the slider is at zero, and omits cashflow", () => {
    const query = buildSimulatorQuery({ ...DEFAULTS, appreciation: 0, title: DEFAULT_TITLE });
    const params = new URLSearchParams(query);
    assert.equal(params.get("appreciation"), "0");
    assert.equal(params.has("title"), false);
    assert.equal(params.has("cashflow"), false);
    assert.equal(params.get("rent"), "2400");
    assert.equal(params.get("commission"), "4");
    assert.equal(params.get("legal"), "1500");
  });

  it("includes a custom title and the current slider values", () => {
    const query = buildSimulatorQuery({
      ...DEFAULTS,
      price: 450_000,
      appreciation: 0,
      rent: 0,
      title: "Custom scenario",
    });
    const params = new URLSearchParams(query);
    assert.equal(params.get("price"), "450000");
    assert.equal(params.get("rent"), "0");
    assert.equal(params.get("appreciation"), "0");
    assert.equal(params.get("title"), "Custom scenario");
  });
});
