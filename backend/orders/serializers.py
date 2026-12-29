import re

from django.conf import settings
from django.db import transaction
from rest_framework import serializers

from .models import Order, OrderEvent, OrderItem
from .services import OrderError, OrderLine, cancel_order, create_order, record_order_event

BD_MOBILE_RE = re.compile(r"^(?:\+?880|0)(1[3-9]\d{8})$")


class OrderItemInputSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(min_value=1)
    size = serializers.IntegerField(min_value=20, max_value=60, required=False, allow_null=True)
    quantity = serializers.IntegerField(min_value=1, max_value=settings.ORDER_MAX_QUANTITY)


class OrderCreateSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=120, min_length=2)
    email = serializers.EmailField(max_length=254)
    phone = serializers.CharField(max_length=20)
    address = serializers.CharField(min_length=10, max_length=500)
    note = serializers.CharField(max_length=500, required=False, allow_blank=True, default="")
    items = OrderItemInputSerializer(many=True, allow_empty=False)

    def validate_phone(self, val):
        raw = re.sub(r"[\s\-.]", "", val)
        m = BD_MOBILE_RE.match(raw)
        if not m:
            raise serializers.ValidationError(
                "Enter a valid Bangladeshi mobile number, e.g. 01712345678."
            )
        return "0" + m.group(1)

    def create(self, data):
        lines = [
            OrderLine(product_id=it["product_id"], size=it.get("size"), quantity=it["quantity"])
            for it in data["items"]
        ]
        try:
            return create_order(
                lines=lines,
                full_name=data["full_name"],
                email=data["email"],
                phone=data["phone"],
                address=data["address"],
                note=data.get("note", ""),
            )
        except OrderError as err:
            raise serializers.ValidationError(err.detail) from err

    def to_representation(self, obj):
        return OrderSerializer(obj, context=self.context).to_representation(obj)


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ["id", "product", "product_name", "size", "unit_price", "quantity", "line_total"]
        read_only_fields = fields


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    updated_by = serializers.EmailField(source="updated_by.email", read_only=True)

    class Meta:
        model = Order
        fields = [
            "order_number",
            "status",
            "full_name",
            "email",
            "phone",
            "address",
            "note",
            "subtotal",
            "delivery_fee",
            "total",
            "items",
            "created_at",
            "updated_at",
            "updated_by",
        ]
        read_only_fields = [
            "order_number",
            "subtotal",
            "delivery_fee",
            "total",
            "created_at",
            "updated_at",
            "updated_by",
        ]

    def validate_status(self, val):
        if (
            self.instance
            and self.instance.status == Order.Status.CANCELLED
            and val != Order.Status.CANCELLED
        ):
            raise serializers.ValidationError(
                "A cancelled order cannot be reopened. Place a new order instead."
            )
        return val

    def update(self, obj, data):
        actor = _actor(self)
        prev = obj.status
        nxt = data.pop("status", prev)
        changed = sorted(data)
        if not changed and nxt == prev:
            return obj

        with transaction.atomic():
            if actor is not None:
                obj.updated_by = actor
            order = super().update(obj, data) if changed else obj

            if nxt == Order.Status.CANCELLED and prev != Order.Status.CANCELLED:
                order = cancel_order(order, actor=actor)
                if changed:
                    _log_update(order, actor, changed)
            elif nxt != prev:
                order.status = nxt
                fields = ["status", "updated_at"]
                if actor is not None:
                    fields.append("updated_by")
                order.save(update_fields=fields)
                record_order_event(
                    order,
                    kind=OrderEvent.Kind.STATUS_CHANGED,
                    actor=actor,
                    from_status=prev,
                    to_status=nxt,
                    note="Updated via API.",
                )
                if changed:
                    _log_update(order, actor, changed)
            elif changed:
                _log_update(order, actor, changed)
        return order


def _actor(ser):
    req = ser.context.get("request")
    user = getattr(req, "user", None)
    return user if user is not None and getattr(user, "is_authenticated", False) else None


def _log_update(order: Order, actor, fields: list[str]) -> None:
    record_order_event(
        order,
        kind=OrderEvent.Kind.UPDATED,
        actor=actor,
        note=f"Fields: {', '.join(fields)}.",
    )
