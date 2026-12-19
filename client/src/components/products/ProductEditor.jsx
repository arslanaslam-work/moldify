// Add / edit one product: photos, price, stock or made-to-order,
// variations (size, colour…), details and visibility.
import { useEffect, useState } from 'react';
import { X, Plus, Trash2, ImagePlus, Star, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button, Spinner, Switch, Alert } from '../ui';
import { productApi } from '../../api/product.api';
import { uploadApi } from '../../api/upload.api';
import { OPTION_PRESETS, SPEC_PRESETS, MADE_TO_ORDER_DEFAULT } from './productPresets';

const MAX_IMAGES = 6;

const blank = (category) => ({
  name: '', description: '', price: '', compareAtPrice: '', category: '', images: [], stock: '10',
  madeToOrder: MADE_TO_ORDER_DEFAULT.includes(category), leadTime: '', options: [], specs: [], featured: false, isVisible: true,
});

const fromProduct = (p) => ({
  name: p.name, description: p.description || '', price: String(p.price), compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '',
  category: p.category === 'General' ? '' : p.category, images: p.images || [], stock: String(p.stock ?? 0), madeToOrder: Boolean(p.madeToOrder),
  leadTime: p.leadTime || '', options: (p.options || []).map((o) => ({ name: o.name, values: o.values.join(', ') })),
  specs: p.specs || [], featured: Boolean(p.featured), isVisible: p.isVisible !== false,
});

export default function ProductEditor({ product, storeCategory, categories, onClose, onSaved }) {
  const [form, setForm] = useState(() => (product ? fromProduct(product) : blank(storeCategory)));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [serverError, setServerError] = useState(null);
  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !saving && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [saving, onClose]);

  const addImages = async (e) => {
    const files = [...(e.target.files || [])].slice(0, MAX_IMAGES - form.images.length);
    e.target.value = '';
    setUploading(true);
    try {
      for (const file of files) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
          setErrors((x) => ({ ...x, images: `“${file.name}” must be a JPG, PNG or WEBP under 2 MB` }));
          continue;
        }
        const { url } = await uploadApi.image(file);
        setForm((f) => ({ ...f, images: [...f.images, url].slice(0, MAX_IMAGES) }));
      }
    } catch (err) {
      setErrors((x) => ({ ...x, images: err.message }));
    } finally {
      setUploading(false);
    }
  };
  const moveImage = (i, dir) =>
    setForm((f) => {
      const images = [...f.images];
      [images[i], images[i + dir]] = [images[i + dir], images[i]];
      return { ...f, images };
    });

  const setOption = (i, k, v) => set('options', form.options.map((o, j) => (j === i ? { ...o, [k]: v } : o)));
  const setSpec = (i, k, v) => set('specs', form.specs.map((s, j) => (j === i ? { ...s, [k]: v } : s)));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Give your product a name';
    if (form.price === '' || !(Number(form.price) >= 0)) e.price = 'Enter a price';
    if (form.compareAtPrice && !(Number(form.compareAtPrice) > Number(form.price))) e.compareAtPrice = 'The “was” price should be higher than the price';
    if (!form.madeToOrder && !(Number.isInteger(Number(form.stock)) && Number(form.stock) >= 0)) e.stock = 'Enter how many you have (0 or more)';
    form.options.forEach((o, i) => {
      const values = o.values.split(',').map((v) => v.trim()).filter(Boolean);
      if (!o.name.trim() || !values.length) e[`option${i}`] = 'Give it a name and at least one choice';
    });
    if (new Set(form.options.map((o) => o.name.trim().toLowerCase())).size !== form.options.length) e.options = 'Each variation needs a different name';
    form.specs.forEach((s, i) => {
      if (!s.label.trim() || !s.value.trim()) e[`spec${i}`] = 'Fill in both, or remove this line';
    });
    setErrors(e);
    return !Object.keys(e).length;
  };

  const save = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setServerError(null);
    const body = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      category: form.category.trim() || 'General',
      images: form.images,
      madeToOrder: form.madeToOrder,
      leadTime: form.madeToOrder ? form.leadTime.trim() : '',
      stock: form.madeToOrder ? 0 : Number(form.stock),
      options: form.options.map((o) => ({ name: o.name.trim(), values: [...new Set(o.values.split(',').map((v) => v.trim()).filter(Boolean))] })),
      specs: form.specs.map((s) => ({ label: s.label.trim(), value: s.value.trim() })),
      featured: form.featured,
      isVisible: form.isVisible,
    };
    try {
      const res = product ? await productApi.update(product._id, body) : await productApi.create(body);
      onSaved(res.product, !product);
    } catch (err) {
      setServerError(err);
      setSaving(false);
    }
  };

  const optionSuggestions = (OPTION_PRESETS[storeCategory] || OPTION_PRESETS.other).filter(
    (p) => !form.options.some((o) => o.name.trim().toLowerCase() === p.name.toLowerCase())
  );
  const specSuggestions = (SPEC_PRESETS[storeCategory] || SPEC_PRESETS.other).filter((l) => !form.specs.some((s) => s.label === l));

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={product ? `Edit ${product.name}` : 'Add a product'} onClick={() => !saving && onClose()}>
      <form className="modal__panel pe" onClick={(e) => e.stopPropagation()} onSubmit={save} noValidate>
        <header className="pe__head">
          <h2>{product ? 'Edit product' : 'Add a product'}</h2>
          <Button variant="ghost" size="sm" icon={X} onClick={onClose} disabled={saving} aria-label="Close" />
        </header>

        <div className="pe__body">
          <section className="pe__section">
            <h3>Photos</h3>
            <div className="pe__images">
              {form.images.map((src, i) => (
                <div key={src} className="pe__image">
                  <img src={src} alt={`Product photo ${i + 1}`} />
                  {i === 0 && <span className="pe__cover">Cover</span>}
                  <div className="pe__image-tools">
                    <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0} aria-label="Move left">
                      <ArrowLeft size={13} />
                    </button>
                    <button type="button" onClick={() => set('images', form.images.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`}>
                      <Trash2 size={13} />
                    </button>
                    <button type="button" onClick={() => moveImage(i, 1)} disabled={i === form.images.length - 1} aria-label="Move right">
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              ))}
              {form.images.length < MAX_IMAGES && (
                <label className="pe__add-image">
                  {uploading ? <Spinner size={18} /> : <ImagePlus size={20} />}
                  <span>{uploading ? 'Uploading…' : 'Add photos'}</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={addImages} disabled={uploading} />
                </label>
              )}
            </div>
            {errors.images ? <span className="field__error">{errors.images}</span> : <span className="field__hint">Up to {MAX_IMAGES} photos · the first one is the cover.</span>}
          </section>

          <section className="pe__section">
            <h3>Details</h3>
            <label className="field">
              <span className="field__label">Name</span>
              <input className="field__input" value={form.name} onChange={(e) => set('name', e.target.value)} maxLength={100} autoFocus />
              {errors.name && <span className="field__error">{errors.name}</span>}
            </label>
            <label className="field">
              <span className="field__label">
                Description <small className="field__optional">optional</small>
              </span>
              <textarea className="field__input" rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} maxLength={2000} />
            </label>
            <div className="pe__row">
              <label className="field">
                <span className="field__label">Price (Rs)</span>
                <input className="field__input" type="number" min="0" inputMode="numeric" value={form.price} onChange={(e) => set('price', e.target.value)} />
                {errors.price && <span className="field__error">{errors.price}</span>}
              </label>
              <label className="field">
                <span className="field__label">
                  “Was” price <small className="field__optional">optional</small>
                </span>
                <input className="field__input" type="number" min="0" inputMode="numeric" value={form.compareAtPrice} onChange={(e) => set('compareAtPrice', e.target.value)} />
                {errors.compareAtPrice ? <span className="field__error">{errors.compareAtPrice}</span> : <span className="field__hint">Shows an “Offer” badge</span>}
              </label>
            </div>
            <label className="field">
              <span className="field__label">Category</span>
              <input className="field__input" list="pe-categories" value={form.category} onChange={(e) => set('category', e.target.value)} maxLength={40} placeholder="e.g. Cakes, Shirts, Earrings" />
              <datalist id="pe-categories">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              <span className="field__hint">Products are grouped and filtered by category on your store.</span>
            </label>
          </section>

          <section className="pe__section">
            <h3>Availability</h3>
            <div className="pe__switch">
              <span>
                <strong>Made to order</strong>
                <small>No stock count — you make it after someone orders (cakes, crochet, furniture, services).</small>
              </span>
              <Switch checked={form.madeToOrder} onChange={(on) => set('madeToOrder', on)} label="Made to order" />
            </div>
            {form.madeToOrder ? (
              <label className="field">
                <span className="field__label">
                  Preparation time <small className="field__optional">optional</small>
                </span>
                <input className="field__input" value={form.leadTime} onChange={(e) => set('leadTime', e.target.value)} maxLength={60} placeholder="e.g. Ready in 2–3 days" />
              </label>
            ) : (
              <label className="field">
                <span className="field__label">In stock</span>
                <input className="field__input pe__stock" type="number" min="0" step="1" inputMode="numeric" value={form.stock} onChange={(e) => set('stock', e.target.value)} />
                {errors.stock ? <span className="field__error">{errors.stock}</span> : <span className="field__hint">Orders reduce this automatically; 0 shows “Sold out”.</span>}
              </label>
            )}
          </section>

          <section className="pe__section">
            <h3>Variations</h3>
            <p className="pe__help">Choices customers must pick, like size or colour. Separate choices with commas.</p>
            {form.options.map((o, i) => (
              <div key={i} className="pe__pair">
                <input className="field__input" value={o.name} onChange={(e) => setOption(i, 'name', e.target.value)} maxLength={30} placeholder="Name, e.g. Size" aria-label={`Variation ${i + 1} name`} />
                <input className="field__input" value={o.values} onChange={(e) => setOption(i, 'values', e.target.value)} placeholder="S, M, L" aria-label={`Variation ${i + 1} choices`} />
                <button type="button" className="pe__remove" onClick={() => set('options', form.options.filter((_, j) => j !== i))} aria-label={`Remove variation ${i + 1}`}>
                  <Trash2 size={15} />
                </button>
                {errors[`option${i}`] && <span className="field__error pe__pair-error">{errors[`option${i}`]}</span>}
              </div>
            ))}
            {errors.options && <span className="field__error">{errors.options}</span>}
            {form.options.length < 3 && (
              <div className="pe__chips">
                {optionSuggestions.map((p) => (
                  <button key={p.name} type="button" className="chip" onClick={() => set('options', [...form.options, { name: p.name, values: p.values.join(', ') }])}>
                    <Plus size={12} /> {p.name}
                  </button>
                ))}
                <button type="button" className="chip" onClick={() => set('options', [...form.options, { name: '', values: '' }])}>
                  <Plus size={12} /> Other
                </button>
              </div>
            )}
          </section>

          <section className="pe__section">
            <h3>Product details</h3>
            <p className="pe__help">Shown as a table on the product page (and in comparisons).</p>
            {form.specs.map((s, i) => (
              <div key={i} className="pe__pair">
                <input className="field__input" value={s.label} onChange={(e) => setSpec(i, 'label', e.target.value)} maxLength={40} placeholder="e.g. Material" aria-label={`Detail ${i + 1} label`} />
                <input className="field__input" value={s.value} onChange={(e) => setSpec(i, 'value', e.target.value)} maxLength={80} placeholder="e.g. 100% cotton" aria-label={`Detail ${i + 1} value`} />
                <button type="button" className="pe__remove" onClick={() => set('specs', form.specs.filter((_, j) => j !== i))} aria-label={`Remove detail ${i + 1}`}>
                  <Trash2 size={15} />
                </button>
                {errors[`spec${i}`] && <span className="field__error pe__pair-error">{errors[`spec${i}`]}</span>}
              </div>
            ))}
            {form.specs.length < 10 && (
              <div className="pe__chips">
                {specSuggestions.map((l) => (
                  <button key={l} type="button" className="chip" onClick={() => set('specs', [...form.specs, { label: l, value: '' }])}>
                    <Plus size={12} /> {l}
                  </button>
                ))}
                <button type="button" className="chip" onClick={() => set('specs', [...form.specs, { label: '', value: '' }])}>
                  <Plus size={12} /> Other
                </button>
              </div>
            )}
          </section>

          <section className="pe__section">
            <div className="pe__switch">
              <span>
                <strong>
                  <Star size={14} /> Featured
                </strong>
                <small>Shown first and in your store’s featured section.</small>
              </span>
              <Switch checked={form.featured} onChange={(on) => set('featured', on)} label="Featured" />
            </div>
            <div className="pe__switch">
              <span>
                <strong>Show on my store</strong>
                <small>Turn off to hide it from customers without deleting it.</small>
              </span>
              <Switch checked={form.isVisible} onChange={(on) => set('isVisible', on)} label="Show on my store" />
            </div>
          </section>

          {serverError && (
            <Alert type="error" details={Array.isArray(serverError.details) ? serverError.details : null}>
              {serverError.message}
            </Alert>
          )}
        </div>

        <footer className="pe__foot">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} disabled={uploading}>
            {product ? 'Save changes' : 'Add product'}
          </Button>
        </footer>
      </form>
    </div>
  );
}
