// Extra editor panels added in stage 5:
//  - TemplatePicker: choose the page structure (not just colours)
//  - ContentEditor: hero headline/subtitle, hero photo, gallery, announcement
//  - DesignHistory: earlier versions of the design with one-click restore
import { useEffect, useState } from 'react';
import { Check, History, RotateCcw, Trash2, ImagePlus } from 'lucide-react';
import { Button, ImageUpload, Spinner } from '../ui';
import { OPTIONS, LABELS, TEMPLATE_INFO } from '../../utils/design';
import { designApi } from '../../api/design.api';
import { storeApi } from '../../api/store.api';
import { uploadApi } from '../../api/upload.api';

export function TemplatePicker({ value, onChange }) {
  return (
    <div className="tpl-pick" role="radiogroup" aria-label="Page layout">
      {OPTIONS.template.map((t) => (
        <button
          key={t}
          type="button"
          role="radio"
          aria-checked={value === t}
          className={`tpl-pick__item ${value === t ? 'on' : ''}`}
          onClick={() => onChange(t)}
        >
          <span className={`tpl-pick__thumb tpl-pick__thumb--${t}`} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <strong>
            {LABELS.template[t]} {value === t && <Check size={13} />}
          </strong>
          <small>{TEMPLATE_INFO[t]}</small>
        </button>
      ))}
    </div>
  );
}

const MAX_GALLERY = 8;

export function ContentEditor({ store, setStore, onSaved, onError }) {
  const initial = () => ({
    heroTitle: store.content?.heroTitle || '',
    heroSubtitle: store.content?.heroSubtitle || '',
    announcement: store.content?.announcement || '',
    gallery: store.content?.gallery || [],
    banner: store.banner || '',
  });
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [adding, setAdding] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(initial());

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const addGalleryImage = async (e) => {
    const files = [...(e.target.files || [])].slice(0, MAX_GALLERY - form.gallery.length);
    e.target.value = '';
    if (!files.length) return;
    setAdding(true);
    try {
      const urls = [];
      for (const file of files) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
          onError({ message: `“${file.name}” must be a JPG, PNG or WEBP under 2 MB.` });
          continue;
        }
        const { url } = await uploadApi.image(file);
        urls.push(url);
      }
      setForm((f) => ({ ...f, gallery: [...f.gallery, ...urls].slice(0, MAX_GALLERY) }));
    } catch (err) {
      onError(err);
    } finally {
      setAdding(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const { banner, ...content } = form;
      const res = await storeApi.update({ banner, content });
      setStore(res.store);
      onSaved('Your website text and photos are saved');
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="cz-content">
      <label className="field">
        <span className="field__label">Main headline</span>
        <input className="field__input" maxLength={90} value={form.heroTitle} placeholder={store.tagline || store.name} onChange={(e) => set('heroTitle', e.target.value)} />
        <small className="field__hint">Leave empty to use your tagline.</small>
      </label>
      <label className="field">
        <span className="field__label">Short intro under the headline</span>
        <textarea className="field__input" rows={2} maxLength={200} value={form.heroSubtitle} onChange={(e) => set('heroSubtitle', e.target.value)} />
      </label>
      <label className="field">
        <span className="field__label">Announcement bar</span>
        <input
          className="field__input"
          maxLength={100}
          value={form.announcement}
          placeholder="e.g. Free delivery in Rawalpindi this week"
          onChange={(e) => set('announcement', e.target.value)}
        />
      </label>

      <div className="field">
        <span className="field__label">Hero photo</span>
        <ImageUpload label="" hint="A wide photo of your shop or products (JPG, PNG, WEBP · 2 MB)" value={form.banner} onChange={(url) => set('banner', url)} />
      </div>

      <div className="field">
        <span className="field__label">
          Gallery photos ({form.gallery.length}/{MAX_GALLERY})
        </span>
        <div className="cz-gallery">
          {form.gallery.map((url, i) => (
            <div key={url} className="cz-gallery__item">
              <img src={url} alt={`Gallery photo ${i + 1}`} />
              <button type="button" onClick={() => set('gallery', form.gallery.filter((_, j) => j !== i))} aria-label={`Remove gallery photo ${i + 1}`}>
                <Trash2 size={13} />
              </button>
            </div>
          ))}
          {form.gallery.length < MAX_GALLERY && (
            <label className="cz-gallery__add">
              {adding ? <Spinner size={16} /> : <ImagePlus size={18} />}
              <span>Add photos</span>
              <input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={addGalleryImage} disabled={adding} hidden />
            </label>
          )}
        </div>
        <small className="field__hint">Shown in the Gallery section (add it under Page sections). Product photos are used when this is empty.</small>
      </div>

      <div className="cz-content__save">
        <Button variant="secondary" onClick={() => setForm(initial())} disabled={!dirty || saving}>
          Reset
        </Button>
        <Button onClick={save} loading={saving} disabled={!dirty}>
          Save text & photos
        </Button>
      </div>
    </div>
  );
}

const when = (at) => {
  const d = new Date(at);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-PK', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
};

export function DesignHistory({ refreshKey, dirty, onRestored, onError }) {
  const [items, setItems] = useState(null);
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    designApi
      .history()
      .then((d) => setItems(d.history))
      .catch(() => setItems([]));
  }, [refreshKey]);

  const restore = async (index) => {
    if (dirty && !window.confirm('You have unsaved changes. Restore the earlier design anyway?')) return;
    setBusy(index);
    try {
      const res = await designApi.restore(index);
      onRestored(res.store);
    } catch (err) {
      onError(err);
    } finally {
      setBusy(null);
    }
  };

  if (items === null) return <Spinner size={16} />;
  if (!items.length) {
    return (
      <p className="cz-history__empty">
        <History size={15} /> No earlier versions yet. Each time you apply or save a design, the previous one is kept here.
      </p>
    );
  }
  return (
    <ul className="cz-history">
      {items.map((h) => (
        <li key={`${h.index}-${h.at}`}>
          <span className="cz-history__swatch" style={{ background: h.design?.colors?.primary }} aria-hidden="true" />
          <span className="cz-history__text">
            <strong>{h.label || 'Earlier design'}</strong>
            <small>
              {LABELS.template[h.design?.layout?.template] || 'Classic'} layout · {when(h.at)}
            </small>
          </span>
          <Button size="sm" variant="secondary" icon={RotateCcw} onClick={() => restore(h.index)} loading={busy === h.index}>
            Restore
          </Button>
        </li>
      ))}
    </ul>
  );
}
