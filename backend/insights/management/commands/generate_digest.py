from datetime import date

from django.core.management.base import BaseCommand

from insights.services import default_digest_day, generate_digest


class Command(BaseCommand):
    help = "Generate or refresh the daily operations digest for a given day (default: yesterday)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--day",
            type=date.fromisoformat,
            default=None,
            help="Target date in YYYY-MM-DD format (defaults to yesterday in Asia/Dhaka).",
        )

    def handle(self, *args, **options):
        target = options["day"] or default_digest_day()
        digest = generate_digest(target)
        self.stdout.write(
            self.style.SUCCESS(
                f"Digest for {digest.day:%Y-%m-%d}: "
                f"{digest.orders_count} orders, ৳{digest.revenue} revenue."
            )
        )
