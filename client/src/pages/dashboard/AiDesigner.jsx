// AI Design Assistant — a design consultant conversation that produces real,
// applicable design configs (not just text tips).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, RefreshCw, Columns3, AlertCircle, ExternalLink, SlidersHorizontal, Info, Undo2 } from 'lucide-react';
import { Button, Spinner, Toast } from '../../components/ui';
import BriefForm from '../../components/ai/BriefForm';
import VariationCard from '../../components/ai/VariationCard';
import PreviewModal from '../../components/ai/PreviewModal';
import CompareView from '../../components/ai/CompareView';
import DesignLibrary from '../../components/ai/DesignLibrary';
import ReviewDialog from '../../components/ai/ReviewDialog';
import RedesignOptions from '../../components/ai/RedesignOptions';
import AnalysisCard from '../../components/ai/AnalysisCard';
import StorePreview from '../../components/storefront/StorePreview';
import useAuth from '../../hooks/useAuth';
import { aiApi } from '../../api/ai.api';
import { designApi } from '../../api/design.api';
import { getCategory } from '../../data/categories';
import { storePath } from '../../utils/constants';

const THINKING = [
  'Reading your brief…',
  'Looking at your logo colours…',
  'Choosing colour palettes…',
  'Pairing heading and body fonts…',
  'Arranging page layouts…',
  'Checking every colour is easy to read…',
];

function AssistantBubble({ children }) {
  return (
    <div className="bubble bubble--ai">
      <span className="bubble__avatar">
        <Sparkles size={16} />
      </span>
      <div className="bubble__content">{children}</div>
    </div>
  );
}

function UserBubble({ children }) {
  return (
    <div className="bubble bubble--user">
      <div className="bubble__content">{children}</div>
    </div>
  );
}

function Thinking() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % THINKING.length), 1600);
    return () => clearInterval(t);
  }, []);
  return (
    <AssistantBubble>
      <div className="thinking">
        <span className="thinking__dots">
          <i />
          <i />
          <i />
        </span>
        {THINKING[i]}
      </div>
      <div className="var-grid">
        {[0, 1, 2].map((n) => (
          <div key={n} className="var-card var-card--skeleton" />
        ))}
      </div>
    </AssistantBubble>
  );
}

const briefSummary = (b, mode, dirLabels = []) =>
  [mode === 'redesign' ? 'improve my current website' : '', getCategory(b.category).short, dirLabels.join(' / '), b.personality.join(', '), b.style, b.useLogo && b.logoColors.length ? 'inspired by my logo' : '']
    .filter(Boolean)
    .join(' · ');

export default function AiDesigner() {
  const { user, store, setStore } = useAuth();
  const [status, setStatus] = useState(null);
  const [brief, setBrief] = useState({
    description: '',
    category: store.category,
    personality: [],
    style: '',
    audience: '',
    colors: '',
    useLogo: Boolean(store.logo),
    logoColors: [],
  });
  const [rounds, setRounds] = useState([]); // [{ id, summary, source, model, notice, themes }]
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [library, setLibrary] = useState([]);
  const [preview, setPreview] = useState(null); // { list, index }
  const [compare, setCompare] = useState(null); // themes[]
  const [applyingId, setApplyingId] = useState(null);
  const [toast, setToast] = useState(null); // { message, undo }
  const [review, setReview] = useState(null); // theme waiting for the owner's approval
  const [mode, setMode] = useState('redesign');
  const [directions, setDirections] = useState([]);
  const [undoing, setUndoing] = useState(false);
  const endRef = useRef(null);

  const appliedId = store.designCustomized ? null : store.activeTheme;
  const storeForPreview = useMemo(() => ({ ...store }), [store]);

  const loadLibrary = useCallback(() => designApi.themes().then((d) => setLibrary(d.themes)).catch(() => {}), []);

  useEffect(() => {
    aiApi
      .status()
      .then((s) => {
        setStatus(s);
        // Pre-fill with the brief from last time
        const b = s.brief || {};
        setBrief((prev) => ({
          ...prev,
          description: b.description || prev.description,
          personality: b.personality?.length ? b.personality : prev.personality,
          style: b.style || prev.style,
          audience: b.audience || prev.audience,
          colors: b.colors || prev.colors,
          useLogo: store.logo ? b.useLogo ?? true : false,
        }));
      })
      .catch(() => setStatus({ aiConfigured: false }));
    loadLibrary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (rounds.length || loading) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [rounds.length, loading]);

  const dirLabels = (status?.directions || []).filter((d) => directions.includes(d.key)).map((d) => d.label);
  const currentSummary = briefSummary(brief, mode, dirLabels);

  const generate = async () => {
    setError(null);
    setLoading(true);
    const summary = currentSummary;
    try {
      const exclude = rounds.flatMap((r) => r.themes.map((t) => t.name));
      const res = await aiApi.generate({ brief, count: 3, exclude, mode, directions });
      setRounds((r) => [
        ...r,
        { id: res.batch, summary, mode: res.mode || mode, analysis: res.analysis, source: res.source, model: res.model, notice: res.notice, themes: res.themes },
      ]);
      setStatus((s) => ({ ...s, usage: res.usage }));
      loadLibrary();
    } catch (err) {
      setError({ message: err.message, summary });
    } finally {
      setLoading(false);
    }
  };

  // Every "Apply" first opens the review — nothing changes until the owner approves.
  const apply = (theme) => {
    setPreview(null);
    setCompare(null);
    setReview(theme);
  };

  const confirmApply = async ({ applyContent }) => {
    const theme = review;
    setApplyingId(theme._id);
    try {
      const res = await designApi.apply(theme._id, { applyContent });
      setStore(res.store); // the preview on the right updates immediately
      setReview(null);
      setToast({
        message: res.store.isPublished ? `“${theme.name}” is now live on your website` : `“${theme.name}” is applied (your store isn’t published yet)`,
        undo: true,
      });
    } catch (err) {
      setReview(null);
      setError({ message: `Couldn’t apply the design: ${err.message}` });
    } finally {
      setApplyingId(null);
    }
  };

  // Undo = restore the version saved just before applying (history index 0)
  const undo = async () => {
    setUndoing(true);
    try {
      const res = await designApi.restore(0);
      setStore(res.store);
      setToast({ message: 'Your previous design is back', undo: false });
    } catch (err) {
      setToast(null);
      setError({ message: `Couldn’t undo: ${err.message}` });
    } finally {
      setUndoing(false);
    }
  };

  const remove = async (theme) => {
    if (!window.confirm(`Delete “${theme.name}” from your library? Your website won’t change.`)) return;
    try {
      await designApi.remove(theme._id);
      setLibrary((l) => l.filter((t) => t._id !== theme._id));
      if (store.activeTheme === theme._id) setStore({ ...store, activeTheme: null });
    } catch (err) {
      setError({ message: err.message });
    }
  };

  const closeToast = useCallback(() => setToast(null), []);
  const usage = status?.usage;

  return (
    <div className="aid">
      <div className="page-header aid__header">
        <span className="eyebrow">AI Design Assistant</span>
        <h1>Let’s design your brand</h1>
        <div className="aid__status">
          {status === null ? (
            <Spinner size={14} />
          ) : status.aiConfigured ? (
            <span className="status-pill status-pill--on">
              <span /> AI connected · Google Gemini
            </span>
          ) : (
            <span className="status-pill">
              <span /> AI not connected · using Moldify’s design library
            </span>
          )}
        </div>
      </div>

      <div className="aid__layout">
        <section className="aid__chat" aria-live="polite">
          <AssistantBubble>
            <p>
              Hi {user.name.split(' ')[0]}! I’m your Moldify design consultant. Tell me about <strong>{store.name}</strong> and
              I’ll create three complete website designs — colours, fonts, layouts and style — made for your brand. You can
              preview them, compare them and apply the one you love.
            </p>
          </AssistantBubble>

          <BriefForm
            brief={brief}
            setBrief={setBrief}
            onSubmit={generate}
            loading={loading}
            usage={usage}
            submitLabel={mode === 'redesign' ? 'Review & redesign my store' : 'Generate 3 designs'}
          >
            <RedesignOptions
              mode={mode}
              setMode={setMode}
              directions={directions}
              setDirections={setDirections}
              available={status?.directions || []}
              recommended={status?.recommendedDirections || []}
            />
          </BriefForm>

          {rounds.map((round, ri) => (
            <div key={round.id} className="aid__round" ref={ri === rounds.length - 1 ? endRef : undefined}>
              <UserBubble>{round.mode === 'redesign' ? 'Redesign' : 'Design'} my website: {round.summary}</UserBubble>
              <AssistantBubble>
                {round.mode === 'redesign' && round.analysis && (
                  <>
                    <p>I reviewed your current website first. Here’s what I found:</p>
                    <AnalysisCard analysis={round.analysis} />
                  </>
                )}
                <p>
                  {round.mode === 'redesign' ? 'Based on that, here are three redesigns' : ri === 0 ? 'Here are three directions' : 'Here are three fresh directions'} for{' '}
                  {store.name}
                  {store.name.endsWith('.') ? ' ' : '. '}
                  Each one uses a different page layout, section order and typography — not just different colours. Nothing changes on
                  your website until you review and approve a design.
                </p>
                {round.notice && (
                  <p className="aid__notice">
                    <Info size={15} /> {round.notice.message}
                  </p>
                )}
                <div className="var-grid">
                  {round.themes.map((t, i) => (
                    <VariationCard
                      key={t._id}
                      theme={t}
                      store={storeForPreview}
                      applied={appliedId === t._id}
                      applying={applyingId === t._id}
                      onPreview={() => setPreview({ list: round.themes, index: i })}
                      onApply={() => apply(t)}
                    />
                  ))}
                </div>
                <div className="aid__round-actions">
                  <Button variant="secondary" icon={Columns3} onClick={() => setCompare(round.themes)}>
                    Compare side by side
                  </Button>
                  {ri === rounds.length - 1 && (
                    <Button variant="secondary" icon={RefreshCw} onClick={generate} disabled={loading}>
                      Show me different designs
                    </Button>
                  )}
                </div>
              </AssistantBubble>
            </div>
          ))}

          {loading && (
            <div ref={endRef}>
              <UserBubble>
                {mode === 'redesign' ? 'Redesign' : 'Design'} my website: {currentSummary}
              </UserBubble>
              <Thinking />
            </div>
          )}

          {error && (
            <AssistantBubble>
              <p className="aid__error">
                <AlertCircle size={16} /> Sorry, something went wrong: {error.message}
              </p>
              {error.summary && (
                <Button size="sm" variant="secondary" icon={RefreshCw} onClick={generate}>
                  Try again
                </Button>
              )}
            </AssistantBubble>
          )}

          <DesignLibrary
            themes={library}
            appliedId={appliedId}
            applyingId={applyingId}
            onPreview={(i) => setPreview({ list: library, index: i })}
            onApply={apply}
            onDelete={remove}
          />
        </section>

        <aside className="aid__live">
          <div className="aid__live-inner">
            <div className="aid__live-head">
              <span className="eyebrow">Your website now</span>
              {store.designCustomized && <span className="source-badge">Customized</span>}
            </div>
            <StorePreview design={store.design} store={store} fullPage maxHeight={460} />
            <div className="aid__live-actions">
              <Button to="/dashboard/design" variant="secondary" size="sm" icon={SlidersHorizontal}>
                Fine-tune
              </Button>
              <Button href={storePath(store.slug)} target="_blank" rel="noreferrer" variant="ghost" size="sm" icon={ExternalLink}>
                View store
              </Button>
            </div>
          </div>
        </aside>
      </div>

      {preview && (
        <PreviewModal
          themes={preview.list}
          index={preview.index}
          store={storeForPreview}
          appliedId={appliedId}
          applyingId={applyingId}
          onApply={apply}
          onClose={() => setPreview(null)}
          onNavigate={(index) => setPreview((p) => ({ ...p, index }))}
        />
      )}
      {compare && (
        <CompareView
          themes={compare}
          store={storeForPreview}
          appliedId={appliedId}
          applyingId={applyingId}
          onApply={apply}
          onClose={() => setCompare(null)}
        />
      )}

      {review && (
        <ReviewDialog
          theme={review}
          store={store}
          applying={applyingId === review._id}
          onConfirm={confirmApply}
          onClose={() => setReview(null)}
        />
      )}

      <Toast message={toast?.message} onClose={closeToast} duration={toast?.undo ? 12000 : 6000}>
        {toast?.undo && (
          <Button size="sm" variant="light" icon={Undo2} onClick={undo} loading={undoing}>
            Undo
          </Button>
        )}
        <Button to="/dashboard/design" size="sm" variant="light">
          Fine-tune it
        </Button>
        <Button href={storePath(store.slug)} target="_blank" rel="noreferrer" size="sm" variant="outline-light">
          View store
        </Button>
      </Toast>
    </div>
  );
}
