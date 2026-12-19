import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Sparkles, Palette, Package, ShoppingBag, Settings, LogOut } from 'lucide-react';
import { Logo, Button } from '../ui';
import useAuth from '../../hooks/useAuth';

// `ready: false` links are placeholders for features built in later stages
const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, ready: true },
  { to: '/dashboard/ai', label: 'AI Designer', icon: Sparkles, ready: true },
  { to: '/dashboard/design', label: 'Customize', icon: Palette, ready: true },
  { to: '/dashboard/products', label: 'Products', icon: Package, ready: true },
  { to: '/dashboard/orders', label: 'Orders', icon: ShoppingBag, ready: true },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings, ready: true },
];

export default function Sidebar({ open, onNavigate }) {
  const { logout } = useAuth();

  return (
    <aside className={`sidebar ${open ? 'sidebar--open' : ''}`}>
      <Logo to="/dashboard" />
      <nav className="sidebar__nav">
        {NAV_ITEMS.map(({ to, label, icon: Icon, ready }) =>
          ready ? (
            <NavLink
              key={to}
              to={to}
              end
              onClick={onNavigate}
              className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ) : (
            <span key={to} className="sidebar__link sidebar__link--disabled" aria-disabled="true">
              <Icon size={18} />
              {label}
              <span className="sidebar__soon">Soon</span>
            </span>
          )
        )}
      </nav>
      <Button variant="ghost" icon={LogOut} onClick={logout} fullWidth>
        Log out
      </Button>
    </aside>
  );
}
