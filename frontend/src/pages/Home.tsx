import { Flame, Sparkles } from "lucide-react";
import { LottoPredictor } from "../components/LottoPredictor";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import type { LottoState } from "../hooks/useLotto";

interface HomeProps {
  lotto: LottoState;
}

export default function Home({ lotto }: HomeProps) {
  const latest = lotto.stats?.latest;
  const topNumbers = lotto.stats?.frequency.slice(0, 4) ?? [];
  const even = lotto.stats?.evenOddRatio.even ?? 0;
  const odd = lotto.stats?.evenOddRatio.odd ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-3xl bg-gradient-to-br from-emerald-500/10 via-white to-emerald-500/5 p-5 shadow-sm dark:from-emerald-500/10 dark:via-slate-950 dark:to-slate-950">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-300">
              이번 주 한 번에 보기
            </p>
            <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              지금 확인하고 바로 저장하세요.
            </h1>
          </div>
          <Sparkles className="h-6 w-6 text-emerald-500 dark:text-emerald-300" />
        </div>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          최신 회차 데이터와 최근 트렌드를 반영한 예측 번호를 빠르게 제공합니다.
        </p>
      </section>

      <LottoPredictor
        prediction={lotto.prediction}
        loading={lotto.loading}
        refreshing={lotto.refreshingPrediction}
        onRefresh={lotto.refreshPrediction}
        onFavorite={lotto.addFavorite}
        favorites={lotto.favorites}
        onRemoveFavorite={lotto.removeFavorite}
        onTriggerUpdate={lotto.runUpdate}
      />

      <section className="grid gap-4">
        <Card className="border-0 bg-white p-4 shadow-subtle dark:bg-slate-900">
          <CardContent className="flex flex-col gap-4 p-0">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-100">
                최신 회차 요약
              </h2>
              <span className="text-xs text-slate-400">
                {lotto.loading ? "불러오는 중" : latest ? `${latest.draw}회` : "-"}
              </span>
            </div>
            {lotto.loading ? (
              <Skeleton className="h-16 rounded-xl" />
            ) : latest ? (
              <div className="flex flex-col gap-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
                <div className="flex items-center justify-between text-xs uppercase text-slate-400">
                  <span>{latest.date}</span>
                  <span>보너스 {latest.bonus}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {latest.numbers.map((num) => (
                    <span
                      key={num}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-semibold text-emerald-600 shadow-sm dark:bg-slate-900 dark:text-emerald-300"
                    >
                      {num}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">데이터를 불러올 수 없습니다.</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 bg-white p-4 shadow-subtle dark:bg-slate-900">
          <CardContent className="flex flex-col gap-4 p-0">
            <header className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-emerald-500" />
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-100">
                자주 나온 번호
              </h2>
            </header>
            {lotto.loading ? (
              <Skeleton className="h-20 rounded-xl" />
            ) : topNumbers.length ? (
              <ul className="flex flex-col gap-3">
                {topNumbers.map((item) => (
                  <li key={item.num} className="flex items-center gap-3 text-sm">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-sm font-semibold text-white shadow">
                      {item.num}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>출현 {item.count}회</span>
                      </div>
                      <div className="mt-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-2 rounded-full bg-emerald-500"
                          style={{
                            width: `${Math.min(100, (item.count / (topNumbers[0]?.count ?? 1)) * 100)}%`
                          }}
                        />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">통계 정보가 아직 없습니다.</p>
            )}
            {!lotto.loading ? (
              <div className="flex gap-3 text-xs text-slate-500 dark:text-slate-300">
                <RatioBar label="짝수" value={even} total={even + odd} tone="even" />
                <RatioBar label="홀수" value={odd} total={even + odd} tone="odd" />
              </div>
            ) : null}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function RatioBar({
  label,
  value,
  total,
  tone
}: {
  label: string;
  value: number;
  total: number;
  tone: "even" | "odd";
}) {
  const percent = total ? Math.round((value / total) * 100) : 0;
  const toneClass =
    tone === "even"
      ? "bg-emerald-500 text-white"
      : "bg-slate-700 text-white dark:bg-slate-600";

  return (
    <div className="flex-1 rounded-lg bg-slate-100 p-2 dark:bg-slate-800">
      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-300">
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-white/60 dark:bg-slate-900">
        <div
          className={`h-1.5 rounded-full ${toneClass}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
