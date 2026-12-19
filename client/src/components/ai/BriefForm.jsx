// The consultant's questions. Everything is optional except the category —
// the more the owner shares, the more personal the designs.
import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Button, Switch, ImageUpload, Spinner } from '../ui';
import { CATEGORIES } from '../../data/categories';
import { extractLogoColors } from '../../utils/logoColors';
import { storeApi } from '../../api/store.api';
import useAuth from '../../hooks/useAuth';

export const PERSONALITIES = ['Warm', 'Playful', 'Elegant', 'Bold', 'Minimal', 'Natural', 'Luxurious', 'Friendly', 'Modern', 'Traditional', 'Cozy', 'Vibrant'];
export const STYLES = [
  'Minimal & clean', 'Editorial & premium', 'Soft & handmade', 'Bold & colourful',
  'Rustic & natural', 'Dark & modern', 'Vintage & classic', 'Playful & fun',
];
const MAX_PERSONALITY = 4;

const PLACEHOLDERS = {
  restaurant: 'e.g. A warm, inviting site where people can see our menu and order for delivery.',
  clothing: 'e.g. A premium, minimal store that feels like a fashion magazine for our streetwear drops.',
  bakery: 'e.g. A sweet, cosy site to show our cakes and take custom birthday orders.',
  crochet: 'e.g. A soft, handmade-feeling shop for my crochet flowers and plushies.',
  beauty: 'e.g. A clean, elegant store for our natural skincare that feels calm and trustworthy.',
  electronics: 'e.g. A modern, techy store that shows lots of gadgets clearly with prices.',
  other: 'e.g. A friendly, professional site that shows what we sell and how to order.',
};

function Question({ n, title, hint, children }) {
  return (
    <div className="brief__q">
      <div className="brief__q-head">
        <span className="brief__q-n">{n}</span>
        <div>
          <h3>{title}</h3>
          {hint && <p>{hint}</p>}
        </div>
      </div>
      <div className="brief__q-body">{children}</div>
    </div>
  );
}

function Chips({ options, isOn, onToggle, label }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value ?? o} type="button" className={`chip ${isOn(o.value ?? o) ? 'chip--on' : ''}`} onClick={() => onToggle(o.value ?? o)} aria-pressed={isOn(o.value ?? o)}>
          {o.icon && <o.icon size={14} />}
          {o.label ?? o}
        </button>
      ))}
    </div>
  );
}

export default function BriefForm({ brief, setBrief, onSubmit, loading, usage, submitLabel = 'Generate 3 designs', children }) {
  const { store, setStore } = useAuth();
  const [logoColors, setLogoColors] = useState([]);
  const [extracting, setExtracting] = useState(false);
  const set = (k, v) => setBrief((b) => ({ ...b, [k]: v }));

  // Read the main colours of the logo (sent to the AI and the fallback)
  useEffect(() => {
    if (!store.logo) {
      setLogoColors([]);
      return;
    }
    setExtracting(true);
    extractLogoColors(store.logo).then((c) => {
      setLogoColors(c);
      setExtracting(false);
    });
  }, [store.logo]);

  useEffect(() => {
    setBrief((b) => ({ ...b, logoColors: b.useLogo ? logoColors : [] }));
  }, [logoColors, brief.useLogo, setBrief]);

  const togglePersonality = (p) =>
    set('personality', brief.personality.includes(p) ? brief.personality.filter((x) => x !== p) : brief.personality.length < MAX_PERSONALITY ? [...brief.personality, p] : brief.personality);

  const saveLogo = async (url) => {
    const res = await storeApi.update({ logo: url });
    setStore(res.store);
    set('useLogo', Boolean(url));
  };

  const submit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form className="brief" onSubmit={submit}>
      {children}
      <Question n="1" title="What kind of website do you want?" hint="Describe the feeling and what customers should do there.">
        <textarea
          className="field__input"
          rows={3}
          maxLength={500}
          value={brief.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder={PLACEHOLDERS[brief.category] || PLACEHOLDERS.other}
          aria-label="What kind of website do you want?"
        />
      </Question>

      <Question n="2" title="Your business category">
        <Chips
          label="Business category"
          options={CATEGORIES.map((c) => ({ value: c.id, label: c.short, icon: c.icon }))}
          isOn={(v) => brief.category === v}
          onToggle={(v) => set('category', v)}
        />
      </Question>

      <Question n="3" title="Your brand personality" hint={`Pick up to ${MAX_PERSONALITY} words that describe your brand.`}>
        <Chips label="Brand personality" options={PERSONALITIES} isOn={(v) => brief.personality.includes(v)} onToggle={togglePersonality} />
      </Question>

      <Question n="4" title="Preferred design style">
        <Chips label="Design style" options={STYLES} isOn={(v) => brief.style === v} onToggle={(v) => set('style', brief.style === v ? '' : v)} />
      </Question>

      <div className="brief__row">
        <Question n="5" title="Who are your customers?" hint="Optional">
          <input
            className="field__input"
            maxLength={150}
            value={brief.audience}
            onChange={(e) => set('audience', e.target.value)}
            placeholder="e.g. Young professionals, families, students"
            aria-label="Who are your customers?"
          />
        </Question>
        <Question n="6" title="Colours you love or want to avoid" hint="Optional">
          <input
            className="field__input"
            maxLength={150}
            value={brief.colors}
            onChange={(e) => set('colors', e.target.value)}
            placeholder="e.g. Love sage green and cream, no bright red"
            aria-label="Colour preferences"
          />
        </Question>
      </div>

      <Question n="7" title="Logo inspiration" hint="The AI looks at your logo to suggest colours that match it.">
        {store.logo ? (
          <div className="brief__logo">
            <img src={store.logo} alt="Your logo" />
            <div className="brief__logo-info">
              <div className="row">
                <Switch checked={brief.useLogo} onChange={(v) => set('useLogo', v)} label="Use my logo for inspiration" />
                <span>Use my logo for inspiration</span>
              </div>
              <div className="brief__logo-colors">
                {extracting ? (
                  <Spinner size={14} />
                ) : logoColors.length ? (
                  <>
                    <small>Colours found:</small>
                    {logoColors.map((c) => (
                      <span key={c} className="swatch" style={{ background: c }} title={c} />
                    ))}
                  </>
                ) : (
                  <small>No strong colours found — the AI will still look at its style.</small>
                )}
              </div>
            </div>
          </div>
        ) : (
          <ImageUpload label="" hint="Upload your logo (it’s also added to your store)" value="" onChange={saveLogo} />
        )}
      </Question>

      <div className="brief__submit">
        <Button type="submit" size="lg" icon={loading ? undefined : Sparkles} loading={loading} disabled={!brief.category || loading}>
          {loading ? 'Designing…' : submitLabel}
        </Button>
        {usage && (
          <span className="brief__usage">
            {usage.remaining > 0 ? `${usage.remaining} of ${usage.limit} AI generations left today` : 'Today’s AI generations are used — you’ll get designs from our library'}
          </span>
        )}
      </div>
    </form>
  );
}
