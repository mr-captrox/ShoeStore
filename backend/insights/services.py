from __future__ import annotations

from dataclasses import asdict, dataclass
from datetime import date, datetime, time, timedelta
from decimal import Decimal

from django.conf import settings
from django.db.models import Count, Sum
from django.utils import timezone

from catalog.models import Product
from orders.models import Order, OrderItem

from .models import DailyDigest

TWO_DP = Decimal("0.01")


@dataclass(frozen=True)
class DigestFigures:
    day: date
    orders_count: int
    cancelled_count: int
    units_sold: int
    revenue: Decimal
    average_order_value: Decimal
    top_products: list[dict]
    low_stock: list[dict]
    status_breakdown: dict[str, int]
    low_stock_threshold: int

    def as_dict(self) -> dict:
        data = asdict(self)
        data["day"] = self.day.isoformat()
        data["revenue"] = str(self.revenue)
        data["average_order_value"] = str(self.average_order_value)
        return data


def local_day_bounds(day: date) -> tuple[datetime, datetime]:
    tz = timezone.get_current_timezone()
    start = timezone.make_aware(datetime.combine(day, time.min), tz)
    end = timezone.make_aware(datetime.combine(day + timedelta(days=1), time.min), tz)
    return start, end


def fmt_taka(amt: Decimal) -> str:
    return f"{settings.CURRENCY_SYMBOL}{amt:,.2f}"


def _plural(n: int, word: str) -> str:
    return word if n == 1 else f"{word}s"


def collect_figures(day: date, *, threshold: int | None = None, top_n: int = 5) -> DigestFigures:
    limit = settings.LOW_STOCK_THRESHOLD if threshold is None else threshold
    start, end = local_day_bounds(day)
    orders = Order.objects.filter(created_at__gte=start, created_at__lt=end)
    live = orders.exclude(status=Order.Status.CANCELLED)

    counts = dict(orders.order_by().values_list("status").annotate(total=Count("id")))
    breakdown = {s: int(counts.get(s, 0)) for s in Order.Status.values}

    order_n = live.count()
    cancel_n = int(counts.get(Order.Status.CANCELLED, 0))
    rev = (live.aggregate(total=Sum("total"))["total"] or Decimal("0.00")).quantize(TWO_DP)
    avg = (rev / order_n).quantize(TWO_DP) if order_n else Decimal("0.00")
    units = int(
        OrderItem.objects.filter(order__in=live).aggregate(units=Sum("quantity"))["units"] or 0
    )

    top_rows = (
        OrderItem.objects.filter(order__in=live)
        .order_by()
        .values("product_id", "product_name")
        .annotate(quantity=Sum("quantity"), revenue=Sum("line_total"))
        .order_by("-quantity", "-revenue", "product_name")[:top_n]
    )
    top = [
        {
            "product_id": r["product_id"],
            "name": r["product_name"],
            "quantity": int(r["quantity"]),
            "revenue": str((r["revenue"] or Decimal("0.00")).quantize(TWO_DP)),
        }
        for r in top_rows
    ]

    low = [
        {"product_id": r["id"], "name": r["name"], "slug": r["slug"], "stock": r["stock"]}
        for r in Product.objects.filter(is_active=True, stock__lte=limit)
        .order_by("stock", "name", "id")
        .values("id", "name", "slug", "stock")
    ]

    return DigestFigures(
        day=day,
        orders_count=order_n,
        cancelled_count=cancel_n,
        units_sold=units,
        revenue=rev,
        average_order_value=avg,
        top_products=top,
        low_stock=low,
        status_breakdown=breakdown,
        low_stock_threshold=limit,
    )


def render_template(fig: DigestFigures) -> str:
    label = f"{fig.day:%A}, {fig.day.day} {fig.day:%B %Y}"
    if fig.orders_count == 0:
        parts = [
            f"On {label}, ShoeStore recorded no orders and {fmt_taka(Decimal('0.00'))} in revenue."
        ]
    else:
        parts = [
            f"On {label}, ShoeStore received {fig.orders_count} "
            f"{_plural(fig.orders_count, 'order')} worth {fmt_taka(fig.revenue)} "
            f"(average {fmt_taka(fig.average_order_value)}), selling "
            f"{fig.units_sold} {_plural(fig.units_sold, 'unit')}."
        ]

    if fig.cancelled_count:
        verb = "was" if fig.cancelled_count == 1 else "were"
        parts.append(
            f"{fig.cancelled_count} {_plural(fig.cancelled_count, 'order')} {verb} "
            "cancelled and excluded from revenue."
        )

    if fig.top_products:
        best = ", ".join(
            f"{it['name']} ({it['quantity']} sold, {fmt_taka(Decimal(it['revenue']))})"
            for it in fig.top_products
        )
        parts.append(f"Best sellers: {best}.")

    if any(fig.status_breakdown.values()):
        by_status = ", ".join(f"{s} {n}" for s, n in fig.status_breakdown.items() if n)
        parts.append(f"Orders by status: {by_status}.")

    if fig.low_stock:
        items = ", ".join(f"{it['name']} ({it['stock']} left)" for it in fig.low_stock)
        parts.append(
            f"Low stock ({fig.low_stock_threshold} or fewer left): {items}. "
            "Restock these before they sell out."
        )
    else:
        parts.append(
            f"No active products are low on stock (threshold: {fig.low_stock_threshold} or fewer)."
        )

    return " ".join(parts)


def default_digest_day() -> date:
    return timezone.localdate() - timedelta(days=1)


def generate_digest(day: date | None = None) -> DailyDigest:
    target = day or default_digest_day()
    fig = collect_figures(target)
    digest, _ = DailyDigest.objects.update_or_create(
        day=target,
        defaults={
            "orders_count": fig.orders_count,
            "cancelled_count": fig.cancelled_count,
            "units_sold": fig.units_sold,
            "revenue": fig.revenue,
            "average_order_value": fig.average_order_value,
            "top_products": fig.top_products,
            "low_stock": fig.low_stock,
            "status_breakdown": fig.status_breakdown,
            "summary": render_template(fig),
            "generated_at": timezone.now(),
        },
    )
    return digest
