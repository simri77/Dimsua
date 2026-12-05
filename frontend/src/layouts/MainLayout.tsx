import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useStaffSession } from '../api/hooks';
import { SafetyBanner } from '../components/SafetyBanner';

export function MainLayout() {
  const { t } = useTranslation();
  const { data: staff } = useStaffSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary text-on-primary'
        : 'text-fg-secondary hover:bg-surface hover:text-fg'
    }`;

  const dashboardPath = staff?.role === 'admin' ? '/admin' : '/org';

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <header className="sticky top-0 z-30 border-b border-border bg-bg/95 backdrop-blur-xs">
        <SafetyBanner />
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-on-primary">
              HV
            </span>
            <div>
              <span className="block text-sm font-semibold text-fg sm:text-base">
                {t('brand.discreetTitle')}
              </span>
              <span className="block text-xs text-fg-muted">{t('brand.subtitle')}</span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="hv-btn-secondary px-3 py-1.5 text-xs md:hidden"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation"
          >
            Menu
          </button>

          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              {t('nav.home')}
            </NavLink>
            <NavLink to="/find-help" className={navLinkClass}>
              {t('nav.findHelp')}
            </NavLink>
            <NavLink to="/need-help" className={navLinkClass}>
              {t('nav.needHelp')}
            </NavLink>
            <NavLink to="/check-status" className={navLinkClass}>
              {t('nav.checkStatus')}
            </NavLink>
            <NavLink to="/stories" className={navLinkClass}>
              {t('nav.stories')}
            </NavLink>
            <NavLink to="/questions" className={navLinkClass}>
              {t('nav.questions')}
            </NavLink>
          </nav>
        </div>

        {mobileMenuOpen && (
          <nav className="border-t border-border bg-card px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              <NavLink to="/" end className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
                {t('nav.home')}
              </NavLink>
              <NavLink
                to="/find-help"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                {t('nav.findHelp')}
              </NavLink>
              <NavLink
                to="/need-help"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                {t('nav.needHelp')}
              </NavLink>
              <NavLink
                to="/check-status"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                {t('nav.checkStatus')}
              </NavLink>
              <NavLink
                to="/stories"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                {t('nav.stories')}
              </NavLink>
              <NavLink
                to="/questions"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                {t('nav.questions')}
              </NavLink>
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-fg-secondary">
          <span>{t('brand.discreetTitle')}</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/organizations/apply" className="hover:text-primary dark:hover:text-secondary">
              {t('nav.orgApply')}
            </Link>
            <Link to="/emergency" className="hover:text-primary dark:hover:text-secondary">
              {t('safety.emergencyLink')}
            </Link>
            {staff ? (
              <Link
                to={dashboardPath}
                className="font-semibold text-primary dark:text-secondary"
              >
                {t('nav.dashboard')}
              </Link>
            ) : (
              <Link to="/staff/login" className="hover:text-primary dark:hover:text-secondary">
                {t('nav.staffLogin')}
              </Link>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
