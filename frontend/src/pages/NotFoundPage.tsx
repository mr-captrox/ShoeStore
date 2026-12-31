import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Store } from 'lucide-react';
import { BTN_PRIMARY, BTN_SECONDARY } from '../lib/ui';

export function NotFoundPage() {
  return (
    <section className="px-5 py-20 text-center">
      <div className="mx-auto max-w-[520px]">
        <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-[2rem] border border-line bg-card shadow-soft">
          <span className="font-display text-[2.6rem] leading-none font-bold text-accent">404</span>
          <span className="absolute -right-2 -bottom-2 flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-white">
            <Compass size={18} aria-hidden="true" />
          </span>
        </div>
        <h1 className="m-0 mb-3 font-display text-[2rem] font-semibold tracking-[-0.03em]">
          This page wandered off
        </h1>
        <p className="mx-auto mb-7 max-w-[26rem] text-[0.96rem] leading-relaxed text-muted">
          We couldn’t find that page — maybe the shoes walked off. Let’s get you back to the
          collection.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/" className={BTN_PRIMARY}>
            <ArrowLeft size={16} aria-hidden="true" />
            Back to home
          </Link>
          <Link to="/products" className={BTN_SECONDARY}>
            <Store size={16} aria-hidden="true" />
            Browse shoes
          </Link>
        </div>
      </div>
    </section>
  );
}
