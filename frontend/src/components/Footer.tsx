import { Link } from 'react-router-dom';
import { CreditCard, Footprints, MapPin, PhoneCall, ShieldCheck, Truck } from 'lucide-react';

const CATEGORY_LINKS = [
  { label: 'Running', slug: 'running' },
  { label: 'Sneakers', slug: 'sneakers' },
  { label: 'Formal', slug: 'formal' },
  { label: 'Outdoor', slug: 'outdoor' },
  { label: 'Sandals', slug: 'sandals' },
];

export function Footer() {
  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-10 px-5 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white">
              <Footprints size={21} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="font-display text-[1.45rem] font-bold tracking-[-0.02em]">
              ShoeStore
            </span>
          </div>
          <p className="mt-4 max-w-[19rem] text-[0.92rem] leading-[1.7] text-footer-muted">
            Footwear, considered — an independent edit of everyday pairs, chosen for comfort,
            craft and longevity.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[0.8rem] text-white/80">
            <MapPin size={14} className="text-accent" aria-hidden="true" />
            Agrabad, Chittagong
          </p>
        </div>

        <div>
          <h2 className="m-0 font-sans text-[0.72rem] font-bold tracking-[0.18em] text-white/50 uppercase">
            Shop
          </h2>
          <ul className="mt-4 list-none space-y-2.5 p-0 text-[0.9rem]">
            <li>
              <Link to="/products" className="text-white/80 transition-colors hover:text-white">
                All footwear
              </Link>
            </li>
            {CATEGORY_LINKS.map((category) => (
              <li key={category.slug}>
                <Link
                  to={`/products?category=${category.slug}`}
                  className="text-white/80 transition-colors hover:text-white"
                >
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="m-0 font-sans text-[0.72rem] font-bold tracking-[0.18em] text-white/50 uppercase">
            Company
          </h2>
          <ul className="mt-4 list-none space-y-2.5 p-0 text-[0.9rem]">
            <li>
              <Link to="/about" className="text-white/80 transition-colors hover:text-white">
                Our story
              </Link>
            </li>
            <li>
              <Link to="/cart" className="text-white/80 transition-colors hover:text-white">
                Your cart
              </Link>
            </li>
            <li>
              <Link to="/admin/login" className="text-white/80 transition-colors hover:text-white">
                Team dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="m-0 font-sans text-[0.72rem] font-bold tracking-[0.18em] text-white/50 uppercase">
            The service
          </h2>
          <ul className="mt-4 list-none space-y-3.5 p-0 text-[0.88rem] text-white/75">
            <li className="flex items-start gap-2.5">
              <Truck size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              Free delivery over ৳5,000
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              Quality-checked pairs
            </li>
            <li className="flex items-start gap-2.5">
              <PhoneCall size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              Personal confirmation call
            </li>
            <li className="flex items-start gap-2.5">
              <CreditCard size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              No online payment needed
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-2 px-5 py-5 text-[0.8rem] text-white/45 sm:flex-row sm:px-6">
          <span>© {new Date().getFullYear()} ShoeStore, Agrabad, Chittagong.</span>
          <span>Footwear, considered.</span>
        </div>
      </div>
    </footer>
  );
}
