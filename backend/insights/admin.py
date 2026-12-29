from django.contrib import admin

from .models import DailyDigest


@admin.register(DailyDigest)
class DailyDigestAdmin(admin.ModelAdmin):
    list_display = [
        "day",
        "orders_count",
        "cancelled_count",
        "units_sold",
        "revenue",
        "average_order_value",
        "generated_at",
    ]
    list_filter = ["day"]
    search_fields = ["summary"]
    readonly_fields = [f.name for f in DailyDigest._meta.fields]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
