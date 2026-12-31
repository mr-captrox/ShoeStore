import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Dumbbell,
  Footprints,
  MapPin,
  Mountain,
  MoveRight,
  ShieldCheck,
  Sparkles,
  Sun,
  Truck,
} from 'lucide-react';
import type { Category, Product } from '../types/api';
import { getCategories, getProducts } from '../api/client';
import { ProductGrid, ProductGridSkeleton } from '../components/ProductGrid';
import { Reveal } from '../components/Reveal';
import { formatBDT } from '../lib/money';
import { DEFAULT_PAGE_SIZE, FREE_DELIVERY_THRESHOLD_TAKA } from '../lib/storeConfig';
import {
  ALERT_ERROR,
  BTN_PRIMARY,
  BTN_SECONDARY,
  CONTAINER,
  EYEBROW,
  SECTION,
  SECTION_TITLE,
} from '../lib/ui';

const CATEGORY_ICONS: Record<string, typeof Footprints> = {
  running: Footprints,
  formal: Briefcase,
  outdoor: Mountain,
  sneakers: Sparkles,
  sandals: Sun,
  sports: Dumbbell,
};

const CATEGORY_TINTS = [
  'bg-[#fff1e4] text-[#c25208]',
  'bg-[#eef4ff] text-[#2d5aa9]',
  'bg-[#eef8f0] text-[#227544]',
  'bg-[#f6efff] text-[#6a3aa8]',
  'bg-[#fff8e1] text-[#9a6a00]',
  'bg-[#fdeef0] text-[#b03a52]',
];

const SERVICE_ITEMS = [
  {
    icon: Truck,
    title: `Free delivery over ${formatBDT(FREE_DELIVERY_THRESHOLD_TAKA)}`,
    text: 'Fast, careful delivery anywhere in Bangladesh.',
  },
  {
    icon: ShieldCheck,
    title: 'Considered quality',
    text: 'Every pair is checked before it leaves Agrabad.',
  },
  {
    icon: MapPin,
    title: 'Rooted in Chittagong',
    text: 'Local service with a personal confirmation call.',
  },
];

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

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

  const heroProduct = products.find((product) => product.images.length > 0 || product.image);
  const heroImage = heroProduct ? (heroProduct.images[0] ?? heroProduct.image) : '';
  const secondaryProducts = products.filter((product) => product.id !== heroProduct?.id).slice(0, 2);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_12%_8%,#ffe9d4_0%,transparent_48%),radial-gradient(ellipse_at_88%_18%,#fbe3cf_0%,transparent_44%),linear-gradient(180deg,#fdf8f3_0%,#fbf3ea_100%)]" />
        <div className="bg-grid-warm absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />

        <div
          className={`${CONTAINER} relative grid grid-cols-1 items-center gap-12 py-14 sm:py-18 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-20`}
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="text-center lg:text-left"
          >
            <p className={EYEBROW}>
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              New season · Chittagong
            </p>
            <h1 className="m-0 max-w-[34rem] text-balance font-display text-[clamp(2.7rem,6vw,4.6rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-ink max-lg:mx-auto">
              Footwear,
              <br />
              <span className="text-accent italic">considered.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-[30rem] text-[1.02rem] leading-[1.75] text-muted lg:mx-0">
              An independent edit of running shoes, loafers, boots and everyday pairs — chosen
              for how they feel, how they wear and how they carry you through the day.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link to="/products" className={BTN_PRIMARY}>
                Shop the collection
                <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
              </Link>
              <Link to="/about" className={BTN_SECONDARY}>
                Our story
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[0.84rem] font-semibold text-muted lg:justify-start">
              <span className="inline-flex items-center gap-2">
                <BadgeCheck size={17} className="text-accent" aria-hidden="true" />
                Carefully curated
              </span>
              <span className="inline-flex items-center gap-2">
                <Truck size={17} className="text-accent" aria-hidden="true" />
                Delivered nationwide
              </span>
              <span className="inline-flex items-center gap-2">
                <Footprints size={17} className="text-accent" aria-hidden="true" />
                EU sizes 38–44
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-[480px]"
          >
            <div className="absolute -top-8 -right-6 h-36 w-36 rounded-full bg-accent/15 blur-2xl" />
            <div className="absolute -bottom-10 -left-6 h-40 w-40 rounded-full bg-[#e8b88f]/30 blur-2xl" />

            <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-card p-3 shadow-lift">
              <div className="relative aspect-[4/4.1] overflow-hidden rounded-[1.5rem] bg-well">
                {heroImage ? (
                  <img
                    src={heroImage}
                    alt={heroProduct?.name ?? 'Featured footwear'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-display text-3xl text-muted">
                    ShoeStore
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/60 via-ink/10 to-transparent p-4 pt-16">
                  {heroProduct ? (
                    <div className="flex items-end justify-between gap-3 rounded-2xl border border-white/25 bg-white/90 p-3.5 shadow-card backdrop-blur">
                      <div className="min-w-0">
                        <div className="text-[0.66rem] font-bold tracking-[0.14em] text-accent uppercase">
                          Featured pair
                        </div>
                        <div className="truncate text-[0.98rem] font-bold text-ink">
                          {heroProduct.name}
                        </div>
                        <div className="text-[0.9rem] font-bold text-ink">
                          {formatBDT(heroProduct.price)}
                        </div>
                      </div>
                      <Link
                        to={`/products/${heroProduct.slug}`}
                        className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-accent text-white no-underline shadow-[0_12px_22px_-12px_rgba(211,84,0,0.95)] transition-transform hover:scale-105 hover:no-underline"
                        aria-label={`View ${heroProduct.name}`}
                      >
                        <MoveRight size={18} aria-hidden="true" />
                      </Link>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            {secondaryProducts.length > 0 ? (
              <div className="absolute -bottom-6 -left-4 hidden items-center gap-2 rounded-2xl border border-line bg-card p-2.5 pr-4 shadow-card sm:flex">
                <div className="flex -space-x-2">
                  {secondaryProducts.map((product) => (
                    <img
                      key={product.id}
                      src={product.images[0] ?? product.image}
                      alt=""
                      className="h-10 w-10 rounded-xl border-2 border-white bg-well object-cover"
                    />
                  ))}
                </div>
                <div>
                  <div className="text-[0.72rem] font-bold tracking-[0.08em] text-muted uppercase">
                    In the edit
                  </div>
                  <div className="text-[0.84rem] font-bold text-ink">
                    {products.length > 0 ? `${products.length} styles ready to ship` : 'Ready to ship'}
                  </div>
                </div>
              </div>
            ) : null}
          </motion.div>
        </div>
      </section>

      <section className="border-b border-line bg-white/55">
        <div className={`${CONTAINER} grid grid-cols-1 gap-4 py-7 sm:grid-cols-3`}>
          {SERVICE_ITEMS.map(({ icon: Icon, title, text }, index) => (
            <Reveal key={title} delay={0.05 * index}>
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-accent-soft text-accent">
                  <Icon size={20} strokeWidth={2.1} aria-hidden="true" />
                </span>
                <div>
                  <div className="text-[0.92rem] font-bold text-ink">{title}</div>
                  <div className="text-[0.84rem] leading-relaxed text-muted">{text}</div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {categories.length > 0 ? (
        <section className={SECTION}>
          <div className={CONTAINER}>
            <Reveal>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className={EYEBROW}>Browse the edit</p>
                  <h2 className={`${SECTION_TITLE} m-0`}>Shop by category</h2>
                </div>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 text-[0.9rem] font-semibold"
                >
                  View all
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {categories.map((category, index) => {
                const Icon = CATEGORY_ICONS[category.slug] ?? Footprints;
                const tint = CATEGORY_TINTS[index % CATEGORY_TINTS.length];
                return (
                  <Reveal key={category.slug} delay={0.04 * index}>
                    <Link
                      to={`/products?category=${encodeURIComponent(category.slug)}`}
                      className="group flex h-full flex-col rounded-2xl border border-line bg-card p-4 text-ink no-underline shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-line-hover hover:no-underline hover:shadow-card"
                    >
                      <span
                        className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${tint ?? ''}`}
                      >
                        <Icon size={20} strokeWidth={2.1} aria-hidden="true" />
                      </span>
                      <span className="text-[0.95rem] leading-snug font-bold">{category.name}</span>
                      <span className="mt-1 flex items-center justify-between text-[0.76rem] font-medium text-muted">
                        {category.product_count} {category.product_count === 1 ? 'style' : 'styles'}
                        <ArrowRight
                          size={14}
                          className="opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      </span>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      <section className={`${SECTION} pt-0`}>
        <div className={CONTAINER}>
          <Reveal>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className={EYEBROW}>The edit</p>
                <h2 className={`${SECTION_TITLE} m-0`}>Featured footwear</h2>
                <p className="mt-2 mb-0 max-w-[34rem] text-[0.95rem] text-muted">
                  Everyday pairs and standout styles, hand-picked for the season.
                </p>
              </div>
              <Link to="/products" className={BTN_SECONDARY}>
                View the full collection
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : error ? (
            <p className={`${ALERT_ERROR} mb-[0.9rem]`}>{error}</p>
          ) : products.length === 0 ? (
            <p className="my-4 text-muted">No products found.</p>
          ) : (
            <Reveal delay={0.08}>
              <ProductGrid products={products} />
            </Reveal>
          )}
        </div>
      </section>

      <section className="pb-16">
        <div className={CONTAINER}>
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-10 text-white sm:px-10 sm:py-12">
              <div className="absolute -top-20 -right-16 h-64 w-64 rounded-full bg-accent/25 blur-3xl" />
              <div className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-[#f5d9c4]/10 blur-3xl" />
              <div className="relative flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
                <div className="max-w-[36rem]">
                  <p className="mb-2 inline-flex items-center gap-2 text-[0.72rem] font-bold tracking-[0.18em] text-nav-hover uppercase">
                    <Truck size={15} aria-hidden="true" />
                    Delivery across Bangladesh
                  </p>
                  <h2 className="m-0 font-display text-[clamp(1.6rem,3.2vw,2.25rem)] font-semibold text-white">
                    Free delivery on orders over {formatBDT(FREE_DELIVERY_THRESHOLD_TAKA)}.
                  </h2>
                  <p className="mt-3 mb-0 max-w-[32rem] text-[0.95rem] leading-[1.7] text-white/70">
                    Pick your pair, place the order and our team will call to confirm delivery
                    straight to your door.
                  </p>
                </div>
                <Link
                  to="/products"
                  className="inline-flex flex-none items-center gap-2 rounded-full bg-white px-6 py-3 text-[0.92rem] font-bold text-ink no-underline transition-transform hover:-translate-y-0.5 hover:no-underline"
                >
                  Start shopping
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
