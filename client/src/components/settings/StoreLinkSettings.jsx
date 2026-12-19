// Store visibility (publish) and the public store link
import { useState } from 'react';
import { CheckCircle2, XCircle, Copy, ExternalLink } from 'lucide-react';
import { Button, Input, Spinner, Switch, Alert } from '../ui';
import SettingsCard, { useSave } from './SettingsCard';
import { storeApi } from '../../api/store.api';
import useAuth from '../../hooks/useAuth';
import useSlugAvailability, { cleanSlugInput } from '../../hooks/useSlugAvailability';
import { storePath, storeUrl } from '../../utils/constants';

function SlugIcon({ state }) {
  if (state === 'checking') return <Spinner size={16} />;
  if (state === 'available' || state === 'current') return <CheckCircle2 size={18} color="var(--color-success)" />;
  if (state === 'taken' || state === 'invalid') return <XCircle size={18} color="var(--color-error)" />;
  return null;
}

export default function StoreLinkSettings() {
  const { store, setStore } = useAuth();
  const [slug, setSlug] = useState(store.slug);
  const status = useSlugAvailability(slug, store.slug);
  const [slugSave, runSlug] = useSave();
  const [publishSave, runPublish] = useSave();
  const [copied, setCopied] = useState(false);

  const fullUrl = `${window.location.origin}${storePath(store.slug)}`;
  const slugChanged = slug.replace(/-+$/, '') !== store.slug;
  const canSaveSlug = slugChanged && status.state === 'available';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked — the link is still visible to copy by hand */
    }
  };

  const togglePublish = (value) =>
    runPublish(async () => {
      const res = await storeApi.setPublished(value);
      setStore(res.store);
    });

  const saveSlug = () =>
    runSlug(async () => {
      const res = await storeApi.updateSlug(slug.replace(/-+$/, ''));
      setStore(res.store);
      setSlug(res.store.slug);
    });

  return (
    <>
      <SettingsCard title="Store visibility" description="Choose whether customers can see your full store." save={publishSave}>
        <div className="settings__publish">
          <div>
            <strong>{store.isPublished ? 'Your store is live' : 'Your store is not published'}</strong>
            <p>
              {store.isPublished
                ? 'Anyone with your link can browse your store — no account needed.'
                : 'Visitors see a “coming soon” page with your contact details. You can still preview everything.'}
            </p>
          </div>
          <Switch
            checked={store.isPublished}
            onChange={togglePublish}
            disabled={publishSave.saving}
            label="Publish store"
          />
        </div>
        <div className="settings__link-box">
          <span className="settings__link-url">{storeUrl(store.slug)}</span>
          <div className="row">
            <Button size="sm" variant="secondary" icon={Copy} onClick={copy}>
              {copied ? 'Copied!' : 'Copy'}
            </Button>
            <Button size="sm" variant="secondary" icon={ExternalLink} href={storePath(store.slug)} target="_blank" rel="noreferrer">
              {store.isPublished ? 'View store' : 'Preview'}
            </Button>
          </div>
        </div>
      </SettingsCard>

      <SettingsCard
        title="Store link"
        description="Your store’s unique web address."
        onSubmit={saveSlug}
        save={slugSave}
        dirty={canSaveSlug}
        submitLabel="Change link"
      >
        <Input
          label="Store link"
          prefix="/store/"
          value={slug}
          onChange={(e) => setSlug(cleanSlugInput(e.target.value))}
          suffix={<SlugIcon state={status.state} />}
          error={['taken', 'invalid', 'error'].includes(status.state) ? status.reason : ''}
          hint={status.state === 'available' ? `${storeUrl(slug)} is available.` : 'Lowercase letters, numbers and dashes.'}
          maxLength={40}
          autoCapitalize="off"
          spellCheck={false}
        />
        {slugChanged && (
          <Alert type="warning">
            Your old link ({storeUrl(store.slug)}) will stop working. Update it anywhere you’ve shared it.
          </Alert>
        )}
      </SettingsCard>
    </>
  );
}
