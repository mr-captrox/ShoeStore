from django.utils.text import slugify


def unique_slug(obj, val: str, *, slug_field: str = "slug", max_len: int = 80) -> str:
    base = slugify(val)[:max_len].strip("-") or "item"
    model = type(obj)

    if not model._default_manager.filter(**{slug_field: base}).exclude(pk=obj.pk).exists():
        return base

    head = slugify(val.split()[0])[:max_len].strip("-") or "item"
    n = 2
    while model._default_manager.filter(**{slug_field: f"{head}-{n}"}).exclude(pk=obj.pk).exists():
        n += 1

    return f"{head}-{n}"
