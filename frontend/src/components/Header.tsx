import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Footprints, Info, Menu, ShoppingBag, Store, Truck, X } from 'lucide-react';
import { useCart } from '../context/cart-context';
import { formatBDT } from '../lib/money';
import { FREE_DELIVERY_THRESHOLD_TAKA } from '../lib/storeConfig';

export function Header() {
  const { state } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const count = state.lines.reduce((sum, line) => sum + line.quantity, 0);
  const closeMenu = () => setMenuOpen(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-[0.88rem] font-semibold no-underline transition-all duration-200 ${
      isActive
        ? 'bg-white/12 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]'
        : 'text-white/75 hover:bg-white/8 hover:text-white hover:no-underline'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center justify-between rounded-xl px-4 py-3 text-[0.98rem] font-semibold no-underline transition-colors ${
      isActive ? 'bg-accent text-white' : 'text-white/85 hover:bg-white/8 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-accent text-white">
        <div className="mx-auto flex max-w-[1120px] items-center justify-center gap-2 px-5 py-2 text-center text-[0.74rem] font-semibold tracking-[0.02em] sm:text-[0.8rem]">
          <Truck size={14} strokeWidth={2.2} aria-hidden="true" />
          <span>
            Free delivery on orders over {formatBDT(FREE_DELIVERY_THRESHOLD_TAKA)}
            <span className="hidden sm:inline"> · Delivered across Bangladesh</span>
          </span>
        </div>
      </div>

      <div className="border-b border-white/10 bg-ink/95 backdrop-blur-md">
        <nav
          className="mx-auto flex max-w-[1120px] items-center justify-between gap-3 px-5 py-3 sm:px-6"
          aria-label="Primary"
        >
          <Link
            to="/"
            className="group flex items-center gap-2.5 text-white no-underline hover:no-underline"
            aria-label="ShoeStore home"
            onClick={closeMenu}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white shadow-[0_12px_24px_-12px_rgba(211,84,0,0.95)] transition-transform duration-200 group-hover:-rotate-6">
              <Footprints size={21} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-[1.45rem] font-bold tracking-[-0.02em]">
                ShoeStore
              </span>
              <span className="mt-1 hidden text-[0.62rem] font-bold tracking-[0.22em] text-white/55 uppercase sm:block">
                Agrabad · Chittagong
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            <NavLink to="/products" className={linkClass}>
              <Store size={16} strokeWidth={2.1} aria-hidden="true" />
              Shop
            </NavLink>
            <NavLink to="/about" className={linkClass}>
              <Info size={16} strokeWidth={2.1} aria-hidden="true" />
              About
            </NavLink>
            <NavLink to="/cart" className={linkClass}>
              <ShoppingBag size={16} strokeWidth={2.1} aria-hidden="true" />
              Cart
              {count > 0 ? (
                <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[0.7rem] font-bold text-white">
                  {count}
                </span>
              ) : null}
            </NavLink>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <Link
              to="/cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-white no-underline hover:bg-white/10 hover:no-underline"
              aria-label={`Cart${count > 0 ? `, ${count} items` : ''}`}
            >
              <ShoppingBag size={19} aria-hidden="true" />
              {count > 0 ? (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[0.68rem] font-bold text-white">
                  {count}
                </span>
              ) : null}
            </Link>
            <button
              type="button"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-transparent text-white transition-colors hover:bg-white/10"
              aria-expanded={menuOpen}
              aria-controls="mobile-links"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {menuOpen ? (
            <motion.div
              id="mobile-links"
              className="overflow-hidden border-t border-white/10 md:hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <div className="mx-auto flex max-w-[1120px] flex-col gap-1 px-5 py-3">
                <NavLink to="/products" className={mobileLinkClass} onClick={closeMenu}>
                  <span className="flex items-center gap-2.5">
                    <Store size={18} aria-hidden="true" />
                    Shop
                  </span>
                </NavLink>
                <NavLink to="/about" className={mobileLinkClass} onClick={closeMenu}>
                  <span className="flex items-center gap-2.5">
                    <Info size={18} aria-hidden="true" />
                    About
                  </span>
                </NavLink>
                <NavLink to="/cart" className={mobileLinkClass} onClick={closeMenu}>
                  <span className="flex items-center gap-2.5">
                    <ShoppingBag size={18} aria-hidden="true" />
                    Cart
                  </span>
                  {count > 0 ? (
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-[0.74rem] font-bold">
                      {count}
                    </span>
                  ) : null}
                </NavLink>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
