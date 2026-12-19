// Contact details, location and social links
import { useState } from 'react';
import { Phone, MessageCircle, Mail, Building2, MapPin, AtSign, Globe } from 'lucide-react';
import { Input } from '../ui';
import SettingsCard, { useSave } from './SettingsCard';
import { storeApi } from '../../api/store.api';
import useAuth from '../../hooks/useAuth';
import { validateContact } from '../../utils/validators';

const fromStore = (s) => ({
  contact: {
    phone: s.contact?.phone || '',
    whatsapp: s.contact?.whatsapp || '',
    email: s.contact?.email || '',
    city: s.contact?.city || '',
    address: s.contact?.address || '',
  },
  social: { instagram: s.social?.instagram || '', facebook: s.social?.facebook || '' },
});

export default function ContactSettings() {
  const { store, setStore } = useAuth();
  const [form, setForm] = useState(() => fromStore(store));
  const [errors, setErrors] = useState({});
  const [save, run] = useSave();

  const dirty = JSON.stringify(form) !== JSON.stringify(fromStore(store));
  const set = (group, k, v) => {
    setForm((f) => ({ ...f, [group]: { ...f[group], [k]: v } }));
    setErrors({});
  };
  const c = form.contact;

  const submit = () => {
    const e = validateContact(c);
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
      title="Contact & location"
      description="Shown on your store so customers can call, message or visit you."
      onSubmit={submit}
      save={save}
      dirty={dirty}
    >
      {errors.contact && <span className="field__error">{errors.contact}</span>}
      <div className="settings__grid-2">
        <Input label="Phone" icon={Phone} value={c.phone} onChange={(e) => set('contact', 'phone', e.target.value)} error={errors.phone} placeholder="0300 1234567" />
        <Input
          label="WhatsApp"
          optional
          icon={MessageCircle}
          value={c.whatsapp}
          onChange={(e) => set('contact', 'whatsapp', e.target.value)}
          error={errors.whatsapp}
          hint="Customers can message you in one tap."
        />
      </div>
      <Input label="Business email" icon={Mail} type="email" value={c.email} onChange={(e) => set('contact', 'email', e.target.value)} error={errors.email} />
      <div className="settings__grid-2">
        <Input label="City" icon={Building2} value={c.city} onChange={(e) => set('contact', 'city', e.target.value)} error={errors.city} placeholder="Islamabad" />
        <Input label="Address" optional icon={MapPin} value={c.address} onChange={(e) => set('contact', 'address', e.target.value)} placeholder="Shop / area" />
      </div>
      <div className="settings__grid-2">
        <Input label="Instagram" optional icon={AtSign} value={form.social.instagram} onChange={(e) => set('social', 'instagram', e.target.value)} placeholder="@yourbusiness" />
        <Input label="Facebook page" optional icon={Globe} value={form.social.facebook} onChange={(e) => set('social', 'facebook', e.target.value)} placeholder="yourbusiness" />
      </div>
    </SettingsCard>
  );
}
