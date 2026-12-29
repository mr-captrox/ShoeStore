import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { Category, Product, ProductQuery } from '../types/api';
import { getCategories, getProducts } from '../api/client';
import { ProductGrid } from '../components/ProductGrid';
import { DEFAULT_PAGE_SIZE } from '../lib/storeConfig';
import {
  ALERT_ERROR,
  BTN_SECONDARY,
  CATEGORY_CHIP,
  CATEGORY_CHIP_ACTIVE,
  CONTAINER,
  EYEBROW,
  HERO_COMPACT,
  HERO_LEDE,
  HERO_TITLE,
  SECTION,
} from '../lib/ui';

export function ProductsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const activeSearch = params.get('search')?.trim() ?? '';
  const activeCategory = params.get('category')?.trim() ?? '';

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
    if (search) query.search = search;
    if (category) query.category = category;

    getProducts(query)
      .then((data) => {
        if (cancelled) return;
        setProducts(data.results);
        setCount(data.count);
        setError(null);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError('Couldn’t load products. Please try again.');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [location.search]);

  const buildProductsUrl = (nextSearch: string, nextCategory: string) => {
    const next = new URLSearchParams();
    if (nextSearch) next.set('search', nextSearch);
    if (nextCategory) next.set('category', nextCategory);
    const qs = next.toString();
    return qs ? `/products?${qs}` : '/products';
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const search = String(data.get('search') ?? '').trim();
    navigate(buildProductsUrl(search, activeCategory));
  };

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
          <div
            className="mb-5 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter by category"
          >
            <Link
              to={buildProductsUrl(activeSearch, '')}
              className={activeCategory === '' ? CATEGORY_CHIP_ACTIVE : CATEGORY_CHIP}
            >
              All
            </Link>
            {categories.map((category) => (
              <Link
                key={category.slug}
                to={buildProductsUrl(activeSearch, category.slug)}
                className={activeCategory === category.slug ? CATEGORY_CHIP_ACTIVE : CATEGORY_CHIP}
              >
                {category.name}
              </Link>
            ))}
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <form className="flex max-w-[440px] flex-[1_1_280px] gap-2" role="search" onSubmit={handleSearch}>
              <label className="sr-only" htmlFor="product-search">
                Search products
              </label>
              <input
                key={activeSearch}
                id="product-search"
                name="search"
                type="search"
                className="min-w-0 flex-1 rounded-[0.45rem] border border-line bg-white px-[0.8rem] py-[0.6rem] text-ink placeholder:text-muted"
                defaultValue={activeSearch}
                placeholder="Search shoes…"
              />
              <button type="submit" className={BTN_SECONDARY}>
                Search
              </button>
            </form>
            {activeSearch ? (
              <p className="m-0 text-[0.9rem] text-muted">
                Results for “{activeSearch}” ·{' '}
                <Link to={buildProductsUrl('', activeCategory)}>Clear</Link>
              </p>
            ) : null}
          </div>

          {loading ? (
            <p className="my-4 text-muted">Loading products…</p>
          ) : error ? (
            <p className={`${ALERT_ERROR} mb-[0.9rem]`}>{error}</p>
          ) : products.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="mt-0 mb-4 text-muted">No products match those filters yet.</p>
              <Link to="/products" className={BTN_SECONDARY}>
                Clear filters
              </Link>
            </div>
          ) : (
            <>
              <p className="mb-[0.85rem] text-[0.88rem] text-muted">
                {count} {count === 1 ? 'product' : 'products'}
              </p>
              <ProductGrid products={products} />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
