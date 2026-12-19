// Layout for simple public pages (e.g. 404): landing navbar + footer
import { Outlet } from 'react-router-dom';
import LandingNavbar from '../landing/LandingNavbar';
import LandingFooter from '../landing/LandingFooter';

export default function MainLayout() {
  return (
    <div className="main-layout">
      <LandingNavbar onLanding={false} />
      <main className="main-layout__content">
        <Outlet />
      </main>
      <LandingFooter onLanding={false} />
    </div>
  );
}
