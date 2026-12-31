import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoaderCircle, Mail, MapPin, Phone, Send, StickyNote, User } from 'lucide-react';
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
import { ALERT_ERROR, BTN_BLOCK, BTN_PRIMARY, INPUT } from '../lib/ui';

const LABELS: Record<CheckoutFieldName, string> = {
  full_name: 'Full name',
  email: 'Email',
  phone: 'Mobile number',
  address: 'Delivery address',
  note: 'Order note (optional)',
};

const PLACEHOLDERS: Record<CheckoutFieldName, string> = {
  full_name: 'e.g. Nusrat Jahan',
  email: 'you@example.com',
  phone: '01712345678',
  address: 'House, road, area, city',
  note: 'Delivery instructions or anything we should know…',
};

const ICONS: Record<CheckoutFieldName, typeof User> = {
  full_name: User,
  email: Mail,
  phone: Phone,
  address: MapPin,
  note: StickyNote,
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
        <p className={`${ALERT_ERROR} mb-4`} role="alert">
          {apiError}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        {CHECKOUT_FIELD_ORDER.map((field) => {
          const error = errors[field];
          const isTextArea = field === 'address' || field === 'note';
          const Icon = ICONS[field];
          const controlClass = `${INPUT} pl-10 ${error ? 'border-danger focus:border-danger focus:ring-danger/15' : ''}`;
          const wrapperClass = isTextArea ? 'sm:col-span-2 mb-4' : 'mb-4';
          return (
            <div key={field} className={wrapperClass}>
              <label
                htmlFor={`checkout-${field}`}
                className="mb-1.5 block text-[0.85rem] font-bold text-ink"
              >
                {LABELS[field]}
              </label>
              <div className="relative">
                <Icon
                  size={16}
                  className={`pointer-events-none absolute left-3.5 ${
                    isTextArea ? 'top-3.5' : 'top-1/2 -translate-y-1/2'
                  } text-muted`}
                  aria-hidden="true"
                />
                {isTextArea ? (
                  <textarea
                    id={`checkout-${field}`}
                    name={field}
                    className={`${controlClass} resize-y`}
                    placeholder={PLACEHOLDERS[field]}
                    value={values[field]}
                    onChange={(event) => setField(field, event.target.value)}
                    rows={3}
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
                    inputMode={
                      field === 'phone' ? 'tel' : field === 'email' ? 'email' : undefined
                    }
                    placeholder={PLACEHOLDERS[field]}
                    value={values[field]}
                    onChange={(event) => setField(field, event.target.value)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `checkout-${field}-error` : undefined}
                    disabled={loading}
                    autoComplete={AUTOCOMPLETE[field]}
                  />
                )}
              </div>
              {error ? (
                <p
                  className="mt-1.5 text-[0.82rem] font-medium text-danger"
                  id={`checkout-${field}-error`}
                  role="alert"
                >
                  {error}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      <button
        type="submit"
        className={`${BTN_PRIMARY} ${BTN_BLOCK} mt-2 py-3 text-[0.98rem]`}
        disabled={loading}
      >
        {loading ? (
          <>
            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
            Placing order…
          </>
        ) : (
          <>
            Place order
            <Send size={16} aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
