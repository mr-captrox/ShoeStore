import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/cart-context';
import {
  CHECKOUT_FIELD_ORDER,
  EMPTY_CHECKOUT_FIELDS,
  hasCheckoutErrors,
  validateCheckoutFields,
} from '../lib/validation';
import type { CheckoutErrors, CheckoutFieldName, CheckoutFields } from '../lib/validation';
import { saveOrderConfirmation } from '../lib/storage';
import { createOrder, isApiError } from '../api/client';
import { ALERT_ERROR, BTN_BLOCK, BTN_PRIMARY } from '../lib/ui';

const LABELS: Record<CheckoutFieldName, string> = {
  full_name: 'Full name',
  email: 'Email',
  phone: 'Mobile number',
  address: 'Delivery address',
  note: 'Order note (optional)',
};

const AUTOCOMPLETE: Partial<Record<CheckoutFieldName, string>> = {
  full_name: 'name',
  email: 'email',
  phone: 'tel',
  address: 'street-address',
};

const FIELD_NAMES: ReadonlyArray<CheckoutFieldName> = [
  'full_name',
  'email',
  'phone',
  'address',
  'note',
];

const FIELD_CONTROL = 'w-full rounded-[0.4rem] border bg-white px-[0.7rem] py-[0.6rem] text-ink';

export function CheckoutForm() {
  const { state, clearCart } = useCart();
  const navigate = useNavigate();
  const [values, setValues] = useState<CheckoutFields>(EMPTY_CHECKOUT_FIELDS);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const setField = (field: CheckoutFieldName, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError(null);
    const fieldErrors = validateCheckoutFields(values);
    setErrors(fieldErrors);
    if (hasCheckoutErrors(fieldErrors)) return;

    setLoading(true);
    try {
      const order = await createOrder({
        full_name: values.full_name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
        note: values.note.trim(),
        items: state.lines.map((line) => ({
          product_id: line.product_id,
          size: line.size,
          quantity: line.quantity,
        })),
      });
      saveOrderConfirmation(order);
      clearCart();
      navigate('/order-confirmation', { state: { order }, replace: true });
    } catch (error) {
      if (isApiError(error)) {
        setApiError(error.message);
        if (error.fieldErrors) {
          const mapped: CheckoutErrors = {};
          for (const [field, messages] of Object.entries(error.fieldErrors)) {
            const first = messages[0];
            if (!first) continue;
            if (FIELD_NAMES.includes(field as CheckoutFieldName)) {
              mapped[field as CheckoutFieldName] = first;
            }
          }
          setErrors((prev) => ({ ...prev, ...mapped }));
        }
      } else {
        setApiError('Something went wrong while placing your order. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {apiError ? (
        <p className={`${ALERT_ERROR} mb-[0.9rem]`} role="alert">
          {apiError}
        </p>
      ) : null}
      {CHECKOUT_FIELD_ORDER.map((field) => {
        const error = errors[field];
        const isTextArea = field === 'address' || field === 'note';
        const controlClass = `${FIELD_CONTROL} ${error ? 'border-danger' : 'border-line-strong'}`;
        return (
          <div key={field} className="mb-4">
            <label
              htmlFor={`checkout-${field}`}
              className="mb-[0.3rem] block text-[0.88rem] font-semibold"
            >
              {LABELS[field]}
            </label>
            {isTextArea ? (
              <textarea
                id={`checkout-${field}`}
                name={field}
                className={`${controlClass} resize-y`}
                value={values[field]}
                onChange={(event) => setField(field, event.target.value)}
                rows={field === 'note' ? 3 : 4}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `checkout-${field}-error` : undefined}
                disabled={loading}
              />
            ) : (
              <input
                id={`checkout-${field}`}
                name={field}
                className={controlClass}
                type={field === 'email' ? 'email' : 'text'}
                inputMode={field === 'phone' ? 'tel' : field === 'email' ? 'email' : undefined}
                value={values[field]}
                onChange={(event) => setField(field, event.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `checkout-${field}-error` : undefined}
                disabled={loading}
                autoComplete={AUTOCOMPLETE[field]}
              />
            )}
            {error ? (
              <p className="mt-[0.3rem] text-[0.83rem] text-danger" id={`checkout-${field}-error`} role="alert">
                {error}
              </p>
            ) : null}
          </div>
        );
      })}
      <button type="submit" className={`${BTN_PRIMARY} ${BTN_BLOCK}`} disabled={loading}>
        {loading ? 'Placing order…' : 'Place order'}
      </button>
    </form>
  );
}
