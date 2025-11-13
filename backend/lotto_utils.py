from __future__ import annotations

import asyncio
import json
import random
import os
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import httpx

LOTTO_URL = (
    "https://www.dhlottery.co.kr/common.do?method=getLottoNumber&drwNo={draw_no}"
)
DATA_FILE = Path(
    os.getenv("LOTTO_DATA_FILE", Path(__file__).with_name("lotto.json"))
).resolve()
MAX_NUMBER = 45
PICKS_PER_DRAW = 6
RECENT_WINDOW = 50

update_lock = asyncio.Lock()


@dataclass
class LottoDraw:
    draw: int
    date: str
    numbers: List[int]
    bonus: int

    @classmethod
    def from_api(cls, payload: Dict[str, Any]) -> "LottoDraw":
        numbers = [
            payload.get(f"drwtNo{i}", 0) for i in range(1, PICKS_PER_DRAW + 1)
        ]
        numbers = [n for n in numbers if isinstance(n, int) and n > 0]
        return cls(
            draw=int(payload["drwNo"]),
            date=str(payload.get("drwNoDate", "")),
            numbers=numbers,
            bonus=int(payload.get("bnusNo", 0)),
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            "draw": self.draw,
            "date": self.date,
            "numbers": self.numbers,
            "bonus": self.bonus,
        }


def _ensure_data_file() -> None:
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    if not DATA_FILE.exists():
        DATA_FILE.write_text("[]", encoding="utf-8")


def load_draws() -> List[LottoDraw]:
    _ensure_data_file()
    try:
        raw_data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        raw_data = []
    draws = [
        LottoDraw(
            draw=int(item["draw"]),
            date=str(item.get("date", "")),
            numbers=list(item.get("numbers", [])),
            bonus=int(item.get("bonus", 0)),
        )
        for item in raw_data
        if "draw" in item and item.get("numbers")
    ]
    draws.sort(key=lambda d: d.draw)
    return draws


def save_draws(draws: List[LottoDraw]) -> None:
    DATA_FILE.write_text(
        json.dumps([draw.to_dict() for draw in draws], indent=2),
        encoding="utf-8",
    )


async def _fetch_draw(draw_no: int, client: httpx.AsyncClient) -> Optional[LottoDraw]:
    response = await client.get(LOTTO_URL.format(draw_no=draw_no), timeout=10.0)
    response.raise_for_status()
    payload = response.json()
    if payload.get("returnValue") != "success":
        return None
    return LottoDraw.from_api(payload)


async def update_draws() -> Tuple[int, List[LottoDraw]]:
    async with update_lock:
        draws = load_draws()
        existing = {draw.draw: draw for draw in draws}
        next_draw = max(existing.keys(), default=0) + 1
        added = 0

        async with httpx.AsyncClient() as client:
            while True:
                draw = await _fetch_draw(next_draw, client)
                if not draw:
                    break
                existing[draw.draw] = draw
                next_draw += 1
                added += 1

        if added:
            draws = sorted(existing.values(), key=lambda d: d.draw)
            save_draws(draws)

        return added, draws


def _frequency(draws: List[LottoDraw], window: Optional[int] = None) -> Dict[int, int]:
    counts = {num: 0 for num in range(1, MAX_NUMBER + 1)}
    relevant = draws[-window:] if window else draws
    for draw in relevant:
        for num in draw.numbers:
            if num in counts:
                counts[num] += 1
    return counts


def get_statistics(draws: List[LottoDraw]) -> Dict[str, Any]:
    if not draws:
        return {
            "frequency": [],
            "recent10": [],
            "evenOddRatio": {"even": 0.0, "odd": 0.0},
            "latest": None,
        }

    total_draws = len(draws)
    overall_counts = _frequency(draws)
    recent_counts = _frequency(draws, window=min(10, total_draws))

    total_even = 0
    total_odd = 0
    for draw in draws:
        even = sum(1 for num in draw.numbers if num % 2 == 0)
        total_even += even
        total_odd += PICKS_PER_DRAW - even

    even_ratio = round(total_even / total_draws, 2)
    odd_ratio = round(total_odd / total_draws, 2)

    frequency = [
        {"num": num, "count": overall_counts[num]}
        for num in range(1, MAX_NUMBER + 1)
    ]
    frequency.sort(key=lambda item: (-item["count"], item["num"]))

    recent10 = [
        {"num": num, "count": recent_counts[num]}
        for num in range(1, MAX_NUMBER + 1)
        if recent_counts[num] > 0
    ]
    recent10.sort(key=lambda item: (-item["count"], item["num"]))

    latest = draws[-1].to_dict() if draws else None

    return {
        "frequency": frequency,
        "recent10": recent10,
        "evenOddRatio": {"even": even_ratio, "odd": odd_ratio},
        "latest": latest,
    }


def _recency_multiplier(index: int, total: int) -> float:
    if total <= 1:
        return 1.5
    progress = index / (total - 1)
    return 1.0 + progress * 0.5


def predict_numbers(draws: List[LottoDraw]) -> List[int]:
    if not draws:
        return []

    recent_draws = draws[-RECENT_WINDOW:]
    weights = {num: 0.5 for num in range(1, MAX_NUMBER + 1)}

    for idx, draw in enumerate(recent_draws):
        multiplier = _recency_multiplier(idx, len(recent_draws))
        for num in draw.numbers:
            weights[num] += 1.0 * multiplier

    selected: List[int] = []
    available = weights.copy()
    rng = random.SystemRandom()

    for _ in range(PICKS_PER_DRAW):
        total_weight = sum(available.values())
        if total_weight <= 0:
            break

        threshold = rng.uniform(0, total_weight)
        cumulative = 0.0
        chosen = None
        for num, weight in available.items():
            cumulative += weight
            if threshold <= cumulative:
                chosen = num
                break

        if chosen is None:
            break

        selected.append(chosen)
        available[chosen] = 0.0

    if len(selected) < PICKS_PER_DRAW:
        missing = [n for n in range(1, MAX_NUMBER + 1) if n not in selected]
        selected.extend(rng.sample(missing, PICKS_PER_DRAW - len(selected)))

    return sorted(selected)


def get_latest_draw(draws: List[LottoDraw]) -> Optional[Dict[str, Any]]:
    if not draws:
        return None
    return draws[-1].to_dict()
