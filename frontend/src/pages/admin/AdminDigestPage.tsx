import { useSearchParams } from 'react-router-dom';
import { ADMIN_PAGE_SIZE, getDigest, getDigests, getLatestDigest } from '../../api/admin';
import { OrderStatusBadge } from '../../components/admin/OrderStatusBadge';
import { Pagination } from '../../components/admin/Pagination';
import { useApiResource } from '../../hooks/useApiResource';
import {
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD,
  ADMIN_CARD_PAD,
  ADMIN_EMPTY,
  ADMIN_H1,
  ADMIN_LINK_BUTTON,
  ADMIN_PAGE_HEAD,
  ADMIN_ROW,
  ADMIN_STAT_CARD,
  ADMIN_STAT_GRID,
  ADMIN_STAT_LABEL,
  ADMIN_STAT_VALUE,
  ADMIN_TABLE,
  ADMIN_TABLE_WRAP,
  ADMIN_TD,
  ADMIN_TH,
} from '../../lib/adminUi';
import { formatDateTime, formatDayLong, formatDayShort } from '../../lib/format';
import { formatBDT } from '../../lib/money';
import { ORDER_STATUSES } from '../../lib/orders';
import { ALERT_ERROR } from '../../lib/ui';
import { readPageParam } from '../../lib/urlParams';
import type { DailyDigest, PaginatedResponse } from '../../types/api';

function statusKeys(breakdown: Record<string, number>): string[] {
  const known: string[] = ORDER_STATUSES.filter((status) => status in breakdown);
  const extra = Object.keys(breakdown).filter((key) => !known.includes(key));
  return [...known, ...extra];
}

export function AdminDigestPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedDay = searchParams.get('day') ?? '';
  const historyPage = readPageParam(searchParams.get('page'));

  const digestResource = useApiResource<DailyDigest>(
    selectedDay ? `digest:day:${selectedDay}` : 'digest:latest',
    (signal) => (selectedDay ? getDigest(selectedDay, signal) : getLatestDigest(signal)),
    'Could not load the daily digest.',
  );
  const historyResource = useApiResource<PaginatedResponse<DailyDigest>>(
    `digests:page:${historyPage}`,
    (signal) => getDigests({ page: historyPage }, signal),
    'Could not load digest history.',
  );

  const digest = digestResource.data;
  const loadingDigest = digestResource.loading;
  const digestError = digestResource.error;
  const missing =
    digestResource.status === 404 ? (selectedDay ? 'day' : 'latest') : null;

  const history = historyResource.data;
  const historyLoading = historyResource.loading;
  const historyError = historyResource.error;

  const refresh = () => {
    digestResource.reload();
    historyResource.reload();
  };

  const updateParams = (next: { day?: string | null; page?: number | null }) => {
    const params = new URLSearchParams(searchParams);
    if (next.day !== undefined) {
      if (next.day) params.set('day', next.day);
      else params.delete('day');
    }
    if (next.page !== undefined) {
      if (next.page && next.page > 1) params.set('page', String(next.page));
      else params.delete('page');
    }
    setSearchParams(params);
  };

  const viewLatest = () => updateParams({ day: null });
  const viewDay = (day: string) => updateParams({ day });

  return (
    <div>
      <div className={ADMIN_PAGE_HEAD}>
        <div>
          <h1 className={ADMIN_H1}>Daily digest</h1>
          <p className="mb-0 max-w-[46rem] text-[0.95rem] text-muted">
            The previous day’s sales, top products and low stock, summarised each night at 00:05
            (Asia/Dhaka) by Celery beat.
          </p>
        </div>
        <button
          type="button"
          className={ADMIN_BTN_SECONDARY}
          onClick={refresh}
          disabled={loadingDigest && historyLoading}
        >
          {loadingDigest && historyLoading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {digestError ? (
        <div className={`${ALERT_ERROR} mb-4 flex flex-wrap items-center gap-3`} role="alert">
          <span>{digestError}</span>
          <button
            type="button"
            className="cursor-pointer font-semibold underline"
            onClick={digestResource.reload}
          >
            Try again
          </button>
        </div>
      ) : null}

      {missing === 'latest' ? (
        <div className={`${ADMIN_EMPTY} mb-6`}>
          <h2 className="mb-2 text-[1.2rem] font-semibold">No daily digest yet</h2>
          <p className="mx-auto mb-0 max-w-[34rem] text-[0.93rem] text-muted">
            Digests are generated automatically every night for the previous day. You can also
            generate one from the backend with{' '}
            <code className="rounded bg-well px-1.5 py-0.5 text-[0.82rem]">
              python manage.py generate_digest
            </code>
            .
          </p>
        </div>
      ) : missing === 'day' ? (
        <div className={`${ADMIN_EMPTY} mb-6`}>
          <h2 className="mb-2 text-[1.2rem] font-semibold">
            No digest for {formatDayLong(selectedDay)}
          </h2>
          <p className="mb-4 text-[0.93rem] text-muted">
            Pick another day from the history below, or jump back to the latest digest.
          </p>
          <button type="button" className={ADMIN_BTN_SECONDARY} onClick={viewLatest}>
            View latest digest
          </button>
        </div>
      ) : loadingDigest && !digest ? (
        <p className="my-4 text-muted" role="status">
          Loading daily digest…
        </p>
      ) : digest ? (
        <>
          <div className={ADMIN_PAGE_HEAD}>
            <div>
              <h2 className="mb-1 text-[1.35rem] font-semibold">{formatDayLong(digest.day)}</h2>
              <p className="m-0 text-[0.85rem] text-muted">
                Generated {formatDateTime(digest.generated_at)}
              </p>
            </div>
            {selectedDay ? (
              <button type="button" className={ADMIN_LINK_BUTTON} onClick={viewLatest}>
                View latest
              </button>
            ) : null}
          </div>

          <div className={ADMIN_STAT_GRID}>
            <div className={ADMIN_STAT_CARD}>
              <div className={ADMIN_STAT_LABEL}>Orders placed</div>
              <div className={ADMIN_STAT_VALUE}>{digest.orders_count}</div>
            </div>
            <div className={ADMIN_STAT_CARD}>
              <div className={ADMIN_STAT_LABEL}>Revenue</div>
              <div className={ADMIN_STAT_VALUE}>{formatBDT(digest.revenue)}</div>
            </div>
            <div className={ADMIN_STAT_CARD}>
              <div className={ADMIN_STAT_LABEL}>Avg order value</div>
              <div className={ADMIN_STAT_VALUE}>{formatBDT(digest.average_order_value)}</div>
            </div>
            <div className={ADMIN_STAT_CARD}>
              <div className={ADMIN_STAT_LABEL}>Units sold</div>
              <div className={ADMIN_STAT_VALUE}>{digest.units_sold}</div>
            </div>
            <div className={ADMIN_STAT_CARD}>
              <div className={ADMIN_STAT_LABEL}>Cancelled</div>
              <div className={ADMIN_STAT_VALUE}>{digest.cancelled_count}</div>
            </div>
          </div>

          <section className={`${ADMIN_CARD_PAD} mb-6`}>
            <h2 className="mb-3 text-[1.15rem] font-semibold">Daily brief</h2>
            <p className="m-0 text-[0.98rem] leading-[1.65] whitespace-pre-line">
              {digest.summary}
            </p>
          </section>

          <div className="mb-6 grid grid-cols-1 items-start gap-6 min-[900px]:grid-cols-2">
            <section className={ADMIN_CARD}>
              <h2 className="border-b border-line px-5 py-4 text-[1.1rem] font-semibold">
                Top products
              </h2>
              {digest.top_products.length > 0 ? (
                <ul className="m-0 list-none divide-y divide-line p-0">
                  {digest.top_products.map((item, index) => (
                    <li
                      key={`${item.product_id ?? 'deleted'}-${item.name}-${index}`}
                      className="flex items-start justify-between gap-4 px-5 py-3"
                    >
                      <div>
                        <div className="font-semibold">{item.name}</div>
                        <div className="text-[0.8rem] text-muted">
                          {item.quantity} {item.quantity === 1 ? 'unit' : 'units'} sold
                        </div>
                      </div>
                      <div className="font-semibold whitespace-nowrap">
                        {formatBDT(item.revenue)}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="m-0 px-5 py-4 text-[0.9rem] text-muted">
                  No products were sold on this day.
                </p>
              )}
            </section>

            <section className={ADMIN_CARD}>
              <h2 className="border-b border-line px-5 py-4 text-[1.1rem] font-semibold">
                Low stock
              </h2>
              {digest.low_stock.length > 0 ? (
                <ul className="m-0 list-none divide-y divide-line p-0">
                  {digest.low_stock.map((item) => (
                    <li
                      key={item.product_id}
                      className="flex items-start justify-between gap-4 px-5 py-3"
                    >
                      <div>
                        <div className="font-semibold">{item.name}</div>
                        <div className="font-mono text-[0.76rem] text-muted">{item.slug}</div>
                      </div>
                      <span
                        className={
                          item.stock === 0
                            ? 'inline-block shrink-0 rounded-full border border-[#ecc7c7] bg-[#fdf2f2] px-2.5 py-0.5 text-[0.72rem] font-bold tracking-wide text-[#c0392b] uppercase'
                            : 'inline-block shrink-0 rounded-full border border-[#f0d08a] bg-[#fff8e6] px-2.5 py-0.5 text-[0.72rem] font-bold tracking-wide text-[#8a5a00] uppercase'
                        }
                      >
                        {item.stock === 0 ? 'Out of stock' : `${item.stock} left`}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="m-0 px-5 py-4 text-[0.9rem] text-muted">
                  All active products are above the low-stock threshold.
                </p>
              )}
            </section>
          </div>

          <section className={`${ADMIN_CARD_PAD} mb-8`}>
            <h2 className="mb-4 text-[1.1rem] font-semibold">Order status breakdown</h2>
            <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-3 p-0">
              {statusKeys(digest.status_breakdown).map((status) => (
                <li key={status} className="flex items-center gap-2 text-[0.9rem]">
                  <OrderStatusBadge status={status} />
                  <span className="font-semibold">{digest.status_breakdown[status] ?? 0}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : null}

      <section className="mt-10">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-[1.15rem] font-semibold text-ink">Digest history</h2>
          {historyLoading && history ? (
            <span className="text-[0.82rem] text-muted" role="status">
              Updating…
            </span>
          ) : null}
        </div>

        {historyError ? (
          <div className={`${ALERT_ERROR} mb-4 flex flex-wrap items-center gap-3`} role="alert">
            <span>{historyError}</span>
            <button
              type="button"
              className="cursor-pointer font-semibold underline"
              onClick={historyResource.reload}
            >
              Try again
            </button>
          </div>
        ) : null}

        {historyLoading && !history ? (
          <p className="my-4 text-muted" role="status">
            Loading digest history…
          </p>
        ) : history && history.results.length > 0 ? (
          <>
            <div className={ADMIN_TABLE_WRAP}>
              <table className={ADMIN_TABLE}>
                <thead>
                  <tr>
                    <th className={ADMIN_TH}>Day</th>
                    <th className={ADMIN_TH}>Orders</th>
                    <th className={ADMIN_TH}>Units</th>
                    <th className={ADMIN_TH}>Revenue</th>
                    <th className={ADMIN_TH}>Summary</th>
                    <th className={ADMIN_TH}>Generated</th>
                  </tr>
                </thead>
                <tbody>
                  {history.results.map((item) => {
                    const isCurrent = digest?.day === item.day;
                    return (
                      <tr
                        key={item.day}
                        className={`${ADMIN_ROW} ${isCurrent ? 'bg-accent-soft' : ''}`}
                      >
                        <td className={`${ADMIN_TD} whitespace-nowrap`}>
                          <button
                            type="button"
                            className={ADMIN_LINK_BUTTON}
                            onClick={() => viewDay(item.day)}
                            aria-current={isCurrent ? 'true' : undefined}
                          >
                            {formatDayShort(item.day)}
                          </button>
                          <div className="font-mono text-[0.75rem] text-muted">{item.day}</div>
                        </td>
                        <td className={ADMIN_TD}>
                          {item.orders_count}
                          {item.cancelled_count > 0 ? (
                            <span className="ml-1 text-[0.78rem] text-muted">
                              ({item.cancelled_count} cancelled)
                            </span>
                          ) : null}
                        </td>
                        <td className={ADMIN_TD}>{item.units_sold}</td>
                        <td className={`${ADMIN_TD} font-semibold whitespace-nowrap`}>
                          {formatBDT(item.revenue)}
                        </td>
                        <td className={ADMIN_TD}>
                          <span className="line-clamp-1 block max-w-[22rem] text-[0.84rem] text-muted">
                            {item.summary}
                          </span>
                        </td>
                        <td className={`${ADMIN_TD} whitespace-nowrap text-muted`}>
                          {formatDateTime(item.generated_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              page={historyPage}
              pageSize={ADMIN_PAGE_SIZE}
              count={history.count}
              onPageChange={(next) => updateParams({ page: next })}
            />
          </>
        ) : history && !historyError ? (
          <div className={ADMIN_EMPTY}>
            <p className="m-0 text-[0.93rem] text-muted">No digests have been stored yet.</p>
          </div>
        ) : null}
      </section>
    </div>
  );
}
