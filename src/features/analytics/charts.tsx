import type { ReactNode } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card } from '@/components/ui/Card';
import { useLang } from '@/i18n/hooks';
import { formatCurrency, formatDate, formatMonth, formatNumber } from '@/lib/format';
import { useReducedMotion } from '@/lib/useReducedMotion';
import type { MonthlyPoint } from '@/services/contracts/orders';

const GOLD = '#8f6120', GOLD_SOFT = '#f3e6c8', BAR = '#b07a2a', PALM = '#3f6638', CLAY = '#9f3b2e';
const axisProps = { tick: { fill: '#7a6a55', fontSize: 12 }, stroke: '#e8ddc6', tickLine: false } as const;
const tooltipStyle = { borderRadius: 12, borderColor: '#e8ddc6', background: '#fffdf8' };

/** Axis settings that keep charts intuitive in right-to-left layouts. */
function useChart() {
  const lang = useLang();
  return { lang, rtl: lang === 'ar', animate: !useReducedMotion() };
}

export function ChartCard({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <Card>
      <h2 className="font-semibold">{title}</h2>
      {note && <p className="text-sm text-muted">{note}</p>}
      <div className="mt-4 h-60 w-full">{children}</div>
    </Card>
  );
}

export function SalesTrendChart({ data }: { data: MonthlyPoint[] }) {
  const { lang, rtl, animate } = useChart();
  const rows = data.map((d) => ({ label: formatMonth(d.month, lang), sales: d.sales }));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
        <CartesianGrid stroke="#e8ddc6" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" reversed={rtl} {...axisProps} />
        <YAxis orientation={rtl ? 'right' : 'left'} width={52} tickFormatter={(v: number) => formatNumber(v, lang)} {...axisProps} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(Number(v), lang)} />
        <Area type="monotone" dataKey="sales" stroke={GOLD} strokeWidth={2} fill={GOLD_SOFT} isAnimationActive={animate} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function OrderVolumeChart({ data }: { data: MonthlyPoint[] }) {
  const { lang, rtl, animate } = useChart();
  const rows = data.map((d) => ({ label: formatMonth(d.month, lang), orders: d.orders }));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
        <CartesianGrid stroke="#e8ddc6" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" reversed={rtl} {...axisProps} />
        <YAxis orientation={rtl ? 'right' : 'left'} width={40} allowDecimals={false} tickFormatter={(v: number) => formatNumber(v, lang)} {...axisProps} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatNumber(Number(v), lang)} cursor={{ fill: GOLD_SOFT }} />
        <Bar dataKey="orders" fill={BAR} radius={[6, 6, 0, 0]} isAnimationActive={animate} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function InventoryMovementChart({
  data, addedLabel, removedLabel,
}: {
  data: Array<{ weekStart: string; added: number; removed: number }>;
  addedLabel: string;
  removedLabel: string;
}) {
  const { lang, rtl, animate } = useChart();
  const rows = data.map((d) => ({
    label: formatDate(d.weekStart, lang, { day: 'numeric', month: 'short' }),
    added: d.added,
    removed: d.removed,
  }));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
        <CartesianGrid stroke="#e8ddc6" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" reversed={rtl} {...axisProps} />
        <YAxis orientation={rtl ? 'right' : 'left'} width={44} tickFormatter={(v: number) => formatNumber(v, lang)} {...axisProps} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatNumber(Number(v), lang)} cursor={{ fill: GOLD_SOFT }} />
        <Legend />
        <Bar dataKey="added" name={addedLabel} fill={PALM} radius={[4, 4, 0, 0]} isAnimationActive={animate} />
        <Bar dataKey="removed" name={removedLabel} fill={CLAY} radius={[4, 4, 0, 0]} isAnimationActive={animate} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Ranked horizontal bars as plain HTML, so they follow the page direction naturally. */
export function RankedBars({ rows }: { rows: Array<{ key: string; label: string; value: number; display: string; sub?: string }> }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.key}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <bdi className="truncate font-medium">{r.label}</bdi>
            <span className="shrink-0 text-muted">{r.display}</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-line/60">
            <div className="h-full rounded-full bg-gold" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
          {r.sub && <p className="mt-0.5 text-xs text-muted">{r.sub}</p>}
        </li>
      ))}
    </ul>
  );
}
