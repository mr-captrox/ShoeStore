import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-auto bg-ink px-5 py-8 text-white">
      <div className="mb-[0.35rem] font-display text-[1.2rem] font-bold">ShoeStore</div>
      <small className="text-[0.85rem] text-footer-muted">
        Agrabad, Chittagong — footwear, considered.
      </small>
      <small className="mt-2 block text-[0.85rem] text-footer-muted">
        <Link to="/products" className="mr-4 text-footer-muted">
          Shop
        </Link>
        <Link to="/about" className="text-footer-muted">
          About
        </Link>
      </small>
    </footer>
  );
}
