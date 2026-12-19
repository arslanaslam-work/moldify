// Design editor: fine-tune the live design (from the AI or a preset).
// Every change re-renders the preview instantly through CSS variables;
// "Save" stores the design in MongoDB and the public store uses it.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Monitor, Smartphone, Save, RotateCcw, Sparkles, ExternalLink, BookmarkPlus } from 'lucide-react';
import { Alert, Button, Switch, Toast } from '../../components/ui';
import { Group, ColorField, ChoiceRow, FontSelect, Slider, SectionsEditor } from '../../components/customize/Controls';
import { TemplatePicker, ContentEditor, DesignHistory } from '../../components/customize/StoreExtras';
import StorePreview from '../../components/storefront/StorePreview';
import useAuth from '../../hooks/useAuth';
import { designApi } from '../../api/design.api';
import { completeDesign, LABELS } from '../../utils/design';
import { FONT_OPTIONS, loadFonts } from '../../utils/fonts';
import { storePath } from '../../utils/constants';

const COLOR_FIELDS = [
  ['primary', 'Primary (buttons)'],
  ['secondary', 'Secondary'],
  ['accent', 'Accent'],
  ['background', 'Background'],
  ['surface', 'Surface (cards)'],
  ['text', 'Text'],
  ['muted', 'Muted text'],
];

const PRESET_KEYS = {
  restaurant: 'ember-table', clothing: 'atelier-mono', bakery: 'sugar-crumb', crochet: 'soft-loop',
  beauty: 'bloom-ritual', electronics: 'circuit', other: 'fresh-start',
};

export default function Customize() {
  const { store, setStore } = useAuth();
  const saved = useMemo(() => completeDesign(store.design), [store.design]);
  const [design, setDesign] = useState(saved);
  const [device, setDevice] = useState('desktop');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [themeName, setThemeName] = useState('');
  const [historyKey, setHistoryKey] = useState(0); // reloads the version list after a save
  const dirty = JSON.stringify(design) !== JSON.stringify(saved);

  // Let the font dropdown show every font in its own typeface
  useEffect(() => loadFonts(FONT_OPTIONS), []);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const warn = (e) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = (group, key, value) =>
    setDesign((d) => (key ? { ...d, [group]: { ...d[group], [key]: value } } : { ...d, [group]: value }));

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await designApi.update(design);
      setStore(res.store);
      setDesign(completeDesign(res.store.design));
      setHistoryKey((k) => k + 1);
      setToast(
        res.fixes?.length
          ? 'Saved — we adjusted a few colours so text stays easy to read'
          : res.store.isPublished
            ? 'Your website design is saved and live'
            : 'Your design is saved (publish your store from Settings when ready)'
      );
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  const saveToLibrary = async () => {
    if (!themeName.trim()) return;
    setError(null);
    try {
      if (dirty) {
        const res = await designApi.update(design);
        setStore(res.store);
      }
      const res = await designApi.saveAsTheme(themeName.trim());
      setStore(res.store);
      setThemeName('');
      setToast(`Saved “${res.theme.name}” to your design library`);
    } catch (err) {
      setError(err);
    }
  };

  const resetToPreset = async () => {
    if (!window.confirm('Replace your current design with the starter theme for your category? You can restore it from Version history.')) return;
    try {
      const res = await designApi.applyPreset(PRESET_KEYS[store.category] || 'fresh-start');
      setStore(res.store);
      setDesign(completeDesign(res.store.design));
      setHistoryKey((k) => k + 1);
      setToast('Starter theme applied — your previous design is in Version history');
    } catch (err) {
      setError(err);
    }
  };

  const closeToast = useCallback(() => setToast(null), []);
  const { colors, typography: t, layout: l, buttons: b, style: s } = design;

  return (
    <div className="cz">
      <div className="cz__bar">
        <div>
          <span className="eyebrow">Customize</span>
          <h1 className="cz__title">Design editor</h1>
        </div>
        <div className="cz__bar-actions">
          {dirty && <span className="cz__dirty">Unsaved changes</span>}
          <Button variant="ghost" icon={RotateCcw} onClick={() => setDesign(saved)} disabled={!dirty}>
            Undo changes
          </Button>
          <Button icon={Save} onClick={save} loading={saving} disabled={!dirty}>
            Save & publish design
          </Button>
        </div>
      </div>

      {error && (
        <Alert type="error" details={error.details}>
          {error.message}
        </Alert>
      )}

      <div className="cz__layout">
        <div className="cz__panel">
          <Group title="Page layout">
            <TemplatePicker value={l.template} onChange={(v) => set('layout', 'template', v)} />
          </Group>

          <Group title="Text & photos">
            <ContentEditor key={JSON.stringify([store.content, store.banner])} store={store} setStore={setStore} onSaved={setToast} onError={setError} />
          </Group>

          <Group title="Colours">
            {COLOR_FIELDS.map(([k, label]) => (
              <ColorField key={k} label={label} value={colors[k]} onChange={(v) => set('colors', k, v)} />
            ))}
          </Group>

          <Group title="Typography">
            <FontSelect label="Heading font" value={t.headingFont} onChange={(v) => set('typography', 'headingFont', v)} />
            <FontSelect label="Body font" value={t.bodyFont} onChange={(v) => set('typography', 'bodyFont', v)} />
            <ChoiceRow label="Heading weight" group="headingWeight" value={t.headingWeight} onChange={(v) => set('typography', 'headingWeight', v)} />
            <div className="cz-toggle">
              <span>Uppercase headings</span>
              <Switch
                checked={t.headingCase === 'uppercase'}
                onChange={(on) => set('typography', 'headingCase', on ? 'uppercase' : 'normal')}
                label="Uppercase headings"
              />
            </div>
          </Group>

          <Group title="Layout">
            {l.template === 'classic' ? (
              <>
                <ChoiceRow label="Hero section" group="hero" value={l.hero} onChange={(v) => set('layout', 'hero', v)} />
                <ChoiceRow label="Navigation" group="nav" value={l.nav} onChange={(v) => set('layout', 'nav', v)} />
              </>
            ) : (
              <p className="cz-note">
                The {LABELS.template[l.template]} layout has its own hero and navigation. Choose the Classic layout to pick them yourself.
              </p>
            )}
            <ChoiceRow label="Product display" group="productDisplay" value={l.productDisplay} onChange={(v) => set('layout', 'productDisplay', v)} />
            <ChoiceRow label="Cards" group="card" value={l.card} onChange={(v) => set('layout', 'card', v)} />
          </Group>

          <Group title="Page sections">
            <SectionsEditor sections={l.sections} onChange={(v) => set('layout', 'sections', v)} />
          </Group>

          <Group title="Visual style">
            <ChoiceRow label="Background" group="background" value={s.background} onChange={(v) => set('style', 'background', v)} />
            <ChoiceRow label="Image style" group="imageStyle" value={s.imageStyle} onChange={(v) => set('style', 'imageStyle', v)} />
            <ChoiceRow label="Spacing" group="spacing" value={s.spacing} onChange={(v) => set('style', 'spacing', v)} />
            <ChoiceRow label="Borders" group="borders" value={s.borders} onChange={(v) => set('style', 'borders', v)} />
            <ChoiceRow label="Decoration" group="decoration" value={s.decoration} onChange={(v) => set('style', 'decoration', v)} />
          </Group>

          <Group title="Buttons & corners">
            <ChoiceRow
              label="Button style"
              group="buttonStyle"
              value={b.style}
              onChange={(v) => setDesign((d) => ({ ...d, buttons: { style: v, radius: v === 'pill' ? 40 : Math.min(d.buttons.radius, 16) } }))}
            />
            {b.style !== 'pill' && <Slider label="Button corners" value={b.radius} min={0} max={24} onChange={(v) => set('buttons', 'radius', v)} />}
            <Slider label="Card & image corners" value={design.radius} min={0} max={32} onChange={(v) => set('radius', null, v)} />
          </Group>

          <Group title="Version history">
            <DesignHistory
              refreshKey={historyKey}
              dirty={dirty}
              onError={setError}
              onRestored={(next) => {
                setStore(next);
                setDesign(completeDesign(next.design));
                setHistoryKey((k) => k + 1);
                setToast('Earlier design restored');
              }}
            />
          </Group>

          <Group title="Save to your library">
            <div className="cz-save-theme">
              <input
                className="field__input"
                placeholder="Name this design, e.g. Eid collection"
                value={themeName}
                maxLength={40}
                onChange={(e) => setThemeName(e.target.value)}
              />
              <Button variant="secondary" icon={BookmarkPlus} onClick={saveToLibrary} disabled={!themeName.trim()}>
                Save
              </Button>
            </div>
            <div className="cz-links">
              <Button to="/dashboard/ai" variant="ghost" size="sm" icon={Sparkles}>
                Get new ideas from the AI
              </Button>
              <Button variant="ghost" size="sm" icon={RotateCcw} onClick={resetToPreset}>
                Start over from the starter theme
              </Button>
            </div>
          </Group>
        </div>

        <div className="cz__preview">
          <div className="cz__preview-bar">
            <div className="segmented">
              <button type="button" className={device === 'desktop' ? 'on' : ''} onClick={() => setDevice('desktop')} aria-pressed={device === 'desktop'}>
                <Monitor size={15} /> Desktop
              </button>
              <button type="button" className={device === 'mobile' ? 'on' : ''} onClick={() => setDevice('mobile')} aria-pressed={device === 'mobile'}>
                <Smartphone size={15} /> Mobile
              </button>
            </div>
            <Button href={storePath(store.slug)} target="_blank" rel="noreferrer" variant="ghost" size="sm" icon={ExternalLink}>
              Open live store
            </Button>
          </div>
          <div className={`cz__frame cz__frame--${device}`}>
            <StorePreview
              key={device}
              design={design}
              store={store}
              fullPage
              baseWidth={device === 'desktop' ? 1200 : 400}
              maxHeight={device === 'desktop' ? 680 : 700}
            />
          </div>
        </div>
      </div>

      <Toast message={toast} onClose={closeToast}>
        <Button href={storePath(store.slug)} target="_blank" rel="noreferrer" size="sm" variant="light">
          View store
        </Button>
      </Toast>
    </div>
  );
}
