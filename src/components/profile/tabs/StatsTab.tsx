"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  Apple,
  Boxes,
  Chrome,
  Eye,
  Globe,
  Link2,
  MousePointerClick,
  UserCheck
} from "lucide-react";
import type { ProfileStats } from "@/lib/stats";

export function StatsTab({ stats }: { stats: ProfileStats }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          icon={<Eye className="h-4 w-4 text-blue-500" />}
          label="조회수 (최근 30일)"
          value={stats.totalViews}
          tone="blue"
        />
        <StatCard
          icon={<UserCheck className="h-4 w-4 text-emerald-500" />}
          label="순방문자 (최근 30일)"
          value={stats.uniqueVisitors}
          tone="ink"
        />
      </div>

      <Panel title="일자별 트렌드">
        <div className="h-[260px] w-full">
          <ResponsiveContainer>
            <LineChart data={stats.trend} margin={{ top: 6, right: 12, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#94A3B8" }}
                interval="preserveStartEnd"
                minTickGap={20}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#94A3B8" }}
                allowDecimals={false}
                width={32}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #E5E7EB",
                  fontSize: 12,
                  padding: "8px 10px"
                }}
                labelStyle={{ fontWeight: 600, color: "#0F172A" }}
              />
              <Legend
                iconType="rect"
                wrapperStyle={{ fontSize: 11, paddingBottom: 4 }}
              />
              <Line
                type="monotone"
                dataKey="views"
                name="조회수"
                stroke="#3B82F6"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="unique"
                name="순방문자수"
                stroke="#22C55E"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title={<RankTitle icon={<MousePointerClick className="h-4 w-4 text-blue-500" />}>개별 링크 랭킹 TOP 5</RankTitle>}>
          {stats.topLinks.length === 0 || stats.topLinks.every((l) => l.clicks === 0) ? (
            <Empty>클릭 데이터가 없습니다.</Empty>
          ) : (
            <RankList
              items={stats.topLinks.map((l) => ({
                key: l.id,
                label: l.label,
                value: l.clicks
              }))}
              suffix="회"
            />
          )}
        </Panel>

        <Panel title={<RankTitle icon={<Boxes className="h-4 w-4 text-violet-500" />}>컬렉션 칩 랭킹 TOP 5</RankTitle>}>
          <Empty>클릭 데이터가 없습니다.</Empty>
        </Panel>

        <Panel title={<RankTitle icon={<Globe className="h-4 w-4 text-sky-500" />}>접속 위치 (국가)</RankTitle>}>
          <Empty>GeoIP 연동이 필요합니다.</Empty>
        </Panel>

        <Panel title={<RankTitle icon={<Link2 className="h-4 w-4 text-emerald-500" />}>유입 경로 (Referrer)</RankTitle>}>
          {stats.referrers.length === 0 ? (
            <Empty>데이터가 없습니다.</Empty>
          ) : (
            <RankList
              items={stats.referrers.map((r) => ({
                key: r.key,
                label: r.key,
                value: r.count
              }))}
            />
          )}
        </Panel>

        <Panel title={<RankTitle icon={<Chrome className="h-4 w-4 text-amber-500" />}>브라우저</RankTitle>}>
          {stats.browsers.length === 0 ? (
            <Empty>데이터가 없습니다.</Empty>
          ) : (
            <RankList
              items={stats.browsers.map((b) => ({ key: b.key, label: b.key, value: b.count }))}
            />
          )}
        </Panel>

        <Panel title={<RankTitle icon={<Apple className="h-4 w-4 text-ink" />}>운영체제 (OS)</RankTitle>}>
          {stats.oses.length === 0 ? (
            <Empty>데이터가 없습니다.</Empty>
          ) : (
            <RankList
              items={stats.oses.map((o) => ({ key: o.key, label: o.key, value: o.count }))}
            />
          )}
        </Panel>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone: "blue" | "ink";
}) {
  return (
    <div className="rounded-card border border-line bg-white p-5 shadow-card">
      <div className="flex items-center gap-1.5 text-[12.5px] text-ink-soft">
        {icon}
        {label}
      </div>
      <div
        className={`mt-1 text-[34px] font-bold ${tone === "blue" ? "text-brand" : "text-ink"}`}
      >
        {value.toLocaleString()}
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card">
      <div className="mb-3 text-[13.5px] font-bold text-ink">{title}</div>
      {children}
    </section>
  );
}

function RankTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {icon}
      {children}
    </span>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-24 items-center justify-center text-[12.5px] text-ink-mute">
      {children}
    </div>
  );
}

function RankList({
  items,
  suffix
}: {
  items: { key: string; label: string; value: number }[];
  suffix?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-2">
      {items.map((it, i) => (
        <li key={it.key} className="flex items-center gap-3">
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-bg-subtle text-[10px] font-bold text-ink-soft">
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[12.5px] text-ink">{it.label}</span>
              <span className="text-[12px] font-bold text-ink">
                {it.value.toLocaleString()}
                {suffix}
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-bg-subtle">
              <div
                className="h-full rounded-full bg-brand"
                style={{ width: `${(it.value / max) * 100}%` }}
              />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
