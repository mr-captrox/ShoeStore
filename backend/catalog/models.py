import uuid
from decimal import Decimal
from pathlib import Path

from django.contrib.postgres.fields import ArrayField
from django.core.validators import MinValueValidator
from django.db import models

from core.utils import unique_slug


def _upload_path(folder: str, name: str) -> str:
    ext = Path(name).suffix.lower() or ".jpg"
    return f"products/{folder}/{uuid.uuid4().hex[:12]}{ext}"


def primary_image_path(obj, name):
    return _upload_path(obj.slug or "product", name)


def gallery_image_path(obj, name):
    return _upload_path(obj.product.slug or "product", name)


class Category(models.Model):
    name = models.CharField(max_length=60, unique=True)
    slug = models.SlugField(max_length=80, unique=True, blank=True)

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "categories"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(self, self.name)
        super().save(*args, **kwargs)


class Product(models.Model):
    category = models.ForeignKey(Category, related_name="products", on_delete=models.PROTECT)
    name = models.CharField(max_length=140)
    slug = models.SlugField(max_length=160, unique=True, blank=True)
    description = models.TextField()
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("1.00"))],
    )
    sizes = ArrayField(
        models.PositiveSmallIntegerField(),
        default=list,
        blank=True,
        help_text="Available EU sizes. Leave empty for one-size items.",
    )
    features = ArrayField(
        models.CharField(max_length=160),
        default=list,
        blank=True,
        help_text="Short selling points shown on the product page.",
    )
    stock = models.PositiveIntegerField(default=0)
    image = models.ImageField(upload_to=primary_image_path)
    is_active = models.BooleanField(
        default=True,
        help_text="Inactive products stay in the database but disappear from the shop.",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["id"]
        indexes = [
            models.Index(
                fields=["is_active", "category", "price"],
                name="product_active_cat_price",
            ),
        ]
        constraints = [
            models.CheckConstraint(condition=models.Q(price__gt=0), name="product_price_positive"),
            models.CheckConstraint(
                condition=models.Q(stock__gte=0), name="product_stock_non_negative"
            ),
        ]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(self, self.name, max_len=160)
        super().save(*args, **kwargs)


class ProductImage(models.Model):
    product = models.ForeignKey(Product, related_name="gallery", on_delete=models.CASCADE)
    image = models.ImageField(upload_to=gallery_image_path)
    alt_text = models.CharField(max_length=200, blank=True)
    position = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["position", "id"]

    def __str__(self):
        return f"{self.product.name} — photo {self.position + 1}"
