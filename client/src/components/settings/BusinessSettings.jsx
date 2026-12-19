// Business profile: name, category, tagline, description, logo
import { useState } from 'react';
import { Input, Textarea, SelectCard, ImageUpload } from '../ui';
import SettingsCard, { useSave } from './SettingsCard';
import { CATEGORIES } from '../../data/categories';
import { storeApi } from '../../api/store.api';
import useAuth from '../../hooks/useAuth';
import { validateProfile, DESCRIPTION_MIN } from '../../utils/validators';

const fromStore = (s) => ({
  name: s.name,
  category: s.category,
  businessType: s.businessType || '',
  tagline: s.tagline || '',
  description: s.description || '',
  logo: s.logo || '',
});

export default function BusinessSettings() {
  const { store, setStore } = useAuth();
  const [form, setForm] = useState(() => fromStore(store));
  const [errors, setErrors] = useState({});
  const [save, run] = useSave();

  const dirty = JSON.stringify(form) !== JSON.stringify(fromStore(store));
  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors({});
  };

  const submit = () => {
    const e = validateProfile(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    run(async () => {
      const res = await storeApi.update(form);
      setStore(res.store);
      setForm(fromStore(res.store));
    });
  };

  return (
    <SettingsCard
      title="Business profile"
      description="How your business appears on your store and in search results."
      onSubmit={submit}
      save={save}
      dirty={dirty}
    >
      <ImageUpload label="Logo" value={form.logo} onChange={(url) => set('logo', url)} hint="PNG, JPG or WEBP up to 2 MB · square works best" />
      <Input label="Business name" value={form.name} onChange={(e) => set('name', e.target.value)} error={errors.name} maxLength={60} />
      <div className="field">
        <span className="field__label">Category</span>
        <div className="settings__categories" role="radiogroup" aria-label="Business category">
          {CATEGORIES.map((c) => (
            <SelectCard key={c.id} icon={c.icon} title={c.label} selected={form.category === c.id} onSelect={() => set('category', c.id)} />
          ))}
        </div>
        {errors.category ? (
          <span className="field__error">{errors.category}</span>
        ) : (
          form.category !== store.category && (
            <span className="field__hint">Changing your category won’t change your current design.</span>
          )
        )}
      </div>
      <Input
        label="Type of business"
        optional
        value={form.businessType}
        onChange={(e) => set('businessType', e.target.value)}
        maxLength={40}
        placeholder="e.g. Furniture workshop, tailor, plant nursery"
        hint="Your own words for what you do — used in your store and by the AI designer."
      />
      <Input
        label="Tagline"
        optional
        value={form.tagline}
        onChange={(e) => set('tagline', e.target.value)}
        maxLength={100}
        hint="Shown as the big headline on your store."
      />
      <Textarea
        label="Description"
        value={form.description}
        onChange={(e) => set('description', e.target.value)}
        maxLength={600}
        rows={6}
        error={errors.description}
        hint={`At least ${DESCRIPTION_MIN} characters. Shown in your store’s About section.`}
      />
    </SettingsCard>
  );
}
