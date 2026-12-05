import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { SUPPORTED_LANGUAGES, setAppLanguage, type AppLanguage } from '../i18n';
import { triggerQuickExit } from '../lib/quickExit';
import { useTheme } from '../lib/theme';

export function SafetyBanner() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="border-b border-border bg-surface text-fg">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-2 text-fg-secondary">
          <span>{t('safety.notEmergency')}</span>
          <Link
            to="/emergency"
            className="font-semibold text-primary underline underline-offset-2 hover:text-primary-hover dark:text-secondary"
          >
            {t('safety.emergencyLink')}
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="lang-select">
            Language
          </label>
          <select
            id="lang-select"
            value={i18n.language}
            onChange={(e) => setAppLanguage(e.target.value as AppLanguage)}
            className="rounded-lg border border-border bg-bg px-2.5 py-1 text-xs font-medium text-fg focus:border-primary focus:outline-none"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="rounded-lg border border-border bg-bg px-2.5 py-1 text-xs font-medium text-fg-secondary transition-colors hover:border-secondary hover:text-fg"
          >
            {theme === 'dark' ? t('safety.themeLight') : t('safety.themeDark')}
          </button>

          <button
            type="button"
            onClick={triggerQuickExit}
            className="rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-on-primary transition-colors hover:bg-primary-hover active:bg-primary-active"
          >
            {t('safety.quickExit')}
          </button>
        </div>
      </div>
    </div>
  );
}
