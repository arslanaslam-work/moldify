import { useSearchParams } from 'react-router-dom';
import { Store, MapPin, Link2, UserCog, Truck } from 'lucide-react';
import BusinessSettings from '../../components/settings/BusinessSettings';
import ContactSettings from '../../components/settings/ContactSettings';
import StoreLinkSettings from '../../components/settings/StoreLinkSettings';
import AccountSettings from '../../components/settings/AccountSettings';
import ShopSettings from '../../components/settings/ShopSettings';

const TABS = [
  { id: 'business', label: 'Business profile', icon: Store, Panel: BusinessSettings },
  { id: 'contact', label: 'Contact & location', icon: MapPin, Panel: ContactSettings },
  { id: 'shop', label: 'Checkout & delivery', icon: Truck, Panel: ShopSettings },
  { id: 'store', label: 'Store link & visibility', icon: Link2, Panel: StoreLinkSettings },
  { id: 'account', label: 'Account & security', icon: UserCog, Panel: AccountSettings },
];

export default function Settings() {
  const [params, setParams] = useSearchParams();
  const active = TABS.find((t) => t.id === params.get('tab')) || TABS[0];
  const { Panel } = active;

  return (
    <div className="settings">
      <div className="page-header">
        <span className="eyebrow">Settings</span>
        <h1>Store settings</h1>
        <p>Update your business details, store link and account.</p>
      </div>

      <div className="settings__layout">
        <nav className="settings__tabs" role="tablist" aria-label="Settings sections">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active.id === id}
              className={`settings__tab ${active.id === id ? 'settings__tab--active' : ''}`}
              onClick={() => setParams({ tab: id }, { replace: true })}
            >
              <Icon size={17} /> {label}
            </button>
          ))}
        </nav>
        <div className="settings__panel" key={active.id}>
          <Panel />
        </div>
      </div>
    </div>
  );
}
