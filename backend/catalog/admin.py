from django.contrib import admin
from django.db.models import Count

from .models import Category, Product, ProductImage


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "product_total"]
    search_fields = ["name"]
    readonly_fields = ["slug"]

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(_product_total=Count("products"))

    @admin.display(description="Products", ordering="_product_total")
    def product_total(self, obj):
        return obj._product_total


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1
    fields = ["image", "alt_text", "position"]


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "category", "price", "stock", "is_active", "updated_at"]
    list_filter = ["is_active", "category"]
    list_editable = ["price", "stock", "is_active"]
    list_select_related = ["category"]
    search_fields = ["name", "description"]
    readonly_fields = ["slug", "created_at", "updated_at"]
    inlines = [ProductImageInline]
    save_on_top = True
    fieldsets = [
        (None, {"fields": ["name", "slug", "category", "description", "is_active"]}),
        ("Pricing and stock", {"fields": ["price", "stock"]}),
        ("Details", {"fields": ["sizes", "features"]}),
        ("Photos", {"fields": ["image"], "description": "The main photo shown in listings."}),
        ("Timestamps", {"fields": ["created_at", "updated_at"]}),
    ]
