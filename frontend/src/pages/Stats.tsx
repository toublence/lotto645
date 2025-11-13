import { AlertTriangle } from "lucide-react";
import { LottoStats } from "../components/LottoStats";
import { Card, CardContent } from "../components/ui/card";
import type { LottoState } from "../hooks/useLotto";

interface StatsProps {
  lotto: LottoState;
}

export default function Stats({ lotto }: StatsProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">
          통계 대시보드
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          전체 및 최근 회차 데이터를 기반으로 한 번호 빈도와 홀짝 비율을 확인하세요.
        </p>
      </div>

      <Card className="border-emerald-200/70 bg-emerald-50/80 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-100">
        <CardContent className="flex items-center gap-3 p-5">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <p>
            통계 정보는 과거 데이터를 기반으로 제공되며 실제 당첨 결과를 보장하지 않습니다.
            투자 판단의 책임은 본인에게 있습니다.
          </p>
        </CardContent>
      </Card>

      <LottoStats stats={lotto.stats} loading={lotto.loading} />
    </div>
  );
}
