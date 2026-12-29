import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCart } from '../context/cart-context';
import type { Product } from '../types/api';
import { getProduct, isApiError } from '../api/client';
import { formatBDT } from '../lib/money';
import { SizeSelector } from '../components/SizeSelector';
import { QuantityStepper } from '../components/QuantityStepper';
import {
  ALERT_ERROR,
  ALERT_SUCCESS,
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_WIDE,
  CONTAINER,
  PAGE,
  SECTION_TITLE,
} from '../lib/ui';

export function ProductDetailPage() {
  const { slug = '' } = useParams();
  return <ProductDetail key={slug} slug={slug} />;
}

function ProductDetail({ slug }: { slug: string }) {
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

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

  if (error) {
    return (
      <section className={PAGE}>
        <div className={CONTAINER}>
          <p className={`${ALERT_ERROR} mb-[0.9rem]`}>{error}</p>
          <Link to="/products" className={BTN_SECONDARY}>
            ← Back to the shop
          </Link>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className={PAGE}>
        <div className={CONTAINER}>
          <p className="my-4 text-muted" role="status">
            Loading product…
          </p>
        </div>
      </section>
    );
  }

  const images = product.images.length > 0 ? product.images : product.image ? [product.image] : [];
  const activeImage = images[imageIndex] ?? images[0];
  const needsSize = product.sizes.length > 0;
  const soldOut = product.stock <= 0;

  const handleAdd = () => {
    if (soldOut) return;
    if (needsSize && selectedSize === null) {
      setNotice({ kind: 'error', text: 'Please choose a size first.' });
      return;
    }
    addToCart(product, needsSize ? selectedSize : null, qty);
    setNotice({ kind: 'success', text: `${product.name} was added to your cart.` });
    setQty(1);
  };

  return (
    <div className={PAGE}>
      <div className={CONTAINER}>
        <nav className="my-5 text-[0.9rem] font-semibold" aria-label="Breadcrumb">
          <Link to="/products">← Back to the shop</Link>
        </nav>

        <div className="grid grid-cols-1 items-start gap-6 min-[821px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] min-[821px]:gap-9">
          <div>
            <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[0.8rem] border border-line bg-card">
              {activeImage ? (
                <img src={activeImage} alt={product.name} className="h-full w-full object-contain" />
              ) : (
                <span className="text-muted">No image</span>
              )}
            </div>
            {images.length > 1 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {images.map((src, index) => (
                  <button
                    key={src}
                    type="button"
                    className={`h-[72px] w-[72px] cursor-pointer overflow-hidden rounded-[0.5rem] border-2 bg-white p-0 ${
                      index === imageIndex ? 'border-accent' : 'border-line'
                    }`}
                    onClick={() => setImageIndex(index)}
                    aria-label={`Show image ${index + 1} of ${images.length}`}
                    aria-pressed={index === imageIndex}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <p className="mb-[0.35rem] text-[0.78rem] font-bold tracking-[0.12em] text-muted uppercase">
              {product.category.name}
            </p>
            <h1 className="mb-2 text-[clamp(1.7rem,3.5vw,2.2rem)] font-semibold tracking-[-0.01em]">
              {product.name}
            </h1>
            <p className="mb-4 text-[1.5rem] font-bold text-accent">{formatBDT(product.price)}</p>
            <p className="mb-5 leading-[1.65] text-muted">{product.description}</p>

            <SizeSelector
              product={product}
              selectedSize={selectedSize}
              onSelectSize={(size) => {
                setSelectedSize(size);
                setNotice(null);
              }}
            />

            <div className="mb-3">
              <span className="mb-[0.45rem] block text-[0.85rem] font-bold" id="quantity-label">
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
              className={`mt-[0.35rem] mb-4 text-[0.86rem] ${
                soldOut ? 'font-semibold text-danger' : 'text-muted'
              }`}
            >
              {soldOut
                ? 'Sold out — check back soon.'
                : product.stock <= 5
                  ? `Only ${product.stock} left in stock.`
                  : 'In stock and ready to ship.'}
            </p>

            <button
              type="button"
              className={`${BTN_PRIMARY} ${BTN_WIDE}`}
              onClick={handleAdd}
              disabled={soldOut}
            >
              Add to cart
            </button>

            {notice ? (
              <p
                className={`${notice.kind === 'success' ? ALERT_SUCCESS : ALERT_ERROR} mt-4`}
                role={notice.kind === 'success' ? 'status' : 'alert'}
              >
                {notice.text}{' '}
                {notice.kind === 'success' ? <Link to="/cart">View cart →</Link> : null}
              </p>
            ) : null}
          </div>
        </div>

        <section className="mt-10 mb-10 border-t border-line pt-6">
          <h2 className={SECTION_TITLE}>Details</h2>
          {product.features.length > 0 ? (
            <ul className="m-0 list-disc pl-[1.2rem] leading-[1.8] text-muted">
              {product.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          ) : (
            <p className="my-4 text-muted">No additional details listed.</p>
          )}
        </section>
      </div>
    </div>
  );
}
