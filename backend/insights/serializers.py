from rest_framework import serializers

from .models import DailyDigest


class DailyDigestSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyDigest
        fields = [
            "day",
            "orders_count",
            "cancelled_count",
            "units_sold",
            "revenue",
            "average_order_value",
            "top_products",
            "low_stock",
            "status_breakdown",
            "summary",
            "generated_at",
        ]
        read_only_fields = fields
