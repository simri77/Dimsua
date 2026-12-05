import { useTranslation } from 'react-i18next';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useLogoutMutation, useStaffSession } from '../api/hooks';
import { SafetyBanner } from '../components/SafetyBanner';

export function DashboardLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: user } = useStaffSession();
  const logout = useLogoutMutation();

  const handleLogout = async () => {
    await logout.mutateAsync();
    navigate('/staff/login');
  };

  const sidebarLinkClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary text-on-primary'
        : 'text-fg-secondary hover:bg-surface hover:text-fg'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <SafetyBanner />
      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-6 md:grid-cols-[240px_1fr]">
        <aside className="hv-card h-fit space-y-4">
          <div className="border-b border-border pb-3">
            <p className="text-sm font-semibold text-fg">{user?.name}</p>
            <span className="hv-badge-primary mt-1 uppercase">{user?.role}</span>
          </div>

          <nav className="space-y-1">
            {user?.role === 'admin' && (
              <NavLink to="/admin" end className={sidebarLinkClass}>
                {t('dashboard.adminTitle')}
              </NavLink>
            )}
            <NavLink to="/org" end className={sidebarLinkClass}>
              {t('dashboard.orgTitle')}
            </NavLink>
            <NavLink to="/" className={sidebarLinkClass}>
              {t('nav.home')}
            </NavLink>
          </nav>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="hv-btn-secondary w-full"
          >
            {t('nav.logout')}
          </button>
        </aside>

        <section className="min-w-0">
          <Outlet />
        </section>
      </div>
    </div>
  );
}
