import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  CircleAlert,
  MapPin,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useCart } from '../context/cart-context';
import type { Product } from '../types/api';
import { getProduct, getProducts, isApiError } from '../api/client';
import { formatBDT } from '../lib/money';
import { FREE_DELIVERY_THRESHOLD_TAKA } from '../lib/storeConfig';
import { ProductGrid } from '../components/ProductGrid';
import { SizeSelector } from '../components/SizeSelector';
import { QuantityStepper } from '../components/QuantityStepper';
import { Reveal } from '../components/Reveal';
import {
  ALERT_ERROR,
  ALERT_SUCCESS,
  BADGE_ACCENT,
  BADGE_DANGER,
  BADGE_SUCCESS,
  BADGE_WARN,
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_WIDE,
  CONTAINER,
  PAGE,
  SECTION,
  SECTION_TITLE,
  TWO_COL_LAYOUT,
} from '../lib/ui';

const ASSURANCES = [
  {
    icon: Truck,
    title: 'Delivery across Bangladesh',
    text: `Free on orders over ${formatBDT(FREE_DELIVERY_THRESHOLD_TAKA)}.`,
  },
  {
    icon: ShieldCheck,
    title: 'Quality checked',
    text: 'Every pair is inspected before it ships.',
  },
  {
    icon: MapPin,
    title: 'From Agrabad, Chittagong',
    text: 'Local service with a personal call to confirm.',
  },
];

export function ProductDetailPage() {
  const { slug = '' } = useParams();
  return <ProductDetail key={slug} slug={slug} />;
}

function ProductDetail({ slug }: { slug: string }) {
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    getProduct(slug)
      .then((loaded) => {
        if (!cancelled) setProduct(loaded);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          isApiError(err) && err.status === 404
            ? 'We couldn’t find that product.'
            : 'Could not load this product. Please try again.',
        );
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    if (!product) return;
    let cancelled = false;
    getProducts({ category: product.category.slug, page_size: 4, ordering: 'id' })
      .then((data) => {
        if (cancelled) return;
        setRelated(data.results.filter((item) => item.id !== product.id).slice(0, 3));
      })
      .catch(() => {
        if (!cancelled) setRelated([]);
      });
    return () => {
      cancelled = true;
    };
  }, [product]);

  if (error) {
    return (
      <section className={PAGE}>
        <div className={`${CONTAINER} pt-10`}>
          <div className={`${ALERT_ERROR} mb-5 flex flex-wrap items-center justify-between gap-3`}>
            <span>{error}</span>
            <Link to="/products" className={BTN_SECONDARY}>
              Browse the collection
            </Link>
          </div>
          <Link to="/products" className="inline-flex items-center gap-2 font-semibold">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to the shop
          </Link>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className={PAGE}>
        <div className={`${CONTAINER} pt-10`}>
          <div className={TWO_COL_LAYOUT} aria-hidden="true">
            <div className="aspect-square animate-pulse rounded-[1.75rem] border border-line bg-well" />
            <div className="space-y-4 pt-2">
              <div className="h-5 w-24 animate-pulse rounded-full bg-well" />
              <div className="h-10 w-3/4 animate-pulse rounded-full bg-well" />
              <div className="h-7 w-32 animate-pulse rounded-full bg-well" />
              <div className="h-20 w-full animate-pulse rounded-2xl bg-well" />
              <div className="h-12 w-full animate-pulse rounded-full bg-well" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  const images = product.images.length > 0 ? product.images : product.image ? [product.image] : [];
  const activeImage = images[imageIndex] ?? images[0];
  const needsSize = product.sizes.length > 0;
  const soldOut = product.stock <= 0;
  const lowStock = !soldOut && product.stock <= 5;

  const handleAdd = () => {
    if (soldOut) return;
    if (needsSize && selectedSize === null) {
      setNotice({ kind: 'error', text: 'Please choose a size first.' });
      toast.error('Please choose a size first.');
      return;
    }
    addToCart(product, needsSize ? selectedSize : null, qty);
    const message = `${product.name} was added to your cart.`;
    setNotice({ kind: 'success', text: message });
    toast.success('Added to cart', {
      description: `${product.name}${selectedSize !== null ? ` · EU ${selectedSize}` : ''} · ${qty} × ${formatBDT(product.price)}`,
    });
    setQty(1);
  };

  return (
    <div className={PAGE}>
      <div className={`${CONTAINER} pt-6`}>
        <nav
          className="mb-6 flex flex-wrap items-center gap-1.5 text-[0.82rem] font-medium text-muted"
          aria-label="Breadcrumb"
        >
          <Link to="/" className="text-muted transition-colors hover:text-accent">
            Home
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <Link to="/products" className="text-muted transition-colors hover:text-accent">
            Shop
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <Link
            to={`/products?category=${encodeURIComponent(product.category.slug)}`}
            className="text-muted transition-colors hover:text-accent"
          >
            {product.category.name}
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="max-w-[14rem] truncate font-semibold text-ink sm:max-w-none">
            {product.name}
          </span>
        </nav>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:gap-12"
        >
          <div>
            <div className="relative overflow-hidden rounded-[1.75rem] border border-line bg-card p-3 shadow-soft">
              <div className="relative flex aspect-[4/3.6] items-center justify-center overflow-hidden rounded-[1.35rem] bg-well">
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-muted">No image</span>
                )}
                {images.length > 1 ? (
                  <span className="absolute right-4 bottom-4 rounded-full bg-ink/75 px-3 py-1 text-[0.72rem] font-bold tracking-wide text-white backdrop-blur">
                    {imageIndex + 1} / {images.length}
                  </span>
                ) : null}
              </div>
            </div>

            {images.length > 1 ? (
              <div className="mt-3 flex flex-wrap gap-2.5">
                {images.map((src, index) => (
                  <button
                    key={src}
                    type="button"
                    className={`h-[78px] w-[78px] cursor-pointer overflow-hidden rounded-2xl border-2 bg-white p-1 transition-all duration-200 ${
                      index === imageIndex
                        ? 'border-accent shadow-[0_10px_20px_-12px_rgba(211,84,0,0.8)]'
                        : 'border-line opacity-80 hover:border-line-hover hover:opacity-100'
                    }`}
                    onClick={() => setImageIndex(index)}
                    aria-label={`Show image ${index + 1} of ${images.length}`}
                    aria-pressed={index === imageIndex}
                  >
                    <img
                      src={src}
                      alt=""
                      className="h-full w-full rounded-xl bg-well object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className={BADGE_ACCENT}>{product.category.name}</span>
              {soldOut ? (
                <span className={BADGE_DANGER}>Sold out</span>
              ) : lowStock ? (
                <span className={BADGE_WARN}>Only {product.stock} left</span>
              ) : (
                <span className={BADGE_SUCCESS}>
                  <Check size={12} strokeWidth={2.6} aria-hidden="true" />
                  In stock
                </span>
              )}
            </div>

            <h1 className="m-0 mb-3 font-display text-[clamp(1.9rem,3.8vw,2.75rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-ink">
              {product.name}
            </h1>
            <p className="m-0 mb-5 font-display text-[1.85rem] leading-none font-bold text-ink">
              {formatBDT(product.price)}
            </p>
            <p className="mb-6 text-[0.98rem] leading-[1.75] text-muted">{product.description}</p>

            {product.features.length > 0 ? (
              <ul className="mb-6 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2">
                {product.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 rounded-xl border border-line bg-white/70 px-3 py-2.5 text-[0.86rem] text-ink"
                  >
                    <span className="mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded-full bg-accent-soft text-accent">
                      <Check size={11} strokeWidth={3} aria-hidden="true" />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mb-5">
              <SizeSelector
                product={product}
                selectedSize={selectedSize}
                onSelectSize={(size) => {
                  setSelectedSize(size);
                  setNotice(null);
                }}
              />
            </div>

            <div className="mb-5 flex flex-wrap items-end gap-5">
              <div>
                <span
                  className="mb-2 block text-[0.85rem] font-bold text-ink"
                  id="quantity-label"
                >
                  Quantity
                </span>
                <QuantityStepper
                  quantity={qty}
                  maxStock={product.stock}
                  minOrder={1}
                  onChange={(next) => {
                    setQty(next);
                    setNotice(null);
                  }}
                  disabled={soldOut}
                />
              </div>
              <p
                className={`m-0 pb-1 text-[0.84rem] font-semibold ${
                  soldOut ? 'text-danger' : lowStock ? 'text-[#9a6100]' : 'text-success'
                }`}
              >
                {soldOut
                  ? 'Sold out — check back soon.'
                  : lowStock
                    ? `Only ${product.stock} left in stock.`
                    : 'In stock and ready to ship.'}
              </p>
            </div>

            <button
              type="button"
              className={`${BTN_PRIMARY} ${BTN_WIDE} px-7 py-3.5 text-[0.98rem]`}
              onClick={handleAdd}
              disabled={soldOut}
            >
              <ShoppingBag size={18} strokeWidth={2.2} aria-hidden="true" />
              {soldOut ? 'Sold out' : 'Add to cart'}
            </button>

            {notice ? (
              <p
                className={`${notice.kind === 'success' ? ALERT_SUCCESS : ALERT_ERROR} mt-4 flex items-center gap-2`}
                role="status"
              >
                {notice.kind === 'success' ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <CircleAlert size={16} aria-hidden="true" />
                )}
                {notice.text}
              </p>
            ) : null}

            <ul className="mt-6 list-none divide-y divide-line rounded-2xl border border-line bg-card p-0">
              {ASSURANCES.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-3 px-4 py-3.5">
                  <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <Icon size={17} strokeWidth={2.1} aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-[0.87rem] font-bold text-ink">{title}</div>
                    <div className="text-[0.8rem] text-muted">{text}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        {related.length > 0 ? (
          <section className={SECTION}>
            <Reveal>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="mb-2 inline-flex items-center gap-2 text-[0.74rem] font-bold tracking-[0.16em] text-accent uppercase">
                    <PackageCheck size={15} aria-hidden="true" />
                    More from {product.category.name}
                  </p>
                  <h2 className={`${SECTION_TITLE} m-0`}>You may also like</h2>
                </div>
                <Link
                  to={`/products?category=${encodeURIComponent(product.category.slug)}`}
                  className="text-[0.9rem] font-semibold"
                >
                  View category
                </Link>
              </div>
              <ProductGrid products={related} />
            </Reveal>
          </section>
        ) : null}
      </div>
    </div>
  );
}
