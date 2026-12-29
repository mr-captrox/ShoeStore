from datetime import date

from celery import shared_task

from .services import default_digest_day, generate_digest


@shared_task(name="insights.tasks.generate_daily_digest")
def generate_daily_digest(day: str | None = None) -> dict:
    target = date.fromisoformat(day) if day else default_digest_day()
    d = generate_digest(target)
    return {
        "day": d.day.isoformat(),
        "orders_count": d.orders_count,
        "revenue": str(d.revenue),
    }
