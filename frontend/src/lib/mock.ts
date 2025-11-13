import type { LottoStats, PredictResponse, RankedPrediction } from "./api";

const mockRecommendations: RankedPrediction[] = [
  {
    id: "rank-1",
    numbers: [3, 11, 17, 24, 32, 41],
    confidence: 87,
    rationale: "최근 10회 중 4회 등장한 핵심 번호 기반 조합"
  },
  {
    id: "rank-2",
    numbers: [5, 14, 19, 26, 33, 44],
    confidence: 78,
    rationale: "짝/홀 3:3 균형과 장기 미출현 번호 조합"
  },
  {
    id: "rank-3",
    numbers: [2, 8, 21, 27, 35, 38],
    confidence: 72,
    rationale: "최근 4주간 꾸준히 등장한 중간 구간 번호 중심"
  },
  {
    id: "rank-4",
    numbers: [7, 15, 20, 28, 36, 42],
    confidence: 65,
    rationale: "보너스 빈도 높은 번호를 포함한 변칙 조합"
  },
  {
    id: "rank-5",
    numbers: [1, 9, 16, 25, 31, 45],
    confidence: 60,
    rationale: "저번호-고번호 균형이 좋은 전통 강세 조합"
  }
];

const mockNumbers = mockRecommendations[0].numbers;

export const mockStats: LottoStats = {
  frequency: Array.from({ length: 15 }).map((_, idx) => ({
    num: idx + 1,
    count: Math.max(3, 15 - idx)
  })),
  recent10: [
    { num: 3, count: 4 },
    { num: 17, count: 3 },
    { num: 24, count: 3 },
    { num: 11, count: 2 },
    { num: 32, count: 2 },
    { num: 41, count: 1 }
  ],
  evenOddRatio: { even: 2.8, odd: 3.2 },
  latest: {
    draw: 1123,
    date: "2025-10-04",
    numbers: mockNumbers,
    bonus: 22
  }
};

export const mockPrediction: PredictResponse = {
  recommendations: mockRecommendations,
  latest: mockStats.latest
};

export async function getMockStats(): Promise<LottoStats> {
  await delay();
  return mockStats;
}

export async function getMockPrediction(): Promise<PredictResponse> {
  await delay();
  return mockPrediction;
}

export async function runMockUpdate(): Promise<{ updated: number; total: number }> {
  await delay();
  return { updated: 0, total: 1123 };
}

async function delay(ms = 300): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}
