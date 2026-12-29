from django.contrib import admin, messages
from django.db import transaction
from django.utils import timezone

from .models import Order, OrderEvent, OrderItem
from .services import cancel_order, record_order_event


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    fields = ["product", "product_name", "size", "unit_price", "quantity", "line_total"]
    readonly_fields = fields

    def has_add_permission(self, request, obj=None):
        return False


class OrderEventInline(admin.TabularInline):
    model = OrderEvent
    extra = 0
    can_delete = False
    fields = ["created_at", "kind", "from_status", "to_status", "actor", "note"]
    readonly_fields = fields

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["order_number", "full_name", "phone", "status", "total", "created_at"]
    list_filter = ["status", "created_at"]
    search_fields = ["order_number", "full_name", "email", "phone"]
    readonly_fields = [
        "order_number",
        "subtotal",
        "delivery_fee",
        "total",
        "updated_by",
        "created_at",
        "updated_at",
    ]
    inlines = [OrderItemInline, OrderEventInline]
    fieldsets = [
        ("Order", {"fields": ["order_number", "status", "updated_by", "created_at", "updated_at"]}),
        ("Customer", {"fields": ["full_name", "email", "phone", "address", "note"]}),
        ("Totals", {"fields": ["subtotal", "delivery_fee", "total"]}),
    ]
    actions = [
        "mark_confirmed",
        "mark_processing",
        "mark_shipped",
        "mark_delivered",
        "cancel_selected",
    ]

    def has_add_permission(self, request):
        return False

    def get_readonly_fields(self, request, obj=None):
        ro = list(super().get_readonly_fields(request, obj))
        if obj and obj.status == Order.Status.CANCELLED:
            ro.append("status")
        return ro

    def save_model(self, request, obj, form, change):
        if not change:
            super().save_model(request, obj, form, change)
            return

        prev = Order.objects.get(pk=obj.pk).status
        other = [f for f in form.changed_data if f != "status"]
        cancelling = obj.status == Order.Status.CANCELLED and prev != Order.Status.CANCELLED

        if cancelling:
            obj.status = prev
            if form.changed_data:
                obj.updated_by = request.user
            super().save_model(request, obj, form, change)
            res = cancel_order(obj, actor=request.user)
            obj.status = res.status
            obj.stock_restored = res.stock_restored
            obj.updated_by = res.updated_by
            obj.updated_at = res.updated_at
            if other:
                record_order_event(
                    obj,
                    kind=OrderEvent.Kind.UPDATED,
                    actor=request.user,
                    note=f"Fields: {', '.join(sorted(other))}.",
                )
            self.message_user(
                request, "Order cancelled — stock returned to the catalogue.", messages.INFO
            )
            return

        if form.changed_data:
            obj.updated_by = request.user
        super().save_model(request, obj, form, change)
        if prev != obj.status:
            record_order_event(
                obj,
                kind=OrderEvent.Kind.STATUS_CHANGED,
                actor=request.user,
                from_status=prev,
                to_status=obj.status,
                note="Updated in Django admin.",
            )
        if other:
            record_order_event(
                obj,
                kind=OrderEvent.Kind.UPDATED,
                actor=request.user,
                note=f"Fields: {', '.join(sorted(other))}.",
            )

    def _advance(self, request, qs, status):
        allowed = [s for s in Order.Status.values if s not in (Order.Status.CANCELLED, status)]
        n = 0
        with transaction.atomic():
            for order in qs.filter(status__in=allowed):
                prev = order.status
                order.status = status
                order.updated_by = request.user
                order.updated_at = timezone.now()
                order.save(update_fields=["status", "updated_by", "updated_at"])
                record_order_event(
                    order,
                    kind=OrderEvent.Kind.STATUS_CHANGED,
                    actor=request.user,
                    from_status=prev,
                    to_status=status,
                    note="Bulk action in Django admin.",
                )
                n += 1
        label = Order.Status(status).label.lower()
        self.message_user(request, f"{n} order(s) marked as {label}.")

    @admin.action(description="Mark selected orders as confirmed")
    def mark_confirmed(self, request, qs):
        self._advance(request, qs, Order.Status.CONFIRMED)

    @admin.action(description="Mark selected orders as processing")
    def mark_processing(self, request, qs):
        self._advance(request, qs, Order.Status.PROCESSING)

    @admin.action(description="Mark selected orders as shipped")
    def mark_shipped(self, request, qs):
        self._advance(request, qs, Order.Status.SHIPPED)

    @admin.action(description="Mark selected orders as delivered")
    def mark_delivered(self, request, qs):
        self._advance(request, qs, Order.Status.DELIVERED)

    @admin.action(description="Cancel selected orders and restore stock")
    def cancel_selected(self, request, qs):
        n = 0
        for order in qs.exclude(status=Order.Status.CANCELLED):
            cancel_order(order, actor=request.user)
            n += 1
        if n:
            self.message_user(request, f"{n} order(s) cancelled — stock returned to the catalogue.")
        else:
            self.message_user(request, "The selected orders were already cancelled.")


@admin.register(OrderEvent)
class OrderEventAdmin(admin.ModelAdmin):
    list_display = ["created_at", "order", "kind", "from_status", "to_status", "actor"]
    list_filter = ["kind", "created_at"]
    search_fields = ["order__order_number", "note", "actor__email"]
    readonly_fields = ["created_at", "order", "kind", "from_status", "to_status", "actor", "note"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
