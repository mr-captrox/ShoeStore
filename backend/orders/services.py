import secrets
from collections import defaultdict
from dataclasses import dataclass
from decimal import Decimal

from django.conf import settings
from django.db import transaction
from django.db.models import F
from django.utils import timezone

from catalog.models import Product

from .models import Order, OrderEvent, OrderItem


class OrderError(Exception):
    def __init__(self, detail: dict):
        super().__init__(str(detail))
        self.detail = detail


@dataclass(frozen=True)
class OrderLine:
    product_id: int
    size: int | None
    quantity: int


def _real_actor(actor):
    return actor if actor is not None and getattr(actor, "is_authenticated", False) else None


def record_order_event(
    order: Order,
    *,
    kind: str,
    actor=None,
    from_status: str = "",
    to_status: str = "",
    note: str = "",
) -> OrderEvent:
    return OrderEvent.objects.create(
        order=order,
        kind=kind,
        actor=_real_actor(actor),
        from_status=from_status,
        to_status=to_status,
        note=note,
    )


def create_order(
    *,
    lines: list[OrderLine],
    full_name: str,
    email: str,
    phone: str,
    address: str,
    note: str = "",
) -> Order:
    if not lines:
        raise OrderError({"items": ["Your cart is empty."]})
    if len(lines) > settings.ORDER_MAX_LINES:
        raise OrderError({"items": ["Your cart has too many different items for one order."]})

    req: dict[tuple[int, int | None], int] = defaultdict(int)
    for ln in lines:
        req[(ln.product_id, ln.size)] += ln.quantity

    qty_map: dict[int, int] = defaultdict(int)
    for (pid, _), qty in req.items():
        qty_map[pid] += qty

    with transaction.atomic():
        prods = {p.pk: p for p in Product.objects.select_for_update().filter(pk__in=qty_map.keys())}

        sub = Decimal("0.00")
        items: list[OrderItem] = []

        rows = sorted(req.items(), key=lambda r: (r[0][0], -1 if r[0][1] is None else r[0][1]))
        for (pid, size), qty in rows:
            p = prods.get(pid)
            if p is None or not p.is_active:
                raise OrderError(
                    {"items": ["One of the products in your cart is no longer available."]}
                )
            if qty > settings.ORDER_MAX_QUANTITY:
                raise OrderError(
                    {
                        "items": [
                            f"You can order at most {settings.ORDER_MAX_QUANTITY} pairs "
                            f"per size of {p.name}."
                        ]
                    }
                )
            if p.sizes:
                if size is None:
                    raise OrderError({"items": [f"Choose a size for {p.name}."]})
                if size not in p.sizes:
                    raise OrderError({"items": [f"Size {size} is not available for {p.name}."]})
            elif size is not None:
                raise OrderError({"items": [f"{p.name} does not come in sizes."]})

            unit = p.price
            line_tot = (unit * qty).quantize(Decimal("0.01"))
            sub += line_tot
            items.append(
                OrderItem(
                    product=p,
                    product_name=p.name,
                    size=size,
                    unit_price=unit,
                    quantity=qty,
                    line_total=line_tot,
                )
            )

        for pid, qty in qty_map.items():
            p = prods[pid]
            if p.stock < qty:
                raise OrderError(
                    {"items": [f"Only {p.stock} left of {p.name}. Adjust your cart to continue."]}
                )

        fee = Decimal("0.00") if sub >= settings.FREE_DELIVERY_THRESHOLD else settings.DELIVERY_FEE
        total = sub + fee

        order = Order.objects.create(
            order_number=_new_order_no(),
            full_name=full_name,
            email=email,
            phone=phone,
            address=address,
            note=note,
            subtotal=sub,
            delivery_fee=fee,
            total=total,
        )
        for it in items:
            it.order = order
        OrderItem.objects.bulk_create(items)

        for pid, qty in qty_map.items():
            Product.objects.filter(pk=pid).update(stock=F("stock") - qty)

        record_order_event(
            order,
            kind=OrderEvent.Kind.CREATED,
            to_status=order.status,
            note="Order placed at checkout.",
        )

    return order


def cancel_order(order: Order, *, actor=None) -> Order:
    actor = _real_actor(actor)
    with transaction.atomic():
        locked = Order.objects.select_for_update().get(pk=order.pk)
        if locked.status == Order.Status.CANCELLED and locked.stock_restored:
            return locked

        prev = locked.status
        locked.status = Order.Status.CANCELLED
        fields = ["status", "updated_at"]
        if actor is not None:
            locked.updated_by = actor
            fields.append("updated_by")
        locked.save(update_fields=fields)
        _restock(locked)
        record_order_event(
            locked,
            kind=OrderEvent.Kind.CANCELLED,
            actor=actor,
            from_status=prev,
            to_status=Order.Status.CANCELLED,
            note="Stock returned to the catalogue.",
        )
        return locked


def _restock(order: Order) -> None:
    if order.stock_restored:
        return
    for it in order.items.all():
        if it.product_id is not None:
            Product.objects.filter(pk=it.product_id).update(stock=F("stock") + it.quantity)
    order.stock_restored = True
    order.save(update_fields=["stock_restored", "updated_at"])


def _new_order_no() -> str:
    day = timezone.localdate().strftime("%y%m%d")
    return f"SS-{day}-{secrets.token_hex(3).upper()}"
