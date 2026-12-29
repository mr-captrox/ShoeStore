import { Link } from 'react-router-dom';
import { BTN_PRIMARY } from '../lib/ui';

export function NotFoundPage() {
  return (
    <section className="px-4 py-[4.5rem] text-center">
      <h1 className="m-0 mb-4 text-[6rem] leading-none font-bold text-muted">404</h1>
      <p className="mb-7 text-[1.15rem] text-muted">
        We couldn’t find that page — maybe the shoes walked off.
      </p>
      <Link to="/" className={BTN_PRIMARY}>
        Back to home
      </Link>
    </section>
  );
}
