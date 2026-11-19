import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Page } from "@/components/chrome";
import { pageHead } from "@/lib/seo";
import { useSite } from "@/lib/site";
import {
  SLIDERS,
  buildSimulatorQuery,
  formatCurrency,
  formatPercent,
  formatYears,
  monthlyCashFlow,
  netCashToday,
  parseSimulatorSearch,
  projectEquity,
  resolveSimulatorState,
  sellingCosts,
  type SimulatorInputs,
  type SimulatorSearch,
  type SliderKey,
} from "@/lib/simulator";

export const Route = createFileRoute("/simulator")({
  validateSearch: (search: Record<string, unknown>): SimulatorSearch =>
    parseSimulatorSearch(search),
  head: () =>
    pageHead({
      title: "Sell & Invest vs. Hold & Rent Simulator — Jenny Bu",
      description:
        "Compare the net equity of selling a property and investing the proceeds with holding and renting it, using your own price, mortgage, and return assumptions.",
      path: "/simulator",
    }),
  component: SimulatorPage,
});

type SliderFormat = "currency" | "percent" | "years";

const PROPERTY_SLIDERS: { key: SliderKey; zh: string; en: string; format: SliderFormat }[] = [
  { key: "price", zh: "预估售价", en: "Estimated sale price", format: "currency" },
  { key: "mortgage", zh: "剩余房贷", en: "Remaining mortgage", format: "currency" },
];

const INCOME_SLIDERS: { key: SliderKey; zh: string; en: string; format: SliderFormat }[] = [
  { key: "rent", zh: "每月租金", en: "Monthly rent", format: "currency" },
  {
    key: "maint",
    zh: "每月物业费 / 管理费",
    en: "Monthly maintenance / condo fee",
    format: "currency",
  },
  { key: "tax", zh: "年度房产税", en: "Annual property tax", format: "currency" },
  { key: "pmt", zh: "每月房贷还款", en: "Monthly mortgage payment", format: "currency" },
];

const COST_SLIDERS: { key: SliderKey; zh: string; en: string; format: SliderFormat }[] = [
  { key: "commission", zh: "经纪佣金", en: "Brokerage commission", format: "percent" },
  { key: "legal", zh: "律师费", en: "Legal fee", format: "currency" },
];

const OUTLOOK_SLIDERS: { key: SliderKey; zh: string; en: string; format: SliderFormat }[] = [
  { key: "paydown", zh: "每年本金偿还", en: "Annual principal paydown", format: "currency" },
  { key: "appreciation", zh: "年度房价变化", en: "Annual condo price change", format: "percent" },
  { key: "alt_rate", zh: "现金投资回报率", en: "Investment return on cash", format: "percent" },
  { key: "years", zh: "时间跨度", en: "Time horizon", format: "years" },
];

function formatSlider(value: number, format: SliderFormat): string {
  if (format === "percent") return formatPercent(value);
  if (format === "years") return formatYears(value);
  return formatCurrency(value);
}

function useChartColors() {
  const { theme } = useSite();
  const [colors, setColors] = useState({
    accent: "#8c6742",
    ink: "#1a1916",
    muted: "#5e564e",
    line: "#d8d0c4",
  });

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    setColors({
      accent: styles.getPropertyValue("--color-accent").trim() || "#8c6742",
      ink: styles.getPropertyValue("--color-ink").trim() || "#1a1916",
      muted: styles.getPropertyValue("--color-muted").trim() || "#5e564e",
      line: styles.getPropertyValue("--color-line").trim() || "#d8d0c4",
    });
  }, [theme]);

  return colors;
}

function SimulatorPage() {
  const { tx } = useSite();
  const search = Route.useSearch();
  const [state, setState] = useState(() => resolveSimulatorState(search));
  const [copied, setCopied] = useState(false);
  const [chartReady, setChartReady] = useState(false);
  const colors = useChartColors();

  useEffect(() => {
    setState(resolveSimulatorState(search));
  }, [search]);

  useEffect(() => {
    setChartReady(true);
  }, []);

  const series = useMemo(() => projectEquity(state), [state]);
  const cashToday = netCashToday(state);
  const cashFlow = monthlyCashFlow(state);
  const costsToday = sellingCosts(state.price, state.commission, state.legal);
  const sellEnd = series.sell[series.sell.length - 1] ?? 0;
  const rentEnd = series.rent[series.rent.length - 1] ?? 0;
  const chartData = series.labels.map((label, index) => ({
    year: label,
    sell: series.sell[index],
    rent: series.rent[index],
  }));

  function update(key: SliderKey, value: number) {
    setState((prev) => ({ ...prev, [key]: key === "years" ? Math.round(value) : value }));
    setCopied(false);
  }

  async function copyLink() {
    const url = `${window.location.origin}${window.location.pathname}?${buildSimulatorQuery(state)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt(tx("复制此链接", "Copy this link"), url);
    }
  }

  return (
    <Page>
      <main className="px-5 pt-28 pb-24 md:px-8 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-8">
            <div className="max-w-3xl">
              <p className="eyebrow text-muted">{tx("模拟器", "Simulator")}</p>
              <h1 className="display mt-4 text-4xl md:text-6xl">{state.title}</h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-muted">
                {tx(
                  "比较现在卖出、把净现金用于投资，与继续持有并出租，在同一时间跨度内的净值。",
                  "Compare selling now and investing the net proceeds with holding and renting, over the same time horizon.",
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void copyLink()}
              className="tap inline-flex min-h-11 items-center border border-line px-5 text-sm"
            >
              {copied ? tx("已复制", "Copied") : tx("复制链接", "Copy link")}
            </button>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label={tx("若现在卖出的净现金", "Net cash today (if sold)")}
              value={formatCurrency(cashToday)}
            />
            <StatCard
              label={tx("每月净现金流（计算值）", "Net monthly cash flow (computed)")}
              value={formatCurrency(cashFlow)}
            />
            <StatCard
              label={tx(`${state.years}年净值（卖出）`, `${state.years}-yr net worth (sell)`)}
              value={formatCurrency(sellEnd)}
            />
            <StatCard
              label={tx(`${state.years}年净值（出租）`, `${state.years}-yr net worth (rent)`)}
              value={formatCurrency(rentEnd)}
            />
          </div>

          <div className="mt-10 h-80 w-full border border-line bg-panel p-4 md:h-96">
            {chartReady ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                  <CartesianGrid stroke={colors.line} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="year"
                    tick={{ fill: colors.muted, fontSize: 12 }}
                    stroke={colors.line}
                  />
                  <YAxis
                    tick={{ fill: colors.muted, fontSize: 12 }}
                    stroke={colors.line}
                    tickFormatter={(value: number) => `$${Math.round(value / 1000)}k`}
                  />
                  <Tooltip
                    formatter={(value, name) => [
                      formatCurrency(typeof value === "number" ? value : 0),
                      name,
                    ]}
                    contentStyle={{
                      background: "var(--color-canvas)",
                      border: "1px solid var(--color-line)",
                      color: "var(--color-ink)",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, color: colors.muted }} />
                  <Line
                    type="monotone"
                    dataKey="sell"
                    name={tx("方案 A：现在卖出并投资", "Option A: sell now & invest proceeds")}
                    stroke={colors.accent}
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="rent"
                    name={tx(
                      "方案 B：持有并出租（净值 + 本金偿还 + 现金流）",
                      "Option B: keep & rent (equity + principal paydown + cash flow)",
                    )}
                    stroke={colors.ink}
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : null}
          </div>

          <Section title={tx("物业", "Property")}>
            <SliderGrid items={PROPERTY_SLIDERS} state={state} onChange={update} />
          </Section>

          <Section title={tx("出租收支", "Rental income and costs")}>
            <SliderGrid items={INCOME_SLIDERS} state={state} onChange={update} />
            <div className="mt-4 border border-line bg-panel px-5 py-4">
              <p className="text-xs leading-5 text-muted">
                {tx(
                  "每月净现金流（租金 − 物业费 − 房产税 − 房贷还款）",
                  "Net monthly cash flow (rent − maintenance − property tax − mortgage payment)",
                )}
              </p>
              <p className="mt-2 font-sans text-2xl tabular-nums tracking-tight">
                {formatCurrency(cashFlow)}
              </p>
            </div>
          </Section>

          <Section title={tx("卖出成本", "Selling costs")}>
            <SliderGrid items={COST_SLIDERS} state={state} onChange={update} />
            <p className="mt-3 text-sm leading-6 text-muted">
              {tx(
                `按当前售价计算的卖出成本为 ${formatCurrency(costsToday)}（佣金另加 13% HST，再加上律师费）。出租方案的未来出售也使用同一公式。`,
                `Selling costs on today's price are ${formatCurrency(costsToday)} (commission plus 13% HST, plus the legal fee). The same formula is applied to a future sale in the rent scenario.`,
              )}
            </p>
          </Section>

          <Section title={tx("预测假设", "Outlook")}>
            <SliderGrid items={OUTLOOK_SLIDERS} state={state} onChange={update} />
          </Section>

          <p className="mt-10 max-w-3xl text-xs leading-6 text-muted">
            {tx(
              "假设说明：卖出成本为经纪佣金另加该佣金的 13% HST，再加上一笔固定律师费；出租方案的未来出售也按同一公式计算。每月净现金流为租金减去物业费、房产税和房贷还款，是税前数字，不含空置、维修和保险。出租方案另计入每年房贷本金偿还。这是简化测算，不构成财务或税务建议。若为非税务居民，可能还需适用预扣或清税要求。",
              "Assumptions: selling costs are a brokerage commission plus 13% HST on that commission, and a fixed legal fee. The same formula is applied to a future sale in the rent scenario. Net monthly cash flow is rent minus maintenance, property tax, and the mortgage payment; it is pre-income-tax and excludes vacancy, repairs, and insurance. The rent scenario also includes annual mortgage principal paydown. This is a simplified projection, not financial or tax advice. If you are a non-resident, additional withholding or clearance requirements may apply.",
            )}
          </p>
        </div>
      </main>
    </Page>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="eyebrow text-muted">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function SliderGrid({
  items,
  state,
  onChange,
}: {
  items: { key: SliderKey; zh: string; en: string; format: SliderFormat }[];
  state: SimulatorInputs & { title: string };
  onChange: (key: SliderKey, value: number) => void;
}) {
  const { tx } = useSite();
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((item) => {
        const conf = SLIDERS[item.key];
        const value = state[item.key];
        return (
          <label key={item.key} className="block border border-line bg-panel px-4 py-3">
            <span className="flex items-center justify-between gap-3 text-sm font-medium">
              <span>{tx(item.zh, item.en)}</span>
              <span className="tabular-nums text-accent">{formatSlider(value, item.format)}</span>
            </span>
            <input
              type="range"
              className="mt-3 w-full cursor-pointer accent-accent"
              min={conf.min}
              max={conf.max}
              step={conf.step}
              value={value}
              aria-label={tx(item.zh, item.en)}
              onChange={(event) => onChange(item.key, Number(event.target.value))}
            />
          </label>
        );
      })}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-panel px-5 py-4">
      <p className="text-xs leading-5 text-muted">{label}</p>
      <p className="mt-2 font-sans text-2xl tabular-nums tracking-tight md:text-3xl">{value}</p>
    </div>
  );
}
