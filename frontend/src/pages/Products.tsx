import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react';
import type { Category, Product, ProductQuery } from '../types/api';
import { getCategories, getProducts } from '../api/client';
import { ProductGrid, ProductGridSkeleton } from '../components/ProductGrid';
import { Reveal } from '../components/Reveal';
import { DEFAULT_PAGE_SIZE } from '../lib/storeConfig';
import {
  ALERT_ERROR,
  BTN_PRIMARY,
  BTN_SECONDARY,
  CATEGORY_CHIP,
  CATEGORY_CHIP_ACTIVE,
  CONTAINER,
  EYEBROW,
  HERO_COMPACT,
  HERO_LEDE,
  HERO_TITLE,
  INPUT,
  SECTION,
} from '../lib/ui';

const SORT_OPTIONS = [
  { value: '', label: 'Curated order' },
  { value: 'price', label: 'Price: low to high' },
  { value: '-price', label: 'Price: high to low' },
  { value: 'name', label: 'Name: A to Z' },
  { value: '-created_at', label: 'Newest first' },
];

export function ProductsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const activeSearch = params.get('search')?.trim() ?? '';
  const activeCategory = params.get('category')?.trim() ?? '';
  const activeOrdering = params.get('ordering')?.trim() ?? '';

  const [categories, setCategories] = useState<Category[]>([]);
  const [result, setResult] = useState<{
    key: string;
    products: Product[];
    count: number;
    error: string | null;
  } | null>(null);
  const loading = result?.key !== location.search;
  const products = loading ? [] : (result?.products ?? []);
  const count = loading ? 0 : (result?.count ?? 0);
  const error = loading ? null : (result?.error ?? null);

  useEffect(() => {
    let cancelled = false;
    getCategories()
      .then((cats) => {
        if (!cancelled) setCategories(cats);
      })
      .catch(() => {
        setCategories([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const searchParams = new URLSearchParams(location.search);
    const query: ProductQuery = { page_size: DEFAULT_PAGE_SIZE, ordering: 'id' };
    const search = searchParams.get('search')?.trim();
    const category = searchParams.get('category')?.trim();
    const ordering = searchParams.get('ordering')?.trim();
    if (search) query.search = search;
    if (category) query.category = category;
    if (ordering && SORT_OPTIONS.some((option) => option.value === ordering)) {
      query.ordering = ordering;
    }

    getProducts(query)
      .then((data) => {
        if (cancelled) return;
        setResult({
          key: location.search,
          products: data.results,
          count: data.count,
          error: null,
        });
      })
      .catch(() => {
        if (cancelled) return;
        setResult({
          key: location.search,
          products: [],
          count: 0,
          error: 'Couldn’t load products. Please try again.',
        });
      });
    return () => {
      cancelled = true;
    };
  }, [location.search]);

  const buildProductsUrl = (nextSearch: string, nextCategory: string, nextOrdering: string) => {
    const next = new URLSearchParams();
    if (nextSearch) next.set('search', nextSearch);
    if (nextCategory) next.set('category', nextCategory);
    if (nextOrdering) next.set('ordering', nextOrdering);
    const qs = next.toString();
    return qs ? `/products?${qs}` : '/products';
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const search = String(data.get('search') ?? '').trim();
    navigate(buildProductsUrl(search, activeCategory, activeOrdering));
  };

  const activeSortLabel =
    SORT_OPTIONS.find((option) => option.value === activeOrdering)?.label ?? 'Curated order';
  const heading = activeCategory
    ? (categories.find((category) => category.slug === activeCategory)?.name ?? 'Products')
    : 'All products';

  return (
    <div>
      <section className={HERO_COMPACT}>
        <div className={CONTAINER}>
          <p className={EYEBROW}>Catalogue</p>
          <h1 className={HERO_TITLE}>{heading}</h1>
          <p className={HERO_LEDE}>
            Running shoes, loafers, boots and everyday pairs — chosen for comfort and built to
            last.
          </p>
        </div>
      </section>

      <section className={SECTION}>
        <div className={CONTAINER}>
          <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            <Link
              to={buildProductsUrl(activeSearch, '', activeOrdering)}
              className={activeCategory === '' ? CATEGORY_CHIP_ACTIVE : CATEGORY_CHIP}
            >
              All
            </Link>
            {categories.map((category) => (
              <Link
                key={category.slug}
                to={buildProductsUrl(activeSearch, category.slug, activeOrdering)}
                className={activeCategory === category.slug ? CATEGORY_CHIP_ACTIVE : CATEGORY_CHIP}
              >
                {category.name}
                <span
                  className={`text-[0.72rem] font-bold ${
                    activeCategory === category.slug ? 'text-white/80' : 'text-muted'
                  }`}
                >
                  {category.product_count}
                </span>
              </Link>
            ))}
          </div>

          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
            <form
              className="flex min-w-0 flex-1 flex-wrap gap-2 sm:max-w-[420px]"
              role="search"
              onSubmit={handleSearch}
            >
              <label className="sr-only" htmlFor="product-search">
                Search products
              </label>
              <div className="relative min-w-0 flex-1 basis-[220px]">
                <Search
                  size={17}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  key={activeSearch}
                  id="product-search"
                  name="search"
                  type="search"
                  className={`${INPUT} pl-10`}
                  defaultValue={activeSearch}
                  placeholder="Search shoes…"
                />
              </div>
              <button type="submit" className={BTN_PRIMARY}>
                Search
              </button>
            </form>

            <div className="flex items-center gap-2">
              <SlidersHorizontal size={16} className="text-muted" aria-hidden="true" />
              <label className="sr-only" htmlFor="product-sort">
                Sort products
              </label>
              <div className="relative">
                <select
                  id="product-sort"
                  className={`${INPUT} cursor-pointer appearance-none py-2 pr-9 text-[0.88rem] font-semibold`}
                  value={activeOrdering}
                  onChange={(event) =>
                    navigate(
                      buildProductsUrl(activeSearch, activeCategory, event.target.value),
                    )
                  }
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value || 'default'} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 inline-flex items-center gap-2 text-[0.88rem] text-muted">
              <PackageSearch size={16} aria-hidden="true" />
              {loading ? (
                'Loading products…'
              ) : (
                <>
                  <strong className="font-bold text-ink">{count}</strong>{' '}
                  {count === 1 ? 'product' : 'products'}
                  {activeSearch ? (
                    <>
                      {' '}
                      for “<strong className="font-semibold text-ink">{activeSearch}</strong>”
                    </>
                  ) : null}
                  <span className="text-muted/70">· {activeSortLabel}</span>
                </>
              )}
            </p>
            {activeSearch || activeCategory || activeOrdering ? (
              <Link
                to="/products"
                className="inline-flex items-center gap-1 text-[0.84rem] font-semibold"
              >
                <X size={14} aria-hidden="true" />
                Clear filters
              </Link>
            ) : null}
          </div>

          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : error ? (
            <p className={`${ALERT_ERROR} mb-[0.9rem]`}>{error}</p>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line-strong bg-card/60 px-6 py-16 text-center">
              <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-well text-muted">
                <PackageSearch size={22} aria-hidden="true" />
              </span>
              <h2 className="mb-2 text-[1.35rem] font-semibold">No pairs found</h2>
              <p className="mx-auto mb-6 max-w-[26rem] text-[0.93rem] text-muted">
                We couldn’t find any products matching those filters. Try a different search or
                browse the full collection.
              </p>
              <Link to="/products" className={BTN_SECONDARY}>
                Clear filters
              </Link>
            </div>
          ) : (
            <Reveal key={location.search}>
              <ProductGrid products={products} />
            </Reveal>
          )}
        </div>
      </section>
    </div>
  );
}
