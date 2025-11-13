from __future__ import annotations

from typing import Dict, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from zoneinfo import ZoneInfo

from lotto_utils import (
    get_latest_draw,
    get_statistics,
    load_draws,
    predict_numbers,
    update_draws,
)

SEOUL_TZ = ZoneInfo("Asia/Seoul")

app = FastAPI(
    title="Korean Lotto Predictor API",
    version="1.0.0",
    description="Predict lotto numbers using historical statistics.",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

scheduler: Optional[AsyncIOScheduler] = None


async def _scheduled_update() -> None:
    await update_draws()


@app.on_event("startup")
async def startup_event() -> None:
    load_draws()
    global scheduler
    scheduler = AsyncIOScheduler(timezone=SEOUL_TZ)
    scheduler.add_job(
        _scheduled_update,
        trigger=CronTrigger(day_of_week="sat", hour=23, minute=0, timezone=SEOUL_TZ),
        id="weekly-update",
        replace_existing=True,
    )
    scheduler.start()


@app.on_event("shutdown")
async def shutdown_event() -> None:
    if scheduler:
        scheduler.shutdown(wait=False)


@app.post("/api/update")
async def api_update() -> Dict[str, int]:
    updated, draws = await update_draws()
    return {"updated": updated, "total": len(draws)}


@app.get("/api/stats")
async def api_stats() -> Dict[str, object]:
    draws = load_draws()
    statistics = get_statistics(draws)
    statistics["latest"] = get_latest_draw(draws)
    return statistics


@app.get("/api/predict")
async def api_predict() -> Dict[str, object]:
    draws = load_draws()
    if not draws:
        raise HTTPException(status_code=503, detail="No lottery data available")

    numbers = predict_numbers(draws)
    latest = get_latest_draw(draws)

    return {"predicted": numbers, "latest": latest}


@app.get("/healthz")
async def healthcheck() -> Dict[str, str]:
    return {"status": "ok"}
