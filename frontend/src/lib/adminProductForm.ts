import type { Product, ProductWritePayload } from '../types/api';

export interface ProductFormValues {
  name: string;
  category: string;
  description: string;
  price: string;
  stock: string;
  sizes: string;
  features: string;
  isActive: boolean;
}

export type ProductFieldKey =
  | 'name'
  | 'category'
  | 'description'
  | 'price'
  | 'stock'
  | 'sizes'
  | 'features'
  | 'image';

export const PRODUCT_FORM_FIELDS: ReadonlyArray<ProductFieldKey> = [
  'name',
  'category',
  'description',
  'price',
  'stock',
  'sizes',
  'features',
  'image',
];

export const EMPTY_PRODUCT_FORM: ProductFormValues = {
  name: '',
  category: '',
  description: '',
  price: '',
  stock: '0',
  sizes: '',
  features: '',
  isActive: true,
};

export function productToFormValues(p: Product): ProductFormValues {
  return {
    name: p.name,
    category: p.category.slug,
    description: p.description,
    price: p.price,
    stock: String(p.stock),
    sizes: p.sizes.join(', '),
    features: p.features.join('\n'),
    isActive: p.is_active,
  };
}

export interface ParsedNumberList {
  values: number[];
  error: string | null;
}

export function parseSizesInput(raw: string): ParsedNumberList {
  const toks = raw
    .split(/[,\s]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (toks.length === 0) return { values: [], error: null };

  const out: number[] = [];
  const seen = new Set<number>();
  for (const t of toks) {
    if (!/^\d+$/.test(t)) return { values: [], error: `“${t}” is not a whole EU size.` };
    const sz = Number.parseInt(t, 10);
    if (sz < 20 || sz > 60) {
      return { values: [], error: `EU sizes must be between 20 and 60 (got ${sz}).` };
    }
    if (seen.has(sz)) return { values: [], error: `Size ${sz} is listed more than once.` };
    seen.add(sz);
    out.push(sz);
  }
  if (out.length > 20) return { values: [], error: 'List at most 20 sizes.' };
  return { values: out.sort((a, b) => a - b), error: null };
}

export interface ParsedStringList {
  values: string[];
  error: string | null;
}

export function parseFeaturesInput(raw: string): ParsedStringList {
  const out = raw
    .split(/\r?\n/)
    .map((ln) => ln.trim())
    .filter(Boolean);
  if (out.length > 20) return { values: [], error: 'List at most 20 features.' };
  if (out.some((v) => v.length > 160)) {
    return { values: [], error: 'Each feature must be 160 characters or fewer.' };
  }
  return { values: out, error: null };
}

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const PRICE_RE = /^\d+(?:\.\d{1,2})?$/;

export type ProductFormErrors = Partial<Record<ProductFieldKey, string>>;

export interface ProductFormValidation {
  errors: ProductFormErrors;
  payload: ProductWritePayload | null;
}

export function validateProductForm(
  vals: ProductFormValues,
  image: File | null,
  opts: { requireImage: boolean },
): ProductFormValidation {
  const errors: ProductFormErrors = {};

  const name = vals.name.trim();
  if (name.length < 2) errors.name = 'Enter a product name of at least 2 characters.';
  else if (name.length > 140) errors.name = 'Keep the product name to 140 characters or fewer.';

  if (!vals.category) errors.category = 'Choose a category.';

  const desc = vals.description.trim();
  if (desc.length < 10) errors.description = 'Write a description of at least 10 characters.';

  const price = vals.price.trim();
  if (!PRICE_RE.test(price)) {
    errors.price = 'Enter a price like 4500 or 4500.00 (at most two decimals).';
  } else {
    const n = Number(price);
    if (!Number.isFinite(n) || n < 1) errors.price = 'Price must be at least ৳1.';
    else if (n > 99_999_999.99) errors.price = 'Price must be below ৳100,000,000.';
  }

  const rawStock = vals.stock.trim();
  const stock = /^\d+$/.test(rawStock) ? Number.parseInt(rawStock, 10) : Number.NaN;
  if (!Number.isInteger(stock)) errors.stock = 'Stock must be a whole number.';
  else if (stock < 0 || stock > 100_000) errors.stock = 'Stock must be between 0 and 100,000.';

  const sizes = parseSizesInput(vals.sizes);
  if (sizes.error) errors.sizes = sizes.error;

  const feats = parseFeaturesInput(vals.features);
  if (feats.error) errors.features = feats.error;

  if (image) {
    if (!IMAGE_TYPES.includes(image.type)) errors.image = 'Upload a JPG, PNG, WebP or GIF image.';
    else if (image.size > MAX_IMAGE_BYTES) errors.image = 'Keep the photo under 5 MB.';
  } else if (opts.requireImage) {
    errors.image = 'Upload a product photo.';
  }

  if (Object.keys(errors).length > 0) return { errors, payload: null };

  return {
    errors,
    payload: {
      name,
      category: vals.category,
      description: desc,
      price,
      sizes: sizes.values,
      features: feats.values,
      stock,
      is_active: vals.isActive,
      image,
    },
  };
}
