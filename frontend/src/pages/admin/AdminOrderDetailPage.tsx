import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getAdminOrder, updateAdminOrder } from '../../api/admin';
import { isApiError } from '../../api/client';
import { OrderStatusBadge } from '../../components/admin/OrderStatusBadge';
import { useApiResource } from '../../hooks/useApiResource';
import {
  ADMIN_BTN_LINK,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD,
  ADMIN_CARD_PAD,
  ADMIN_ERROR,
  ADMIN_FIELD,
  ADMIN_H1,
  ADMIN_HINT,
  ADMIN_INPUT,
  ADMIN_LABEL,
  ADMIN_TEXTAREA,
} from '../../lib/adminUi';
import { formatDateTime, titleCase } from '../../lib/format';
import { formatBDT } from '../../lib/money';
import { ORDER_STATUSES } from '../../lib/orders';
import { ALERT_ERROR, ALERT_SUCCESS, SUMMARY_ROW, SUMMARY_TOTAL } from '../../lib/ui';
import type { Order, OrderStatus, OrderUpdatePayload } from '../../types/api';

interface OrderFormState {
  status: OrderStatus;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  note: string;
}

function formFromOrder(order: Order): OrderFormState {
  return {
    status: order.status,
    full_name: order.full_name,
    email: order.email,
    phone: order.phone,
    address: order.address,
    note: order.note,
  };
}

interface OrderEditorProps {
  order: Order;
  notice: string | null;
  onDirty: () => void;
  onSaved: (updated: Order, message: string) => void;
}

function OrderEditor({ order, notice, onDirty, onSaved }: OrderEditorProps) {
  const [form, setForm] = useState<OrderFormState>(() => formFromOrder(order));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [info, setInfo] = useState<string | null>(null);

  const updateField = (patch: Partial<OrderFormState>) => {
    setForm((previous) => ({ ...previous, ...patch }));
    setSaveError(null);
    setFieldErrors({});
    setInfo(null);
    onDirty();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaveError(null);
    setFieldErrors({});
    setInfo(null);

    const payload: OrderUpdatePayload = {};
    if (form.status !== order.status) payload.status = form.status;
    const textFields = ['full_name', 'email', 'phone', 'address', 'note'] as const;
    for (const field of textFields) {
      const nextValue = form[field].trim();
      if (nextValue !== order[field]) payload[field] = nextValue;
    }

    if (Object.keys(payload).length === 0) {
      setInfo('No changes to save.');
      return;
    }
    if (
      payload.status === 'cancelled' &&
      !window.confirm('Cancel this order and return its items to stock? This cannot be undone.')
    ) {
      return;
    }

    setSaving(true);
    try {
      const updated = await updateAdminOrder(order.order_number, payload);
      onSaved(
        updated,
        payload.status === 'cancelled'
          ? 'Order cancelled and stock returned.'
          : 'Order updated.',
      );
    } catch (err) {
      if (isApiError(err)) {
        const errors = err.fieldErrors;
        setFieldErrors(errors);
        const generic =
          errors.non_field_errors?.[0] ??
          errors.detail?.[0] ??
          (Object.keys(errors).length === 0 ? err.message : null);
        setSaveError(generic);
      } else {
        setSaveError('Could not update this order. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setForm(formFromOrder(order));
    setSaveError(null);
    setFieldErrors({});
    setInfo(null);
    onDirty();
  };

  const fieldError = (field: string) => {
    const messages = fieldErrors[field];
    if (!messages || messages.length === 0) return null;
    return (
      <p className={ADMIN_ERROR} role="alert">
        {messages.join(' ')}
      </p>
    );
  };

  return (
    <form onSubmit={handleSubmit} className={`${ADMIN_CARD} p-5`} aria-label="Manage order" noValidate>
      <h2 className="mb-4 text-[1.1rem] font-semibold">Manage order</h2>

      {notice ? (
        <p className={`${ALERT_SUCCESS} mb-4`} role="status">
          {notice}
        </p>
      ) : null}
      {info ? (
        <p className="mb-4 rounded-[0.45rem] border border-line bg-well px-4 py-3 text-[0.88rem] text-muted" role="status">
          {info}
        </p>
      ) : null}
      {saveError ? (
        <p className={`${ALERT_ERROR} mb-4`} role="alert">
          {saveError}
        </p>
      ) : null}
      {order.status === 'cancelled' ? (
        <p className="mb-4 rounded-[0.4rem] border border-line bg-well px-4 py-3 text-[0.88rem] text-muted">
          This order is cancelled. Its status cannot be reopened and stock has already been
          returned.
        </p>
      ) : null}

      <div className={ADMIN_FIELD}>
        <label htmlFor="order-status" className={ADMIN_LABEL}>
          Status
        </label>
        <select
          id="order-status"
          className={ADMIN_INPUT}
          value={form.status}
          onChange={(event) => updateField({ status: event.target.value as OrderStatus })}
          disabled={saving || order.status === 'cancelled'}
        >
          {ORDER_STATUSES.map((option) => (
            <option key={option} value={option}>
              {titleCase(option)}
            </option>
          ))}
        </select>
        {form.status === 'cancelled' && order.status !== 'cancelled' ? (
          <p className={ADMIN_HINT}>
            Cancelling returns every item to stock and cannot be undone.
          </p>
        ) : null}
        {fieldError('status')}
      </div>

      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <div className={ADMIN_FIELD}>
          <label htmlFor="order-full-name" className={ADMIN_LABEL}>
            Full name
          </label>
          <input
            id="order-full-name"
            className={ADMIN_INPUT}
            value={form.full_name}
            onChange={(event) => updateField({ full_name: event.target.value })}
            disabled={saving}
            aria-invalid={fieldErrors.full_name ? true : undefined}
          />
          {fieldError('full_name')}
        </div>
        <div className={ADMIN_FIELD}>
          <label htmlFor="order-phone" className={ADMIN_LABEL}>
            Phone
          </label>
          <input
            id="order-phone"
            className={ADMIN_INPUT}
            value={form.phone}
            onChange={(event) => updateField({ phone: event.target.value })}
            disabled={saving}
            aria-invalid={fieldErrors.phone ? true : undefined}
          />
          {fieldError('phone')}
        </div>
      </div>

      <div className={ADMIN_FIELD}>
        <label htmlFor="order-email" className={ADMIN_LABEL}>
          Email
        </label>
        <input
          id="order-email"
          type="email"
          className={ADMIN_INPUT}
          value={form.email}
          onChange={(event) => updateField({ email: event.target.value })}
          disabled={saving}
          aria-invalid={fieldErrors.email ? true : undefined}
        />
        {fieldError('email')}
      </div>

      <div className={ADMIN_FIELD}>
        <label htmlFor="order-address" className={ADMIN_LABEL}>
          Delivery address
        </label>
        <textarea
          id="order-address"
          rows={3}
          className={ADMIN_TEXTAREA}
          value={form.address}
          onChange={(event) => updateField({ address: event.target.value })}
          disabled={saving}
          aria-invalid={fieldErrors.address ? true : undefined}
        />
        {fieldError('address')}
      </div>

      <div className={ADMIN_FIELD}>
        <label htmlFor="order-note" className={ADMIN_LABEL}>
          Order note
        </label>
        <textarea
          id="order-note"
          rows={2}
          className={ADMIN_TEXTAREA}
          value={form.note}
          onChange={(event) => updateField({ note: event.target.value })}
          disabled={saving}
          aria-invalid={fieldErrors.note ? true : undefined}
        />
        {fieldError('note')}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={ADMIN_BTN_PRIMARY} disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        <button type="button" className={ADMIN_BTN_SECONDARY} onClick={resetForm} disabled={saving}>
          Reset
        </button>
      </div>
    </form>
  );
}

export function AdminOrderDetailPage() {
  const { orderNumber = '' } = useParams();
  const resource = useApiResource<Order>(
    orderNumber ? `order:${orderNumber}` : null,
    (signal) => getAdminOrder(orderNumber, signal),
    'Could not load this order.',
  );
  const { data, loading, error, status, reload } = resource;

  const [saved, setSaved] = useState<{ key: string; order: Order } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const order = saved && saved.key === orderNumber ? saved.order : data;
  const notFound = status === 404;

  const handleSaved = (updated: Order, message: string) => {
    setSaved({ key: orderNumber, order: updated });
    setNotice(message);
  };

  return (
    <div>
      <Link to="/admin/orders" className={ADMIN_BTN_LINK}>
        ← Back to orders
      </Link>

      {notFound ? (
        <div className={`${ADMIN_CARD_PAD} mt-4 max-w-[560px]`}>
          <h1 className={ADMIN_H1}>Order not found</h1>
          <p className="mb-5 text-[0.93rem] text-muted">
            We couldn’t find an order with that number. It may have been deleted.
          </p>
          <Link to="/admin/orders" className={ADMIN_BTN_SECONDARY}>
            Back to orders
          </Link>
        </div>
      ) : loading && !order ? (
        <p className="my-6 text-muted" role="status">
          Loading order…
        </p>
      ) : error && !order ? (
        <div className={`${ALERT_ERROR} mt-4 flex flex-wrap items-center gap-3`} role="alert">
          <span>{error}</span>
          <button type="button" className="cursor-pointer font-semibold underline" onClick={reload}>
            Try again
          </button>
        </div>
      ) : order ? (
        <>
          <div className="mt-3 mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="m-0 text-[1.75rem] font-semibold text-ink">{order.order_number}</h1>
                <OrderStatusBadge status={order.status} />
              </div>
              <p className="m-0 text-[0.87rem] text-muted">
                Placed {formatDateTime(order.created_at)} · Updated{' '}
                {formatDateTime(order.updated_at)}
                {order.updated_by ? ` by ${order.updated_by}` : ''}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-6 min-[980px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="flex flex-col gap-5">
              <section className={ADMIN_CARD}>
                <h2 className="border-b border-line px-5 py-4 text-[1.1rem] font-semibold">
                  Items
                </h2>
                <ul className="m-0 list-none divide-y divide-line p-0">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex items-start justify-between gap-4 px-5 py-3">
                      <div>
                        <div className="font-semibold">{item.product_name}</div>
                        <div className="text-[0.8rem] text-muted">
                          {item.quantity} × {formatBDT(item.unit_price)}
                          {item.size !== null ? ` · EU ${item.size}` : ''}
                        </div>
                      </div>
                      <div className="font-semibold whitespace-nowrap">
                        {formatBDT(item.line_total)}
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-line px-5 py-4">
                  <div className={SUMMARY_ROW}>
                    <span>Subtotal</span>
                    <span>{formatBDT(order.subtotal)}</span>
                  </div>
                  <div className={SUMMARY_ROW}>
                    <span>Delivery</span>
                    <span>
                      {Number(order.delivery_fee) === 0
                        ? 'Complimentary'
                        : formatBDT(order.delivery_fee)}
                    </span>
                  </div>
                  <div className={SUMMARY_TOTAL}>
                    <span>Total</span>
                    <span>{formatBDT(order.total)}</span>
                  </div>
                </div>
              </section>

              <section className={`${ADMIN_CARD} p-5`}>
                <h2 className="mb-3 text-[1.1rem] font-semibold">Delivery details</h2>
                <dl className="m-0 grid grid-cols-1 gap-y-2 text-[0.9rem] sm:grid-cols-[120px_minmax(0,1fr)]">
                  <dt className="text-muted">Recipient</dt>
                  <dd className="m-0 font-semibold">{order.full_name}</dd>
                  <dt className="text-muted">Phone</dt>
                  <dd className="m-0">{order.phone}</dd>
                  <dt className="text-muted">Email</dt>
                  <dd className="m-0 break-all">{order.email}</dd>
                  <dt className="text-muted">Address</dt>
                  <dd className="m-0 whitespace-pre-line">{order.address}</dd>
                  {order.note ? (
                    <>
                      <dt className="text-muted">Customer note</dt>
                      <dd className="m-0 whitespace-pre-line">{order.note}</dd>
                    </>
                  ) : null}
                </dl>
              </section>
            </div>

            <OrderEditor
              key={`${order.order_number}:${order.updated_at}`}
              order={order}
              notice={notice}
              onDirty={() => setNotice(null)}
              onSaved={handleSaved}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
