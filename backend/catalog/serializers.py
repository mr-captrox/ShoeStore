from decimal import Decimal

from rest_framework import serializers

from .models import Category, Product, ProductImage


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "product_count"]


class ProductImageSerializer(serializers.ModelSerializer):
    url = serializers.ImageField(source="image", read_only=True)

    class Meta:
        model = ProductImage
        fields = ["id", "url", "alt_text", "position"]


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    image = serializers.ImageField(read_only=True)
    images = serializers.SerializerMethodField()
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "slug",
            "name",
            "category",
            "description",
            "price",
            "sizes",
            "features",
            "stock",
            "in_stock",
            "is_active",
            "image",
            "images",
            "created_at",
            "updated_at",
        ]

    def get_in_stock(self, obj) -> bool:
        return obj.stock > 0

    def get_images(self, obj) -> list[str]:
        req = self.context.get("request")

        def abs_url(url: str) -> str:
            return req.build_absolute_uri(url) if req else url

        urls = [abs_url(obj.image.url)] if obj.image else []
        urls.extend(abs_url(img.image.url) for img in obj.gallery.all() if img.image)
        return urls


class ProductWriteSerializer(serializers.ModelSerializer):
    category = serializers.SlugRelatedField(slug_field="slug", queryset=Category.objects.all())
    name = serializers.CharField(max_length=140, min_length=2)
    description = serializers.CharField(min_length=10)
    price = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal("1.00"))
    stock = serializers.IntegerField(min_value=0, max_value=100_000)
    sizes = serializers.ListField(
        child=serializers.IntegerField(min_value=20, max_value=60),
        allow_empty=True,
        max_length=20,
        required=False,
    )
    features = serializers.ListField(
        child=serializers.CharField(max_length=160),
        allow_empty=True,
        max_length=20,
        required=False,
    )

    class Meta:
        model = Product
        fields = [
            "name",
            "category",
            "description",
            "price",
            "sizes",
            "features",
            "stock",
            "is_active",
            "image",
        ]

    def validate_sizes(self, val):
        if len(set(val)) != len(val):
            raise serializers.ValidationError("Sizes must not repeat.")
        return sorted(val)

    def to_representation(self, obj):
        return ProductSerializer(obj, context=self.context).to_representation(obj)
