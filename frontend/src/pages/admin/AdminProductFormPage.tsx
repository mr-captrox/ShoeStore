import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createAdminProduct, getAdminProduct, updateAdminProduct } from '../../api/admin';
import { getCategories, isApiError } from '../../api/client';
import { useApiResource } from '../../hooks/useApiResource';
import {
  ADMIN_BTN_LINK,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD,
  ADMIN_CARD_PAD,
  ADMIN_CHECKBOX,
  ADMIN_ERROR,
  ADMIN_FIELD,
  ADMIN_FILE_INPUT,
  ADMIN_H1,
  ADMIN_HINT,
  ADMIN_INPUT,
  ADMIN_LABEL,
  ADMIN_LINK_BUTTON,
  ADMIN_TEXTAREA,
} from '../../lib/adminUi';
import {
  EMPTY_PRODUCT_FORM,
  PRODUCT_FORM_FIELDS,
  productToFormValues,
  validateProductForm,
} from '../../lib/adminProductForm';
import type { ProductFormErrors, ProductFormValues } from '../../lib/adminProductForm';
import { ALERT_ERROR, ALERT_SUCCESS } from '../../lib/ui';
import type { Category, Product } from '../../types/api';

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className={ADMIN_ERROR} role="alert">
      {message}
    </p>
  );
}

interface ProductEditorProps {
  product: Product | null;
  categories: Category[];
  categoriesLoading: boolean;
  categoriesError: string | null;
  onRetryCategories: () => void;
  onDirty: () => void;
  onSaved: (updated: Product) => void;
  onCreated: (created: Product) => void;
}

function ProductEditor({
  product,
  categories,
  categoriesLoading,
  categoriesError,
  onRetryCategories,
  onDirty,
  onSaved,
  onCreated,
}: ProductEditorProps) {
  const isEdit = product !== null;
  const [values, setValues] = useState<ProductFormValues>(() =>
    product ? productToFormValues(product) : EMPTY_PRODUCT_FORM,
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const clearError = (field: keyof ProductFormErrors) => {
    setErrors((previous) => {
      if (!(field in previous)) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const updateField = <K extends keyof ProductFormValues>(
    field: K,
    value: ProductFormValues[K],
  ) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    onDirty();
    setErrors((previous) => {
      const key = field as string;
      if (!(key in previous)) return previous;
      const next = { ...previous };
      delete next[key as keyof ProductFormErrors];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const { errors: clientErrors, payload } = validateProductForm(values, imageFile, {
      requireImage: !isEdit,
    });
    setErrors(clientErrors);
    if (!payload) {
      setFormError('Please fix the highlighted fields and try again.');
      return;
    }

    setSaving(true);
    try {
      if (product) {
        const updated = await updateAdminProduct(product.slug, payload);
        setImageFile(null);
        setFileInputKey((key) => key + 1);
        setErrors({});
        onSaved(updated);
      } else {
        const created = await createAdminProduct(payload);
        onCreated(created);
      }
    } catch (err) {
      if (isApiError(err)) {
        const mapped: ProductFormErrors = {};
        for (const field of PRODUCT_FORM_FIELDS) {
          const message = err.fieldErrors[field]?.[0];
          if (message) mapped[field] = message;
        }
        setErrors(mapped);
        const generic =
          err.fieldErrors.non_field_errors?.[0] ??
          err.fieldErrors.detail?.[0] ??
          (Object.keys(mapped).length === 0 ? err.message : null);
        setFormError(generic);
      } else {
        setFormError('Could not save this product. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  const fieldError = (field: keyof ProductFormErrors) => errors[field];

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError ? (
        <p className={`${ALERT_ERROR} mb-4`} role="alert">
          {formError}
        </p>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-6 min-[960px]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section className={`${ADMIN_CARD} p-5`}>
          <h2 className="mb-4 text-[1.1rem] font-semibold">Details</h2>

          <div className={ADMIN_FIELD}>
            <label htmlFor="product-name" className={ADMIN_LABEL}>
              Name
            </label>
            <input
              id="product-name"
              className={ADMIN_INPUT}
              value={values.name}
              onChange={(event) => updateField('name', event.target.value)}
              disabled={saving}
              aria-invalid={fieldError('name') ? true : undefined}
              aria-describedby={fieldError('name') ? 'product-name-error' : undefined}
              required
            />
            <FieldError id="product-name-error" message={fieldError('name')} />
          </div>

          <div className={ADMIN_FIELD}>
            <label htmlFor="product-description" className={ADMIN_LABEL}>
              Description
            </label>
            <textarea
              id="product-description"
              rows={5}
              className={ADMIN_TEXTAREA}
              value={values.description}
              onChange={(event) => updateField('description', event.target.value)}
              disabled={saving}
              aria-invalid={fieldError('description') ? true : undefined}
              aria-describedby={
                fieldError('description') ? 'product-description-error' : undefined
              }
              required
            />
            <FieldError id="product-description-error" message={fieldError('description')} />
          </div>

          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <div className={ADMIN_FIELD}>
              <label htmlFor="product-price" className={ADMIN_LABEL}>
                Price (BDT)
              </label>
              <input
                id="product-price"
                inputMode="decimal"
                className={ADMIN_INPUT}
                placeholder="4500.00"
                value={values.price}
                onChange={(event) => updateField('price', event.target.value)}
                disabled={saving}
                aria-invalid={fieldError('price') ? true : undefined}
                aria-describedby={fieldError('price') ? 'product-price-error' : undefined}
                required
              />
              <FieldError id="product-price-error" message={fieldError('price')} />
            </div>
            <div className={ADMIN_FIELD}>
              <label htmlFor="product-stock" className={ADMIN_LABEL}>
                Stock
              </label>
              <input
                id="product-stock"
                inputMode="numeric"
                className={ADMIN_INPUT}
                value={values.stock}
                onChange={(event) => updateField('stock', event.target.value)}
                disabled={saving}
                aria-invalid={fieldError('stock') ? true : undefined}
                aria-describedby={fieldError('stock') ? 'product-stock-error' : undefined}
                required
              />
              <FieldError id="product-stock-error" message={fieldError('stock')} />
            </div>
          </div>

          <div className={ADMIN_FIELD}>
            <label htmlFor="product-sizes" className={ADMIN_LABEL}>
              EU sizes
            </label>
            <input
              id="product-sizes"
              className={ADMIN_INPUT}
              placeholder="39, 40, 41, 42"
              value={values.sizes}
              onChange={(event) => updateField('sizes', event.target.value)}
              disabled={saving}
              aria-invalid={fieldError('sizes') ? true : undefined}
              aria-describedby={
                fieldError('sizes') ? 'product-sizes-error' : 'product-sizes-hint'
              }
            />
            <p id="product-sizes-hint" className={ADMIN_HINT}>
              Comma-separated EU sizes between 20 and 60. Leave empty for one-size items.
            </p>
            <FieldError id="product-sizes-error" message={fieldError('sizes')} />
          </div>

          <div>
            <label htmlFor="product-features" className={ADMIN_LABEL}>
              Features
            </label>
            <textarea
              id="product-features"
              rows={4}
              className={ADMIN_TEXTAREA}
              placeholder={'Breathable mesh upper\nCushioned midsole'}
              value={values.features}
              onChange={(event) => updateField('features', event.target.value)}
              disabled={saving}
              aria-invalid={fieldError('features') ? true : undefined}
              aria-describedby={
                fieldError('features') ? 'product-features-error' : 'product-features-hint'
              }
            />
            <p id="product-features-hint" className={ADMIN_HINT}>
              One selling point per line, up to 20.
            </p>
            <FieldError id="product-features-error" message={fieldError('features')} />
          </div>
        </section>

        <section className={`${ADMIN_CARD} p-5`}>
          <h2 className="mb-4 text-[1.1rem] font-semibold">Organisation</h2>

          <div className={ADMIN_FIELD}>
            <label htmlFor="product-category" className={ADMIN_LABEL}>
              Category
            </label>
            <select
              id="product-category"
              className={ADMIN_INPUT}
              value={values.category}
              onChange={(event) => updateField('category', event.target.value)}
              disabled={saving || categories.length === 0}
              aria-invalid={fieldError('category') ? true : undefined}
              aria-describedby={fieldError('category') ? 'product-category-error' : undefined}
              required
            >
              <option value="">
                {categoriesLoading && categories.length === 0
                  ? 'Loading categories…'
                  : 'Select a category'}
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
            {categoriesError ? (
              <p className={`${ADMIN_ERROR} flex flex-wrap items-center gap-2`} role="alert">
                <span>{categoriesError}</span>
                <button
                  type="button"
                  className="cursor-pointer font-semibold underline"
                  onClick={onRetryCategories}
                >
                  Retry
                </button>
              </p>
            ) : null}
            <FieldError id="product-category-error" message={fieldError('category')} />
          </div>

          <div className={ADMIN_FIELD}>
            <label htmlFor="product-image" className={ADMIN_LABEL}>
              {isEdit ? 'Replace photo' : 'Photo'}
            </label>
            {isEdit && product.image && !imageFile ? (
              <img
                src={product.image}
                alt={`Current photo of ${product.name}`}
                className="mb-3 h-24 w-24 rounded-[0.5rem] border border-line object-cover"
              />
            ) : null}
            <input
              key={fileInputKey}
              id="product-image"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className={ADMIN_FILE_INPUT}
              onChange={(event) => {
                setImageFile(event.target.files?.[0] ?? null);
                clearError('image');
                onDirty();
              }}
              disabled={saving}
              aria-invalid={fieldError('image') ? true : undefined}
              aria-describedby={
                fieldError('image') ? 'product-image-error' : 'product-image-hint'
              }
              required={!isEdit}
            />
            {imageFile ? (
              <p className={ADMIN_HINT}>
                Selected: {imageFile.name} ({Math.max(1, Math.round(imageFile.size / 1024))} KB)
              </p>
            ) : null}
            <p id="product-image-hint" className={ADMIN_HINT}>
              {isEdit
                ? 'Leave empty to keep the current photo. Uploading replaces the main photo.'
                : 'JPG, PNG, WebP or GIF, up to 5 MB.'}
            </p>
            <FieldError id="product-image-error" message={fieldError('image')} />
          </div>

          <div className="mb-5 flex items-start gap-2.5">
            <input
              id="product-active"
              type="checkbox"
              className={`${ADMIN_CHECKBOX} mt-0.5`}
              checked={values.isActive}
              onChange={(event) => updateField('isActive', event.target.checked)}
              disabled={saving}
            />
            <div>
              <label htmlFor="product-active" className="text-[0.9rem] font-semibold">
                Active on the storefront
              </label>
              <p className={ADMIN_HINT}>
                Inactive products stay in the catalogue but are hidden from shoppers.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className={ADMIN_BTN_PRIMARY} disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
            </button>
            <Link to="/admin/products" className={ADMIN_BTN_SECONDARY}>
              Cancel
            </Link>
          </div>
          {product ? (
            <p className="mt-3 mb-0">
              <Link
                to={`/products/${encodeURIComponent(product.slug)}`}
                className={ADMIN_LINK_BUTTON}
              >
                View on storefront →
              </Link>
            </p>
          ) : null}
        </section>
      </div>
    </form>
  );
}

export function AdminProductFormPage() {
  const { slug } = useParams();
  const isEdit = Boolean(slug);
  const navigate = useNavigate();

  const categoriesResource = useApiResource<Category[]>(
    'categories',
    (signal) => getCategories(signal),
    'Could not load categories.',
  );

  const productResource = useApiResource<Product>(
    isEdit && slug ? `product:${slug}` : null,
    (signal) => getAdminProduct(slug ?? '', signal),
    'Could not load this product.',
  );

  const [saved, setSaved] = useState<{ slug: string; product: Product } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const product = saved && saved.slug === slug ? saved.product : productResource.data;
  const notFound = productResource.status === 404;
  const loading = productResource.loading;
  const loadError = productResource.error;
  const title = isEdit ? 'Edit product' : 'New product';

  const handleSaved = (updated: Product) => {
    if (updated.slug !== slug) {
      navigate(`/admin/products/${encodeURIComponent(updated.slug)}/edit`, { replace: true });
      return;
    }
    setSaved({ slug: updated.slug, product: updated });
    setNotice('Product updated.');
  };

  return (
    <div>
      <Link to="/admin/products" className={ADMIN_BTN_LINK}>
        ← Back to products
      </Link>

      {notFound ? (
        <div className={`${ADMIN_CARD_PAD} mt-4 max-w-[560px]`}>
          <h1 className={ADMIN_H1}>Product not found</h1>
          <p className="mb-5 text-[0.93rem] text-muted">
            We couldn’t find a product with that address. It may have been deleted.
          </p>
          <Link to="/admin/products" className={ADMIN_BTN_SECONDARY}>
            Back to products
          </Link>
        </div>
      ) : isEdit && loading && !product ? (
        <p className="my-6 text-muted" role="status">
          Loading product…
        </p>
      ) : isEdit && loadError && !product ? (
        <div className={`${ALERT_ERROR} mt-4 flex flex-wrap items-center gap-3`} role="alert">
          <span>{loadError}</span>
          <button
            type="button"
            className="cursor-pointer font-semibold underline"
            onClick={productResource.reload}
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="mt-3 mb-6">
            <h1 className={ADMIN_H1}>{title}</h1>
            <p className="mb-0 max-w-[46rem] text-[0.95rem] text-muted">
              {isEdit
                ? `Update “${product?.name ?? 'this product'}”. Changes appear on the storefront immediately.`
                : 'Add a new shoe to the catalogue. The product is visible on the storefront as soon as it is active.'}
            </p>
          </div>

          {notice ? (
            <p className={`${ALERT_SUCCESS} mb-4`} role="status">
              {notice}
            </p>
          ) : null}

          <ProductEditor
            key={product ? `${product.slug}:${product.updated_at}` : 'new-product'}
            product={product}
            categories={categoriesResource.data ?? []}
            categoriesLoading={categoriesResource.loading}
            categoriesError={categoriesResource.error}
            onRetryCategories={categoriesResource.reload}
            onDirty={() => setNotice(null)}
            onSaved={handleSaved}
            onCreated={(created) =>
              navigate('/admin/products', {
                replace: true,
                state: { notice: `Created “${created.name}”.` },
              })
            }
          />
        </>
      )}
    </div>
  );
}
