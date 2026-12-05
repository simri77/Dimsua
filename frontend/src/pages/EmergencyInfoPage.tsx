import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export function EmergencyInfoPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="hv-card space-y-3">
        <h1 className="text-2xl font-bold text-fg">{t('safety.emergencyTitle')}</h1>
        <p className="text-sm text-fg-secondary">{t('safety.emergencyBody')}</p>
        <div className="hv-surface-panel space-y-1 text-sm">
          <p className="font-semibold text-fg">Ethiopia Emergency Contacts (General Reference)</p>
          <p className="text-fg-secondary">Police Emergency: 991</p>
          <p className="text-fg-secondary">Red Cross Ambulance: 907</p>
        </div>
        <Link to="/find-help" className="hv-btn-primary">
          {t('nav.findHelp')}
        </Link>
      </div>
    </div>
  );
}
