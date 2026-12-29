import json
from pathlib import Path

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.db import transaction

from catalog.models import Category, Product, ProductImage

FIXTURES = Path(__file__).resolve().parents[2] / "fixtures"
SEED_FILE = FIXTURES / "seed_products.json"
SEED_IMAGES = FIXTURES / "seed_images"


class Command(BaseCommand):
    help = "Load the starter catalogue from catalog/fixtures."

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Delete existing products and categories before seeding.",
        )

    @transaction.atomic
    def handle(self, *args, **opts):
        data = json.loads(SEED_FILE.read_text(encoding="utf-8"))

        if opts["reset"]:
            n, _ = Product.objects.all().delete()
            Category.objects.all().delete()
            self.stdout.write(self.style.WARNING(f"Cleared {n} catalogue rows."))

        cats = {}
        for row in data["categories"]:
            cat, _ = Category.objects.update_or_create(
                slug=row["slug"], defaults={"name": row["name"]}
            )
            cats[cat.slug] = cat

        added = 0
        for row in data["products"]:
            existing = Product.objects.filter(slug=row["slug"]).first()
            if existing:
                self._ensure_photos(existing, row)
                self.stdout.write(f"  = {row['name']} already exists")
                continue

            prod = Product.objects.create(
                slug=row["slug"],
                name=row["name"],
                category=cats[row["category"]],
                description=row["description"],
                price=row["price"],
                sizes=row["sizes"],
                features=row["features"],
                stock=row["stock"],
            )
            self._save_photos(prod, row)
            added += 1
            self.stdout.write(self.style.SUCCESS(f"  + {prod.name}"))

        total = Product.objects.count()
        self.stdout.write(self.style.SUCCESS(f"Catalogue ready: {added} added, {total} total."))

    def _save_photos(self, prod, row):
        src = SEED_IMAGES / row["slug"]
        for i, fname in enumerate(row["images"]):
            raw = ContentFile((src / fname).read_bytes(), name=fname)
            if i == 0:
                prod.image.save(fname, raw, save=True)
                continue

            img = ProductImage(product=prod, alt_text=row["image_alts"][i], position=i)
            img.image.save(fname, raw, save=True)

    def _ensure_photos(self, prod, row):
        src = SEED_IMAGES / row["slug"]
        gallery = {img.position: img for img in prod.gallery.all()}
        for i, fname in enumerate(row["images"]):
            fp = src / fname
            if not fp.exists():
                continue
            if i == 0:
                if prod.image and not prod.image.storage.exists(prod.image.name):
                    prod.image.storage.save(prod.image.name, ContentFile(fp.read_bytes()))
                continue
            img = gallery.get(i)
            if img and img.image and not img.image.storage.exists(img.image.name):
                img.image.storage.save(img.image.name, ContentFile(fp.read_bytes()))
