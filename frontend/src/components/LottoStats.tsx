import {
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "./ui/card";
import { Skeleton } from "./ui/skeleton";
import type { LottoStats as LottoStatsData } from "../lib/api";

interface LottoStatsProps {
  stats: LottoStatsData | null;
  loading: boolean;
}

const HEAT_COLORS = ["#ecfdf5", "#a7f3d0", "#34d399", "#059669", "#064e3b"];

export function LottoStats({ stats, loading }: LottoStatsProps) {
  const heatmapData =
    stats?.recent10
      ?.slice()
      .sort((a, b) => b.count - a.count || a.num - b.num)
      .map((item) => ({
        ...item,
        fill: pickHeatColor(item.count)
      })) ?? [];

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>번호별 출현 빈도</CardTitle>
          <CardDescription>전체 회차 기준 Top 15 번호</CardDescription>
        </CardHeader>
        <CardContent className="h-80">
          {loading ? (
            <Skeleton className="h-full w-full rounded-lg" />
          ) : !stats?.frequency?.length ? (
            <EmptyState message="데이터가 아직 준비되지 않았습니다." />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats?.frequency.slice(0, 15) ?? []}
                margin={{ top: 16, right: 16, left: -10, bottom: 0 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="num" tickLine={false} />
                <YAxis allowDecimals={false} tickLine={false} />
                <Tooltip cursor={{ fill: "rgba(52, 211, 153, 0.1)" }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>최근 10회 빈도 Heatmap</CardTitle>
          <CardDescription>최근 회차일수록 진한 색상으로 표시됩니다.</CardDescription>
        </CardHeader>
        <CardContent className="h-80">
          {loading ? (
            <Skeleton className="h-full w-full rounded-lg" />
          ) : !heatmapData.length ? (
            <EmptyState message="최근 10회 데이터가 없습니다." />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={heatmapData}
                layout="vertical"
                margin={{ top: 16, right: 16, bottom: 16, left: 40 }}
              >
                <CartesianGrid horizontal={false} />
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="num" />
                <Tooltip />
                <Bar dataKey="count" barSize={18}>
                  {heatmapData.map((entry) => (
                    <Cell key={entry.num} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>홀짝 비율</CardTitle>
          <CardDescription>전체 회차 기준 평균 홀짝 분포입니다.</CardDescription>
        </CardHeader>
        <CardContent className="flex h-auto flex-col gap-6 md:h-80 md:flex-row md:items-center md:justify-center">
          <div className="h-72 w-full md:h-full md:w-1/2">
            {loading ? (
              <Skeleton className="h-full w-full rounded-lg" />
            ) : !stats ? (
              <EmptyState message="데이터가 없습니다." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip />
                  <Pie
                    data={[
                      { name: "짝수", value: stats?.evenOddRatio.even ?? 0 },
                      { name: "홀수", value: stats?.evenOddRatio.odd ?? 0 }
                    ]}
                    innerRadius={60}
                    outerRadius={110}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    <Cell key="even" fill="#10b981" />
                    <Cell key="odd" fill="#64748b" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          {!loading && stats?.latest ? (
            <div className="w-full max-w-sm space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-6 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200">
              <h3 className="text-base font-semibold">최근 회차 정보</h3>
              <p>{stats.latest.draw}회 ({stats.latest.date})</p>
              <div className="flex flex-wrap gap-2">
                {stats.latest.numbers.map((num) => (
                  <span
                    key={num}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm font-semibold text-emerald-600 shadow dark:bg-slate-800 dark:text-emerald-300"
                  >
                    {num}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                보너스 번호 {stats.latest.bonus}
              </p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </section>
  );
}

function pickHeatColor(count: number) {
  if (count >= 4) return HEAT_COLORS[4];
  if (count === 3) return HEAT_COLORS[3];
  if (count === 2) return HEAT_COLORS[2];
  if (count === 1) return HEAT_COLORS[1];
  return HEAT_COLORS[0];
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center rounded-lg border border-dashed border-slate-200 text-sm text-slate-400 dark:border-slate-800 dark:text-slate-500">
      {message}
    </div>
  );
}
