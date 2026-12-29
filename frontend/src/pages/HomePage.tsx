import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Category, Product } from '../types/api';
import { getCategories, getProducts } from '../api/client';
import { ProductGrid } from '../components/ProductGrid';
import { DEFAULT_PAGE_SIZE } from '../lib/storeConfig';
import {
  ALERT_ERROR,
  BTN_PRIMARY,
  BTN_SECONDARY,
  CATEGORY_COUNT,
  CATEGORY_TILE,
  CONTAINER,
  EYEBROW,
  HERO,
  HERO_LEDE,
  HERO_TITLE,
  SECTION,
  SECTION_FOOTER,
  SECTION_TITLE,
} from '../lib/ui';

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [cats, prods] = await Promise.all([
          getCategories(),
          getProducts({ page_size: DEFAULT_PAGE_SIZE, ordering: 'id' }),
        ]);
        if (cancelled) return;
        setCategories(cats);
        setProducts(prods.results);
        setError(null);
      } catch {
        if (!cancelled) {
          setError('Couldn’t load the store right now. Please try again.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <section className={HERO}>
        <div className={CONTAINER}>
          <p className={EYEBROW}>New arrivals</p>
          <h1 className={HERO_TITLE}>ShoeStore</h1>
          <p className={HERO_LEDE}>
            Footwear, considered — rooted in Chittagong, delivered across Bangladesh.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/products" className={BTN_PRIMARY}>
              Shop the collection
            </Link>
            <Link to="/about" className={BTN_SECONDARY}>
              Our story
            </Link>
          </div>
        </div>
      </section>

      {categories.length > 0 ? (
        <section className={SECTION}>
          <div className={CONTAINER}>
            <h2 className={SECTION_TITLE}>Shop by category</h2>
            <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4">
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  to={`/products?category=${encodeURIComponent(category.slug)}`}
                  className={CATEGORY_TILE}
                >
                  {category.name}
                  <span className={CATEGORY_COUNT}>
                    {category.product_count} {category.product_count === 1 ? 'style' : 'styles'}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className={SECTION}>
        <div className={CONTAINER}>
          <h2 className={SECTION_TITLE}>Featured products</h2>
          {loading ? (
            <p className="my-4 text-muted">Loading products…</p>
          ) : error ? (
            <p className={`${ALERT_ERROR} mb-[0.9rem]`}>{error}</p>
          ) : products.length === 0 ? (
            <p className="my-4 text-muted">No products found.</p>
          ) : (
            <>
              <ProductGrid products={products} />
              <p className={SECTION_FOOTER}>
                <Link to="/products">View the full collection →</Link>
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
