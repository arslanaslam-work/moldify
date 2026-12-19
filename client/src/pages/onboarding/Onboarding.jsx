// Business onboarding: a 5-step wizard that creates the owner's store
// (POST /api/stores) with a live preview of the starting design.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Sparkles } from 'lucide-react';
import { Alert, Button, Logo, ProgressSteps } from '../../components/ui';
import StorePreview from '../../components/storefront/StorePreview';
import {
  StepBusiness, StepStory, StepContact, StepBranding, StepReview,
} from '../../components/onboarding/OnboardingSteps';
import useAuth from '../../hooks/useAuth';
import useSlugAvailability, { cleanSlugInput } from '../../hooks/useSlugAvailability';
import { storeApi, themeApi } from '../../api/store.api';
import { validateContact, validateProfile } from '../../utils/validators';
import { DEFAULT_DESIGN } from '../../utils/design';
import slugify from '../../utils/slugify';

const STEPS = [
  { label: 'Business', title: 'Let’s start with your business', subtitle: 'Your name and category help us pick a starting design that suits you.' },
  { label: 'Story', title: 'Tell customers your story', subtitle: 'What you sell and what makes you special. You can change this any time.' },
  { label: 'Contact', title: 'Where are you, and how can customers reach you?', subtitle: 'Your contact details and location are shown on your store.' },
  { label: 'Branding', title: 'Add your logo and store link', subtitle: 'Your link is where customers will find your store.' },
  { label: 'Review', title: 'Everything look right?', subtitle: 'Create your store now — you’ll customise its design next.' },
];

const emptyForm = (email = '') => ({
  name: '',
  category: '',
  businessType: '',
  tagline: '',
  description: '',
  contact: { phone: '', whatsapp: '', email, city: '', address: '' },
  social: { instagram: '' },
  logo: '',
  slug: '',
});

const draftKey = (userId) => `moldify_onboarding_${userId}`;

function validateStep(step, form) {
  const all = validateProfile(form);
  if (step === 0) return Object.fromEntries(Object.entries(all).filter(([k]) => k !== 'description'));
  if (step === 1) return all.description ? { description: all.description } : {};
  if (step === 2) return validateContact(form.contact);
  if (step === 3 && !form.slug) return { slug: 'Choose a link for your store' };
  return {};
}

export default function Onboarding() {
  const { user, setStore, logout } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState(() => {
    try {
      const saved = localStorage.getItem(draftKey(user._id));
      if (saved) return { ...emptyForm(user.email), ...JSON.parse(saved) };
    } catch {
      /* ignore */
    }
    return emptyForm(user.email);
  });
  const [errors, setErrors] = useState({});
  const [slugTouched, setSlugTouched] = useState(Boolean(form.slug));
  const [presets, setPresets] = useState([]);
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Save progress so a refresh doesn't lose it
  useEffect(() => {
    try {
      localStorage.setItem(draftKey(user._id), JSON.stringify(form));
    } catch {
      /* ignore */
    }
  }, [form, user._id]);

  // Starting themes (one per category) from the API
  useEffect(() => {
    themeApi.presets().then((d) => setPresets(d.presets)).catch(() => setPresets([]));
  }, []);

  // Suggest a store link from the business name until the owner edits it
  useEffect(() => {
    if (!slugTouched) setForm((f) => ({ ...f, slug: slugify(f.name) }));
  }, [form.name, slugTouched]);

  // Live availability check for the store link
  const slugStatus = useSlugAvailability(form.slug);

  const update = (path, value) => {
    setForm((prev) => {
      const [a, b] = path.split('.');
      return b ? { ...prev, [a]: { ...prev[a], [b]: value } } : { ...prev, [a]: value };
    });
    setErrors({});
  };

  const onSlugChange = (value) => {
    setSlugTouched(true);
    update('slug', cleanSlugInput(value));
  };

  const preset = useMemo(
    () => presets.find((p) => p.category === (form.category || 'other')),
    [presets, form.category]
  );

  const next = () => {
    const e = validateStep(step, form);
    if (step === 3 && slugStatus.state !== 'available') {
      e.slug = slugStatus.state === 'checking' ? 'Still checking this link…' : e.slug || slugStatus.reason || 'Choose an available link';
    }
    setErrors(e);
    if (Object.keys(e).length) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const back = () => {
    setErrors({});
    setStep((s) => Math.max(s - 1, 0));
  };

  const submit = async () => {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const { store } = await storeApi.create({
        ...form,
        slug: form.slug.replace(/-+$/, ''),
        contact: { ...form.contact, whatsapp: form.contact.whatsapp || form.contact.phone },
      });
      try {
        localStorage.removeItem(draftKey(user._id));
      } catch {
        /* ignore */
      }
      try {
        sessionStorage.setItem('moldify_welcome', '1'); // read once by the dashboard
      } catch {
        /* ignore */
      }
      setStore(store); // the route guard now sends the owner to /dashboard
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setSubmitError(err);
      setSubmitting(false);
    }
  };

  const current = STEPS[step];
  const stepProps = { form, update, errors };

  return (
    <div className="onb">
      <header className="onb__top">
        <div className="onb__top-inner">
          <Logo to="/" />
          <div className="onb__progress">
            <ProgressSteps steps={STEPS.map((s) => s.label)} current={step} />
          </div>
          <Button variant="ghost" size="sm" icon={LogOut} onClick={logout}>
            <span className="onb__logout-text">Log out</span>
          </Button>
        </div>
      </header>

      <div className="onb__body">
        <section className="onb__form" key={step}>
          <span className="eyebrow">
            Step {step + 1} of {STEPS.length}
          </span>
          <h1 className="onb__title">{current.title}</h1>
          <p className="onb__subtitle">{current.subtitle}</p>

          <div className="onb__fields">
            {step === 0 && <StepBusiness {...stepProps} />}
            {step === 1 && <StepStory {...stepProps} />}
            {step === 2 && <StepContact {...stepProps} />}
            {step === 3 && <StepBranding {...stepProps} slugStatus={slugStatus} onSlugChange={onSlugChange} />}
            {step === 4 && <StepReview form={form} goTo={setStep} />}
            {submitError && (
              <Alert type="error" details={submitError.details}>
                {submitError.message}
              </Alert>
            )}
          </div>

          <div className="onb__nav">
            {step > 0 ? (
              <Button variant="secondary" onClick={back} disabled={submitting}>
                Back
              </Button>
            ) : (
              <span />
            )}
            {step < STEPS.length - 1 ? (
              <Button onClick={next} arrow>
                Continue
              </Button>
            ) : (
              <Button onClick={submit} loading={submitting} icon={Sparkles}>
                Create my store
              </Button>
            )}
          </div>
        </section>

        <aside className="onb__preview">
          <div className="onb__preview-sticky">
            <div className="onb__preview-head">
              <span className="eyebrow">Live preview</span>

            </div>
            <StorePreview
              design={preset?.design || DEFAULT_DESIGN}
              store={{
                name: form.name || 'Your business',
                tagline: form.tagline,
                logo: form.logo,
                category: form.category || 'other',
                slug: form.slug,
              }}
            />
            <p className="onb__preview-note">
              <Sparkles size={14} /> A rough preview. When you create your store it gets its own starting design (no two
              stores start the same), and the AI Design Assistant can redesign it for your brand.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
