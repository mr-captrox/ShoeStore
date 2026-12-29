from django.db import models
from django.utils import timezone


class DailyDigest(models.Model):
    day = models.DateField(unique=True)
    orders_count = models.PositiveIntegerField(default=0)
    cancelled_count = models.PositiveIntegerField(default=0)
    units_sold = models.PositiveIntegerField(default=0)
    revenue = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    average_order_value = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    top_products = models.JSONField(default=list, blank=True)
    low_stock = models.JSONField(default=list, blank=True)
    status_breakdown = models.JSONField(default=dict, blank=True)
    summary = models.TextField()
    generated_at = models.DateTimeField(default=timezone.now)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-day"]
        indexes = [models.Index(fields=["-day"], name="digest_day_desc")]

    def __str__(self):
        return f"Daily digest — {self.day}"
