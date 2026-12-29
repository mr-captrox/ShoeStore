export interface CheckoutFields {
  full_name: string;
  email: string;
  phone: string;
  address: string;
  note: string;
}

export type CheckoutFieldName = keyof CheckoutFields;
export type CheckoutErrors = Partial<Record<CheckoutFieldName, string>>;

export const EMPTY_CHECKOUT_FIELDS: CheckoutFields = {
  full_name: '',
  email: '',
  phone: '',
  address: '',
  note: '',
};

export const CHECKOUT_FIELD_ORDER: CheckoutFieldName[] = [
  'full_name',
  'email',
  'phone',
  'address',
  'note',
];

const BD_MOBILE_RE = /^(?:\+?880|0)(1[3-9]\d{8})$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeBangladeshiPhone(raw: string): string | null {
  const m = BD_MOBILE_RE.exec(raw.replace(/[\s\-.]/g, ''));
  return m ? `0${m[1]}` : null;
}

export function validateCheckoutFields(vals: CheckoutFields): CheckoutErrors {
  const errs: CheckoutErrors = {};
  const name = vals.full_name.trim();
  const email = vals.email.trim();
  const phone = vals.phone.trim();
  const addr = vals.address.trim();
  const note = vals.note.trim();

  if (!name) errs.full_name = 'Please tell us your full name.';
  else if (name.length < 2) errs.full_name = 'Your name should be at least 2 characters.';
  else if (name.length > 120) errs.full_name = 'Please keep your name under 120 characters.';

  if (!email) errs.email = 'We need an email address to send your order confirmation.';
  else if (email.length > 254 || !EMAIL_RE.test(email)) {
    errs.email = 'That email address doesn’t look quite right. Try name@example.com.';
  }

  if (!phone) errs.phone = 'A mobile number helps us arrange your delivery.';
  else if (!normalizeBangladeshiPhone(phone)) {
    errs.phone = 'Enter a Bangladeshi mobile number, for example 01712345678.';
  }

  if (!addr) errs.address = 'Please add a delivery address.';
  else if (addr.length < 10) {
    errs.address =
      'Add a little more detail — house, road, area or landmark — so your order finds you.';
  } else if (addr.length > 500) {
    errs.address = 'Please keep the delivery address under 500 characters.';
  }

  if (note.length > 500) errs.note = 'Please keep your note under 500 characters.';

  return errs;
}

export function hasCheckoutErrors(errs: CheckoutErrors): boolean {
  return Object.values(errs).some(Boolean);
}
