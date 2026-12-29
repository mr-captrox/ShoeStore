import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/cart-context';

export function Header() {
  const { state } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const count = state.lines.reduce((sum, line) => sum + line.quantity, 0);
  const closeMenu = () => setMenuOpen(false);
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-[0.35rem] px-[0.65rem] py-[0.35rem] text-[0.92rem] text-white hover:no-underline max-[700px]:py-2 ${
      isActive ? 'bg-accent text-white hover:bg-accent' : 'hover:bg-white/[0.12]'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-header-line bg-ink px-5 py-3">
      <nav
        className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-2"
        aria-label="Primary"
      >
        <Link
          to="/"
          className="m-0 font-display text-[1.5rem] font-bold tracking-[-0.01em] text-white hover:text-nav-hover hover:no-underline"
          aria-label="ShoeStore home"
          onClick={closeMenu}
        >
          ShoeStore
        </Link>
        <button
          type="button"
          className="hidden cursor-pointer rounded-[0.35rem] border border-[#555] bg-transparent px-[0.8rem] py-[0.35rem] text-[0.85rem] text-white max-[700px]:inline-block"
          aria-expanded={menuOpen}
          aria-controls="primary-links"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
        <div
          id="primary-links"
          className={`flex items-center gap-1 max-[700px]:w-full max-[700px]:flex-col max-[700px]:items-stretch max-[700px]:pt-2 max-[700px]:pb-1 ${
            menuOpen ? 'max-[700px]:flex' : 'max-[700px]:hidden'
          }`}
        >
          <NavLink to="/products" className={linkClass} onClick={closeMenu}>
            Shop
          </NavLink>
          <NavLink to="/about" className={linkClass} onClick={closeMenu}>
            About
          </NavLink>
          <NavLink to="/cart" className={linkClass} onClick={closeMenu}>
            Cart{count > 0 ? ` (${count})` : ''}
          </NavLink>
        </div>
      </nav>
    </header>
  );
}
