// The five onboarding steps. Each receives the shared form state,
// an `update(path, value)` setter and that step's validation errors.
import { Phone, Mail, MapPin, Building2, AtSign, MessageCircle, CheckCircle2, XCircle, Pencil } from 'lucide-react';
import { Input, Textarea, SelectCard, ImageUpload, Spinner } from '../ui';
import { CATEGORIES, getCategory } from '../../data/categories';
import { storeUrl } from '../../utils/constants';

export function StepBusiness({ form, update, errors }) {
  return (
    <>
      <Input
        label="Business name"
        placeholder="e.g. Crumb & Co."
        value={form.name}
        onChange={(e) => update('name', e.target.value)}
        error={errors.name}
        maxLength={60}
        autoFocus
      />
      <div className="field">
        <span className="field__label">What do you sell?</span>
        <div className="onb__categories" role="radiogroup" aria-label="Business category">
          {CATEGORIES.map((c) => (
            <SelectCard
              key={c.id}
              icon={c.icon}
              title={c.label}
              text={c.text}
              selected={form.category === c.id}
              onSelect={() => update('category', c.id)}
            />
          ))}
        </div>
        {errors.category && <span className="field__error">{errors.category}</span>}
      </div>
      {form.category && (
        <Input
          label={form.category === 'other' ? 'What kind of business is it?' : 'Describe it in a few words'}
          optional
          placeholder={TYPE_EXAMPLES[form.category] || 'e.g. Plant nursery, gift shop, tailoring'}
          value={form.businessType || ''}
          onChange={(e) => update('businessType', e.target.value)}
          maxLength={40}
          hint="Helps Moldify choose a starting design and wording that fit you."
          error={errors.businessType}
        />
      )}
    </>
  );
}

const TYPE_EXAMPLES = {
  restaurant: 'e.g. Desi dhaba, coffee bar, burger joint',
  clothing: 'e.g. Streetwear brand, bridal boutique',
  bakery: 'e.g. Home bakery, custom cakes',
  crochet: 'e.g. Crochet plushies, resin art',
  beauty: 'e.g. Organic skincare, nail studio',
  electronics: 'e.g. Mobile shop, gaming accessories',
  jewellery: 'e.g. Silver jewellery, bridal sets',
  home: 'e.g. Furniture workshop, home décor shop',
  stationery: 'e.g. Bookshop, gift boxes',
  fitness: 'e.g. Gym, yoga studio, supplements',
  services: 'e.g. Tailor, salon, AC repair, tutoring',
};

export function StepStory({ form, update, errors }) {
  return (
    <>
      <Input
        label="Tagline"
        optional
        placeholder="e.g. Fresh bakes, made with love in Lahore"
        value={form.tagline}
        onChange={(e) => update('tagline', e.target.value)}
        maxLength={100}
        hint="A short line shown on your homepage."
        error={errors.tagline}
        autoFocus
      />
      <Textarea
        label="About your business"
        placeholder="Tell customers what makes you special — your story, what you make, and why people love it."
        value={form.description}
        onChange={(e) => update('description', e.target.value)}
        maxLength={600}
        rows={6}
        error={errors.description}
        hint="At least 20 characters. Used for your About section — the AI assistant also reads it to understand your brand."
      />
    </>
  );
}

export function StepContact({ form, update, errors }) {
  const c = form.contact;
  return (
    <>
      {errors.contact && <span className="field__error">{errors.contact}</span>}
      <div className="onb__grid-2">
        <Input
          label="Phone"
          icon={Phone}
          placeholder="0300 1234567"
          value={c.phone}
          onChange={(e) => update('contact.phone', e.target.value)}
          error={errors.phone}
          autoComplete="tel"
          autoFocus
        />
        <Input
          label="WhatsApp"
          optional
          icon={MessageCircle}
          placeholder="Same as phone?"
          value={c.whatsapp}
          onChange={(e) => update('contact.whatsapp', e.target.value)}
          error={errors.whatsapp}
        />
      </div>
      <Input
        label="Business email"
        icon={Mail}
        type="email"
        placeholder="hello@yourbusiness.com"
        value={c.email}
        onChange={(e) => update('contact.email', e.target.value)}
        error={errors.email}
      />
      <div className="onb__grid-2">
        <Input
          label="City"
          icon={Building2}
          placeholder="Islamabad"
          value={c.city}
          onChange={(e) => update('contact.city', e.target.value)}
          error={errors.city}
        />
        <Input
          label="Instagram"
          optional
          icon={AtSign}
          placeholder="@yourbusiness"
          value={form.social.instagram}
          onChange={(e) => update('social.instagram', e.target.value)}
        />
      </div>
      <Input
        label="Address"
        optional
        icon={MapPin}
        placeholder="Shop / home address (only if customers can visit)"
        value={c.address}
        onChange={(e) => update('contact.address', e.target.value)}
      />
    </>
  );
}

function SlugStatus({ status }) {
  if (status.state === 'checking') return <Spinner size={16} />;
  if (status.state === 'available') return <CheckCircle2 size={18} color="var(--color-success)" />;
  if (status.state === 'taken' || status.state === 'invalid') return <XCircle size={18} color="var(--color-error)" />;
  return null;
}

export function StepBranding({ form, update, errors, slugStatus, onSlugChange }) {
  const slugError = errors.slug || (['taken', 'invalid'].includes(slugStatus.state) ? slugStatus.reason : '');
  return (
    <>
      <ImageUpload
        label="Logo"
        hint="Optional · PNG, JPG or WEBP up to 2 MB · square works best"
        value={form.logo}
        onChange={(url) => update('logo', url)}
      />
      <Input
        label="Your store link"
        prefix="/store/"
        value={form.slug}
        onChange={(e) => onSlugChange(e.target.value)}
        suffix={<SlugStatus status={slugStatus} />}
        error={slugError}
        hint={
          slugStatus.state === 'available'
            ? `Nice — ${storeUrl(form.slug)} is yours.`
            : 'Lowercase letters, numbers and dashes. You can share this link anywhere.'
        }
        maxLength={40}
        autoCapitalize="off"
        spellCheck={false}
      />
    </>
  );
}

function ReviewRow({ label, value, onEdit }) {
  return (
    <div className="onb__review-row">
      <dt>{label}</dt>
      <dd>{value || <span className="text-muted">—</span>}</dd>
      <button type="button" onClick={onEdit} aria-label={`Edit ${label}`}>
        <Pencil size={14} />
      </button>
    </div>
  );
}

export function StepReview({ form, goTo }) {
  const c = form.contact;
  return (
    <dl className="onb__review">
      <ReviewRow label="Business" value={form.name} onEdit={() => goTo(0)} />
      <ReviewRow label="Category" value={getCategory(form.category).label} onEdit={() => goTo(0)} />
      <ReviewRow label="Tagline" value={form.tagline} onEdit={() => goTo(1)} />
      <ReviewRow
        label="About"
        value={form.description && (form.description.length > 120 ? `${form.description.slice(0, 120)}…` : form.description)}
        onEdit={() => goTo(1)}
      />
      <ReviewRow label="Contact" value={[c.phone, c.email].filter(Boolean).join(' · ')} onEdit={() => goTo(2)} />
      <ReviewRow label="Location" value={[c.city, c.address].filter(Boolean).join(', ')} onEdit={() => goTo(2)} />
      <ReviewRow
        label="Logo"
        value={form.logo && <img src={form.logo} alt="Your logo" className="onb__review-logo" />}
        onEdit={() => goTo(3)}
      />
      <ReviewRow label="Store link" value={storeUrl(form.slug)} onEdit={() => goTo(3)} />
    </dl>
  );
}
