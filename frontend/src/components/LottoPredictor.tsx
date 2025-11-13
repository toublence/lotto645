import { useState } from "react";
import { Crown, RefreshCcw, Star, Trash2, UploadCloud } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Skeleton } from "./ui/skeleton";
import { useToast } from "./ui/toast";
import type { FavoriteEntry } from "../hooks/useLotto";
import type { PredictResponse, RankedPrediction } from "../lib/api";
import { cn } from "../utils/cn";

interface LottoPredictorProps {
  prediction: PredictResponse | null;
  loading: boolean;
  refreshing: boolean;
  onRefresh: () => Promise<boolean>;
  onFavorite: (numbers: number[]) => void;
  favorites: FavoriteEntry[];
  onRemoveFavorite: (id: string) => void;
  onTriggerUpdate: () => Promise<{ updated: number; total: number } | null>;
}

export function LottoPredictor({
  prediction,
  loading,
  refreshing,
  onRefresh,
  onFavorite,
  favorites,
  onRemoveFavorite,
  onTriggerUpdate
}: LottoPredictorProps) {
  const { pushToast } = useToast();
  const [updating, setUpdating] = useState(false);

  const recommendations = prediction?.recommendations ?? [];
  const primary = recommendations[0];
  const others = recommendations.slice(1, 5);
  const latest = prediction?.latest;

  const handleRefresh = async () => {
    const success = await onRefresh();
    pushToast({
      title: success ? "예측 결과를 새로고침했습니다." : "예측 새로고침에 실패했습니다.",
      tone: success ? "success" : "error"
    });
  };

  const handleAddFavorite = (numbers: number[], rank?: number) => {
    if (!numbers.length) return;
    onFavorite(numbers);
    pushToast({
      title: "즐겨찾기에 저장했습니다.",
      description: rank ? `${rank}위 추천 조합` : undefined,
      tone: "success"
    });
  };

  const handleRemoveFavorite = (id: string) => {
    onRemoveFavorite(id);
    pushToast({ title: "즐겨찾기를 삭제했어요.", tone: "info" });
  };

  const handleUpdateData = async () => {
    try {
      setUpdating(true);
      const result = await onTriggerUpdate();
      if (result) {
        pushToast({
          title: "데이터를 최신으로 맞췄어요.",
          description: `신규 ${result.updated}건 · 총 ${result.total}건`,
          tone: "success"
        });
      } else {
        pushToast({
          title: "데이터 업데이트에 실패했어요.",
          tone: "error"
        });
      }
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Card className="border-0 bg-white shadow-subtle dark:bg-slate-900">
      <CardContent className="flex flex-col gap-5 p-5">
        <header className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              이번 주 추천 조합
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              최근 50회 데이터를 반영한 가중치 랜덤 알고리즘
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-slate-400"
            onClick={() => void handleUpdateData()}
            disabled={updating}
            aria-label="데이터 업데이트"
          >
            <UploadCloud className={cn("h-4 w-4", updating && "animate-pulse")} />
          </Button>
        </header>

        {loading ? (
          <div className="grid gap-3">
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-16 rounded-2xl" />
            <Skeleton className="h-16 rounded-2xl" />
          </div>
        ) : recommendations.length ? (
          <div className="space-y-4">
            {primary ? <PrimaryRecommendation recommendation={primary} onSave={() => handleAddFavorite(primary.numbers, 1)} /> : null}
            {others.length ? (
              <SecondaryRecommendations
                recommendations={others}
                onSave={(numbers, rank) => handleAddFavorite(numbers, rank)}
              />
            ) : null}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            아직 추천 데이터를 준비 중입니다. 잠시 후 다시 시도해 주세요.
          </p>
        )}

        {latest ? (
          <section className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800/70 dark:text-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
              <span>{latest.draw}회차</span>
              <span>{latest.date}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {latest.numbers.map((num) => (
                <span
                  key={num}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm font-semibold text-emerald-600 shadow-sm dark:bg-slate-900 dark:text-emerald-300"
                >
                  {num}
                </span>
              ))}
              <span className="ml-1 text-xs uppercase tracking-wide text-slate-400">
                보너스 {latest.bonus}
              </span>
            </div>
          </section>
        ) : null}

        <footer className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <Button
              className="flex-1 gap-2"
              disabled={refreshing || loading}
              onClick={() => void handleRefresh()}
            >
              <RefreshCcw
                className={cn("h-4 w-4", refreshing && "animate-spin")}
                aria-hidden
              />
              추천 새로고침
            </Button>
            <Button
              variant="outline"
              className="flex-1 gap-2"
              onClick={() => (primary ? handleAddFavorite(primary.numbers, 1) : undefined)}
              disabled={!primary}
            >
              <Star className="h-4 w-4" aria-hidden />
              1위 저장
            </Button>
          </div>

          <FavoritesShelf favorites={favorites} onRemove={handleRemoveFavorite} />
        </footer>
      </CardContent>
    </Card>
  );
}

function FavoritesShelf({
  favorites,
  onRemove
}: {
  favorites: FavoriteEntry[];
  onRemove: (id: string) => void;
}) {
  if (!favorites.length) {
    return (
      <p className="text-center text-xs text-slate-400">
        자주 쓰는 조합은 즐겨찾기에 보관해 두세요. 최대 20개까지 저장됩니다.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>즐겨찾기 {favorites.length}개</span>
      </div>
      <div className="flex snap-x gap-2 overflow-x-auto pb-1">
        {favorites
          .slice()
          .reverse()
          .map((favorite) => (
            <div
              key={favorite.id}
              className="relative flex min-w-[180px] snap-start items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-200"
            >
              <div className="flex flex-wrap gap-1">
                {favorite.numbers.map((num) => (
                  <span
                    key={`${favorite.id}-${num}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-semibold text-emerald-600 shadow-sm dark:bg-slate-900 dark:text-emerald-300"
                  >
                    {num}
                  </span>
                ))}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto h-7 w-7 shrink-0 text-slate-400"
                onClick={() => onRemove(favorite.id)}
                aria-label="즐겨찾기 삭제"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
      </div>
    </div>
  );
}

function PrimaryRecommendation({
  recommendation,
  onSave
}: {
  recommendation: RankedPrediction;
  onSave: () => void;
}) {
  return (
    <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-500/10 via-white to-emerald-500/5 p-5 dark:border-emerald-900/40 dark:from-emerald-500/10 dark:via-slate-900 dark:to-slate-950">
      <div className="flex items-start gap-3">
        <Crown className="mt-1 h-6 w-6 text-emerald-500 dark:text-emerald-300" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-300">
              1위 추천 조합
            </p>
            <span className="inline-flex shrink-0 items-center rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-emerald-600 shadow-sm dark:bg-slate-900/70 dark:text-emerald-300">
              {recommendation.confidence}%
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-emerald-500 hover:text-emerald-600 dark:text-emerald-300"
              onClick={onSave}
              aria-label="1위 조합 즐겨찾기"
            >
              <Star className="h-4 w-4" />
            </Button>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">
            {recommendation.rationale}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-nowrap gap-2 overflow-x-auto pb-1">
        {recommendation.numbers.map((num) => (
          <span
            key={num}
            className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-base font-semibold text-emerald-600 shadow-sm dark:bg-slate-900 dark:text-emerald-300"
          >
            {num}
          </span>
        ))}
      </div>

      <div className="mt-4 h-2 rounded-full bg-emerald-100 dark:bg-emerald-900/30">
      <div
        className="h-2 rounded-full bg-emerald-500 dark:bg-emerald-400"
        style={{ width: `${Math.min(100, recommendation.confidence)}%` }}
      />
      </div>
    </div>
  );
}

function SecondaryRecommendations({
  recommendations,
  onSave
}: {
  recommendations: RankedPrediction[];
  onSave: (numbers: number[], rank: number) => void;
}) {
  return (
    <ul className="space-y-3">
      {recommendations.map((item, index) => {
        const rank = index + 2;
        return (
          <li
            key={item.id}
            className="rounded-2xl border border-slate-100 bg-white/90 p-4 shadow-sm transition hover:border-emerald-200 dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-emerald-800/50"
          >
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold text-emerald-500">{rank}위 추천</p>
                <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-200">
                  {item.confidence}%
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-slate-400 hover:text-emerald-500"
                  onClick={() => onSave(item.numbers, rank)}
                  aria-label={`${rank}위 조합 즐겨찾기`}
                >
                  <Star className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1">
                {item.numbers.map((num) => (
                  <span
                    key={`${item.id}-${num}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {num}
                  </span>
                ))}
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-300">
              {item.rationale}
            </p>
            <div className="mt-3 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-1.5 rounded-full bg-emerald-400"
                style={{ width: `${Math.min(100, item.confidence)}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
