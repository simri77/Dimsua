import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export function HomePage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <section className="hv-card space-y-4 sm:p-8">
        <span className="hv-badge-primary">{t('home.privacyTitle')}</span>
        <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
          {t('home.headline')}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-fg-secondary sm:text-base">
          {t('home.intro')}
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link to="/find-help" className="hv-btn-primary">
            {t('home.ctaFindHelp')}
          </Link>
          <Link to="/need-help" className="hv-btn-secondary">
            {t('home.ctaNeedHelp')}
          </Link>
          <Link to="/check-status" className="hv-btn-ghost">
            {t('home.ctaStatus')}
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="hv-card space-y-2">
          <h2 className="text-base font-semibold text-fg">{t('home.privacyTitle')}</h2>
          <p className="text-sm text-fg-secondary">{t('home.privacyBody')}</p>
        </div>
        <div className="hv-card space-y-2">
          <h2 className="text-base font-semibold text-fg">{t('nav.stories')}</h2>
          <p className="text-sm text-fg-secondary">{t('stories.subtitle')}</p>
          <Link
            to="/stories"
            className="inline-block text-sm font-semibold text-primary hover:underline dark:text-secondary"
          >
            {t('nav.stories')} &rarr;
          </Link>
        </div>
        <div className="hv-card space-y-2">
          <h2 className="text-base font-semibold text-fg">{t('nav.questions')}</h2>
          <p className="text-sm text-fg-secondary">{t('questions.subtitle')}</p>
          <Link
            to="/questions"
            className="inline-block text-sm font-semibold text-primary hover:underline dark:text-secondary"
          >
            {t('nav.questions')} &rarr;
          </Link>
        </div>
      </section>
    </div>
  );
}
