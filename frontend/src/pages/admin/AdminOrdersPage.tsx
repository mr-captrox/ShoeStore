import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ADMIN_PAGE_SIZE, getAdminOrders } from '../../api/admin';
import { OrderStatusBadge } from '../../components/admin/OrderStatusBadge';
import { Pagination } from '../../components/admin/Pagination';
import { useApiResource } from '../../hooks/useApiResource';
import {
  ADMIN_BTN_LINK,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_PAD,
  ADMIN_FILTER_BAR,
  ADMIN_H1,
  ADMIN_INPUT,
  ADMIN_LABEL,
  ADMIN_ROW,
  ADMIN_TABLE,
  ADMIN_TABLE_WRAP,
  ADMIN_TD,
  ADMIN_TH,
} from '../../lib/adminUi';
import { formatDateTime, titleCase } from '../../lib/format';
import { formatBDT } from '../../lib/money';
import { ORDER_STATUSES } from '../../lib/orders';
import { ALERT_ERROR } from '../../lib/ui';
import { readPageParam } from '../../lib/urlParams';

export function AdminOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') ?? '';
  const search = searchParams.get('search') ?? '';
  const page = readPageParam(searchParams.get('page'));

  const resource = useApiResource(
    JSON.stringify(['orders', status, search, page]),
    (signal) =>
      getAdminOrders(
        { status: status || undefined, search: search || undefined, page },
        signal,
      ),
    'Could not load orders. Please try again.',
  );
  const { data, loading, error, reload } = resource;

  const applyFilters = (next: { status?: string; search?: string; page?: number }) => {
    const nextStatus = next.status !== undefined ? next.status : status;
    const nextSearch = next.search !== undefined ? next.search : search;
    const nextPage = next.page !== undefined ? next.page : 1;
    const params = new URLSearchParams();
    if (nextStatus) params.set('status', nextStatus);
    if (nextSearch) params.set('search', nextSearch);
    if (nextPage > 1) params.set('page', String(nextPage));
    setSearchParams(params);
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    applyFilters({ search: String(formData.get('search') ?? '').trim() });
  };

  const hasFilters = Boolean(status || search);

  return (
    <div>
      <h1 className={ADMIN_H1}>Orders</h1>
      <p className="mb-6 max-w-[46rem] text-[0.95rem] text-muted">
        Review incoming orders, update fulfilment status and keep customer details accurate.
      </p>

      <div className={ADMIN_FILTER_BAR}>
        <form onSubmit={handleSearch} className="flex min-w-[240px] flex-1 flex-wrap items-end gap-2">
          <div className="min-w-[200px] flex-1">
            <label htmlFor="orders-search" className={ADMIN_LABEL}>
              Search
            </label>
            <input
              key={search}
              id="orders-search"
              name="search"
              type="search"
              className={ADMIN_INPUT}
              placeholder="Order number, name, email or phone"
              defaultValue={search}
            />
          </div>
          <button type="submit" className={ADMIN_BTN_SECONDARY}>
            Search
          </button>
        </form>
        <div className="min-w-[170px]">
          <label htmlFor="orders-status" className={ADMIN_LABEL}>
            Status
          </label>
          <select
            id="orders-status"
            className={ADMIN_INPUT}
            value={status}
            onChange={(event) => applyFilters({ status: event.target.value })}
          >
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((option) => (
              <option key={option} value={option}>
                {titleCase(option)}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className={ADMIN_BTN_SECONDARY}
          onClick={reload}
          disabled={loading}
        >
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
        {hasFilters ? (
          <button
            type="button"
            className={ADMIN_BTN_SECONDARY}
            onClick={() => applyFilters({ status: '', search: '' })}
          >
            Clear filters
          </button>
        ) : null}
      </div>

      {error ? (
        <div className={`${ALERT_ERROR} mb-4 flex flex-wrap items-center gap-3`} role="alert">
          <span>{error}</span>
          <button type="button" className="cursor-pointer font-semibold underline" onClick={reload}>
            Try again
          </button>
        </div>
      ) : null}

      {loading && !data ? (
        <p className="my-4 text-muted" role="status">
          Loading orders…
        </p>
      ) : data && data.results.length > 0 ? (
        <>
          <div className={ADMIN_TABLE_WRAP}>
            <table className={ADMIN_TABLE}>
              <thead>
                <tr>
                  <th className={ADMIN_TH}>Order</th>
                  <th className={ADMIN_TH}>Customer</th>
                  <th className={ADMIN_TH}>Units</th>
                  <th className={ADMIN_TH}>Total</th>
                  <th className={ADMIN_TH}>Status</th>
                  <th className={`${ADMIN_TH} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.results.map((order) => {
                  const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
                  const detailPath = `/admin/orders/${encodeURIComponent(order.order_number)}`;
                  return (
                    <tr key={order.order_number} className={ADMIN_ROW}>
                      <td className={ADMIN_TD}>
                        <Link to={detailPath} className="font-semibold">
                          {order.order_number}
                        </Link>
                        <div className="text-[0.78rem] text-muted">
                          {formatDateTime(order.created_at)}
                        </div>
                      </td>
                      <td className={ADMIN_TD}>
                        <div className="font-semibold">{order.full_name}</div>
                        <div className="text-[0.78rem] text-muted">{order.phone}</div>
                      </td>
                      <td className={`${ADMIN_TD} whitespace-nowrap`}>
                        {units} {units === 1 ? 'unit' : 'units'}
                      </td>
                      <td className={`${ADMIN_TD} font-semibold whitespace-nowrap`}>
                        {formatBDT(order.total)}
                      </td>
                      <td className={ADMIN_TD}>
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className={`${ADMIN_TD} text-right whitespace-nowrap`}>
                        <Link to={detailPath} className={ADMIN_BTN_LINK}>
                          Manage →
                        </Link>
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
          <p className="mb-2 text-[1rem] font-semibold">No orders match these filters.</p>
          <p className="m-0 text-[0.9rem] text-muted">
            Try clearing the search or choosing another status.
          </p>
        </div>
      ) : null}
    </div>
  );
}
