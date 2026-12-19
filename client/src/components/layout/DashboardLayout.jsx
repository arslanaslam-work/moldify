// Logged-in area layout: sidebar + top bar + page
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import { Button } from '../ui';
import useAuth from '../../hooks/useAuth';

export default function DashboardLayout() {
  const { user, store } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const initials = user?.name?.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="dashboard">
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      {sidebarOpen && <div className="dashboard__scrim" onClick={() => setSidebarOpen(false)} />}
      <div className="dashboard__main">
        <header className="dashboard__topbar">
          <Button
            variant="ghost"
            size="sm"
            className="dashboard__menu-btn"
            icon={Menu}
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle menu"
          />
          <div className="dashboard__store">
            {store?.logo && <img src={store.logo} alt="" />}
            <span>{store?.name}</span>
          </div>
          <div className="row">
            <span className="dashboard__user">{user?.name}</span>
            <div className="avatar">{initials}</div>
          </div>
        </header>
        <main className="dashboard__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
