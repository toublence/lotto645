import { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchPrediction,
  fetchStats,
  triggerUpdate,
  type LottoStats,
  type PredictResponse
} from "../lib/api";
import {
  getMockPrediction,
  getMockStats,
  runMockUpdate
} from "../lib/mock";

const FAVORITES_KEY = "lotto-favorites";

export interface FavoriteEntry {
  id: string;
  numbers: number[];
  createdAt: string;
}

export interface LottoState {
  stats: LottoStats | null;
  prediction: PredictResponse | null;
  loading: boolean;
  refreshingPrediction: boolean;
  error: string | null;
  favorites: FavoriteEntry[];
  loadStats: () => Promise<boolean>;
  refreshPrediction: () => Promise<boolean>;
  addFavorite: (numbers: number[]) => void;
  removeFavorite: (id: string) => void;
  runUpdate: () => Promise<{ updated: number; total: number } | null>;
}

export function useLotto(): LottoState {
  const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";
  const [stats, setStats] = useState<LottoStats | null>(null);
  const [prediction, setPrediction] = useState<PredictResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshingPrediction, setRefreshingPrediction] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<FavoriteEntry[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }
    try {
      const raw = window.localStorage.getItem(FAVORITES_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw) as FavoriteEntry[];
      return parsed.map((entry) => ({
        ...entry,
        numbers: [...entry.numbers].sort((a, b) => a - b)
      }));
    } catch (err) {
      console.error(err);
      return [];
    }
  });

  const persistFavorites = useCallback(
    (next: FavoriteEntry[]) => {
      setFavorites(next);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      }
    },
    [setFavorites]
  );

  const loadStats = useCallback(async () => {
    try {
      setError(null);
      const data = await (USE_MOCK ? getMockStats() : fetchStats());
      setStats(data);
      return true;
    } catch (err) {
      console.error(err);
      if (!USE_MOCK) {
        setError("통계 정보를 불러오지 못했습니다.");
      }
      return false;
    }
  }, [USE_MOCK]);

  const refreshPrediction = useCallback(async () => {
    try {
      setRefreshingPrediction(true);
      setError(null);
      const data = await (USE_MOCK ? getMockPrediction() : fetchPrediction());
      setPrediction(data);
      return true;
    } catch (err) {
      console.error(err);
      if (!USE_MOCK) {
        setError("예측 번호를 불러오지 못했습니다.");
      }
      return false;
    } finally {
      setRefreshingPrediction(false);
    }
  }, [USE_MOCK]);

  const runUpdate = useCallback(async () => {
    try {
      const result = await (USE_MOCK ? runMockUpdate() : triggerUpdate());
      await loadStats();
      return result;
    } catch (err) {
      console.error(err);
      if (!USE_MOCK) {
        setError("데이터 업데이트에 실패했습니다.");
      }
      return null;
    }
  }, [USE_MOCK, loadStats]);

  useEffect(() => {
    const hydrate = async () => {
      setLoading(true);
      await Promise.all([loadStats(), refreshPrediction()]);
      setLoading(false);
    };
    void hydrate();
  }, [loadStats, refreshPrediction]);

  const addFavorite = useCallback(
    (numbers: number[]) => {
      const sorted = [...numbers].sort((a, b) => a - b);
      const exists = favorites.some(
        (entry) => entry.numbers.join(",") === sorted.join(",")
      );
      if (exists) {
        return;
      }
      const next: FavoriteEntry[] = [
        ...favorites,
        {
          id: `${Date.now()}-${Math.random()}`,
          numbers: sorted,
          createdAt: new Date().toISOString()
        }
      ].slice(-20);
      persistFavorites(next);
    },
    [favorites, persistFavorites]
  );

  const removeFavorite = useCallback(
    (id: string) => {
      const next = favorites.filter((entry) => entry.id !== id);
      persistFavorites(next);
    },
    [favorites, persistFavorites]
  );

  return useMemo(
    () => ({
      stats,
      prediction,
      loading,
      refreshingPrediction,
      error,
      favorites,
      loadStats,
      refreshPrediction,
      addFavorite,
      removeFavorite,
      runUpdate
    }),
    [
      stats,
      prediction,
      loading,
      refreshingPrediction,
      error,
      favorites,
      loadStats,
      refreshPrediction,
      addFavorite,
      removeFavorite,
      runUpdate
    ]
  );
}
