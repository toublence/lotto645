import axios from "axios";

const envBase = import.meta.env.VITE_API_BASE?.replace(/\/+$/, "");
const fallbackBase =
  typeof window !== "undefined"
    ? `${window.location.origin.replace(/\/+$/, "")}/api`
    : "http://localhost:8000/api";

const API_BASE = envBase ?? fallbackBase;

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10_000,
  headers: {
    "Content-Type": "application/json"
  }
});

export interface LottoFrequencyItem {
  num: number;
  count: number;
}

export interface LottoStats {
  frequency: LottoFrequencyItem[];
  recent10: LottoFrequencyItem[];
  evenOddRatio: {
    even: number;
    odd: number;
  };
  latest: {
    draw: number;
    date: string;
    numbers: number[];
    bonus: number;
  } | null;
}

export interface RankedPrediction {
  id: string;
  numbers: number[];
  confidence: number;
  rationale: string;
}

export interface PredictResponse {
  recommendations: RankedPrediction[];
  latest: LottoStats["latest"];
}

export async function fetchStats(): Promise<LottoStats> {
  const { data } = await api.get<LottoStats>("/api/stats");
  return data;
}

export async function fetchPrediction(): Promise<PredictResponse> {
  const { data } = await api.get<PredictResponse>("/api/predict");
  return data;
}

export async function triggerUpdate(): Promise<{ updated: number; total: number }> {
  const { data } = await api.post<{ updated: number; total: number }>("/api/update");
  return data;
}

export { API_BASE };
