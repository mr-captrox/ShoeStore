from django.db.models.signals import post_delete, pre_save
from django.dispatch import receiver

from .models import Product, ProductImage


def _drop_old_file(model, obj) -> None:
    if not obj.pk:
        return
    prev = model.objects.filter(pk=obj.pk).only("image").first()
    if prev and prev.image and prev.image.name != obj.image.name:
        prev.image.delete(save=False)


@receiver(pre_save, sender=Product)
def clean_primary_image(sender, instance, **kwargs):
    _drop_old_file(Product, instance)


@receiver(pre_save, sender=ProductImage)
def clean_gallery_image(sender, instance, **kwargs):
    _drop_old_file(ProductImage, instance)


@receiver(post_delete, sender=Product)
def drop_primary_image(sender, instance, **kwargs):
    if instance.image:
        instance.image.delete(save=False)


@receiver(post_delete, sender=ProductImage)
def drop_gallery_image(sender, instance, **kwargs):
    if instance.image:
        instance.image.delete(save=False)
