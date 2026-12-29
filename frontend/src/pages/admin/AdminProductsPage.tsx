import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ADMIN_PAGE_SIZE, deleteAdminProduct, getAdminProducts } from '../../api/admin';
import { isApiError } from '../../api/client';
import { Pagination } from '../../components/admin/Pagination';
import { useAuth } from '../../context/auth-context';
import { useApiResource } from '../../hooks/useApiResource';
import {
  ADMIN_BADGE_DANGER,
  ADMIN_BADGE_MUTED,
  ADMIN_BADGE_SUCCESS,
  ADMIN_BADGE_WARN,
  ADMIN_BTN_LINK,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_PAD,
  ADMIN_FILTER_BAR,
  ADMIN_H1,
  ADMIN_INPUT,
  ADMIN_LABEL,
  ADMIN_LINK_BUTTON_DANGER,
  ADMIN_ROW,
  ADMIN_TABLE,
  ADMIN_TABLE_WRAP,
  ADMIN_TD,
  ADMIN_TH,
} from '../../lib/adminUi';
import { formatDateTime } from '../../lib/format';
import { formatBDT } from '../../lib/money';
import { ALERT_ERROR, ALERT_SUCCESS } from '../../lib/ui';
import { readPageParam } from '../../lib/urlParams';
import type { Product } from '../../types/api';

const LOW_STOCK_HINT = 5;

function ProductThumb({ product }: { product: Product }) {
  return (
    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-[0.45rem] border border-line bg-well">
      {product.image ? (
        <img src={product.image} alt="" className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <span
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center font-display text-[0.95rem] font-semibold text-muted"
        >
          {product.name.slice(0, 1).toUpperCase()}
        </span>
      )}
    </div>
  );
}

export function AdminProductsPage() {
  const { hasRole } = useAuth();
  const canDelete = hasRole('owner');
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const search = searchParams.get('search') ?? '';
  const page = readPageParam(searchParams.get('page'));

  const resource = useApiResource(
    JSON.stringify(['products', search, page]),
    (signal) => getAdminProducts({ search: search || undefined, page }, signal),
    'Could not load products. Please try again.',
  );
  const { data, loading, error: loadError, reload } = resource;

  const [notice, setNotice] = useState<string | null>(() => {
    const state = location.state as { notice?: unknown } | null;
    return typeof state?.notice === 'string' ? state.notice : null;
  });
  const [actionError, setActionError] = useState<string | null>(null);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);

  useEffect(() => {
    const state = location.state as { notice?: unknown } | null;
    if (typeof state?.notice === 'string') {
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
    }
  }, [location.state, location.pathname, location.search, navigate]);

  const applyFilters = (next: { search?: string; page?: number }) => {
    const nextSearch = next.search !== undefined ? next.search : search;
    const nextPage = next.page !== undefined ? next.page : 1;
    const params = new URLSearchParams();
    if (nextSearch) params.set('search', nextSearch);
    if (nextPage > 1) params.set('page', String(nextPage));
    setSearchParams(params);
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setNotice(null);
    setActionError(null);
    applyFilters({ search: String(formData.get('search') ?? '').trim() });
  };

  const clearSearch = () => {
    setNotice(null);
    setActionError(null);
    applyFilters({ search: '' });
  };

  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `Delete “${product.name}” permanently? Past orders keep the item name and price, but the product is removed from the shop and this cannot be undone.`,
    );
    if (!confirmed) return;
    setNotice(null);
    setActionError(null);
    setDeletingSlug(product.slug);
    try {
      await deleteAdminProduct(product.slug);
      setNotice(`Deleted “${product.name}”.`);
      if (data && data.results.length === 1 && page > 1) {
        applyFilters({ page: page - 1 });
      } else {
        reload();
      }
    } catch (err) {
      setActionError(isApiError(err) ? err.message : 'Could not delete this product.');
    } finally {
      setDeletingSlug(null);
    }
  };

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className={ADMIN_H1}>Products</h1>
          <p className="mb-6 max-w-[46rem] text-[0.95rem] text-muted">
            Manage the catalogue, including inactive products that are hidden from the storefront.
          </p>
        </div>
        <Link to="/admin/products/new" className={ADMIN_BTN_PRIMARY}>
          New product
        </Link>
      </div>

      <div className={ADMIN_FILTER_BAR}>
        <form onSubmit={handleSearch} className="flex min-w-[240px] flex-1 flex-wrap items-end gap-2">
          <div className="min-w-[200px] flex-1">
            <label htmlFor="products-search" className={ADMIN_LABEL}>
              Search
            </label>
            <input
              key={search}
              id="products-search"
              name="search"
              type="search"
              className={ADMIN_INPUT}
              placeholder="Product name, description or category"
              defaultValue={search}
            />
          </div>
          <button type="submit" className={ADMIN_BTN_SECONDARY}>
            Search
          </button>
        </form>
        <button type="button" className={ADMIN_BTN_SECONDARY} onClick={reload} disabled={loading}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
        {search ? (
          <button type="button" className={ADMIN_BTN_SECONDARY} onClick={clearSearch}>
            Clear search
          </button>
        ) : null}
      </div>

      {notice ? (
        <p className={`${ALERT_SUCCESS} mb-4`} role="status">
          {notice}
        </p>
      ) : null}
      {actionError ? (
        <p className={`${ALERT_ERROR} mb-4`} role="alert">
          {actionError}
        </p>
      ) : null}
      {loadError ? (
        <div className={`${ALERT_ERROR} mb-4 flex flex-wrap items-center gap-3`} role="alert">
          <span>{loadError}</span>
          <button type="button" className="cursor-pointer font-semibold underline" onClick={reload}>
            Try again
          </button>
        </div>
      ) : null}

      {loading && !data ? (
        <p className="my-4 text-muted" role="status">
          Loading products…
        </p>
      ) : data && data.results.length > 0 ? (
        <>
          <div className={ADMIN_TABLE_WRAP}>
            <table className={ADMIN_TABLE}>
              <thead>
                <tr>
                  <th className={ADMIN_TH}>Product</th>
                  <th className={ADMIN_TH}>Category</th>
                  <th className={ADMIN_TH}>Price</th>
                  <th className={ADMIN_TH}>Stock</th>
                  <th className={ADMIN_TH}>Status</th>
                  <th className={ADMIN_TH}>Updated</th>
                  <th className={`${ADMIN_TH} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.results.map((product) => {
                  const editPath = `/admin/products/${encodeURIComponent(product.slug)}/edit`;
                  const deleting = deletingSlug === product.slug;
                  return (
                    <tr key={product.slug} className={ADMIN_ROW}>
                      <td className={ADMIN_TD}>
                        <div className="flex items-center gap-3">
                          <ProductThumb product={product} />
                          <div className="min-w-0">
                            <Link to={editPath} className="font-semibold">
                              {product.name}
                            </Link>
                            <div className="max-w-[220px] truncate font-mono text-[0.75rem] text-muted">
                              {product.slug}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className={`${ADMIN_TD} whitespace-nowrap`}>{product.category.name}</td>
                      <td className={`${ADMIN_TD} font-semibold whitespace-nowrap`}>
                        {formatBDT(product.price)}
                      </td>
                      <td className={`${ADMIN_TD} whitespace-nowrap`}>
                        <span className="font-semibold">{product.stock}</span>
                        {product.stock === 0 ? (
                          <span className={`${ADMIN_BADGE_DANGER} ml-2`}>Out of stock</span>
                        ) : product.stock <= LOW_STOCK_HINT ? (
                          <span className={`${ADMIN_BADGE_WARN} ml-2`}>Low</span>
                        ) : null}
                      </td>
                      <td className={ADMIN_TD}>
                        <span
                          className={product.is_active ? ADMIN_BADGE_SUCCESS : ADMIN_BADGE_MUTED}
                        >
                          {product.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className={`${ADMIN_TD} whitespace-nowrap text-muted`}>
                        {formatDateTime(product.updated_at)}
                      </td>
                      <td className={`${ADMIN_TD} text-right whitespace-nowrap`}>
                        <div className="inline-flex items-center gap-3">
                          <Link to={editPath} className={ADMIN_BTN_LINK}>
                            Edit
                          </Link>
                          {canDelete ? (
                            <button
                              type="button"
                              className={ADMIN_LINK_BUTTON_DANGER}
                              onClick={() => void handleDelete(product)}
                              disabled={deletingSlug !== null}
                            >
                              {deleting ? 'Deleting…' : 'Delete'}
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            pageSize={ADMIN_PAGE_SIZE}
            count={data.count}
            onPageChange={(next) => applyFilters({ page: next })}
          />
        </>
      ) : data ? (
        <div className={`${ADMIN_CARD_PAD} text-center`}>
          <p className="mb-2 text-[1rem] font-semibold">
            {search ? 'No products match that search.' : 'No products yet.'}
          </p>
          <p className="m-0 text-[0.9rem] text-muted">
            {search
              ? 'Try a different name or category, or clear the search.'
              : 'Create your first product to start filling the storefront.'}
          </p>
        </div>
      ) : null}
    </div>
  );
}
