import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useVerifiedOrganizations } from '../api/hooks';

const SERVICE_OPTIONS = ['counseling', 'legal', 'health', 'safety', 'police', 'information'];

export function FindHelpPage() {
  const { t } = useTranslation();
  const [city, setCity] = useState('');
  const [service, setService] = useState('');

  const { data: organizations = [], isLoading, isError } = useVerifiedOrganizations({
    city,
    service,
  });

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-fg">{t('findHelp.title')}</h1>
        <p className="text-sm text-fg-secondary">{t('findHelp.subtitle')}</p>
      </div>

      <div className="hv-card grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder={t('findHelp.cityPlaceholder')}
          className="hv-input"
        />
        <select
          value={service}
          onChange={(e) => setService(e.target.value)}
          className="hv-input"
        >
          <option value="">{t('findHelp.allServices')}</option>
          {SERVICE_OPTIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="hv-surface-panel flex min-h-32 items-center justify-center text-center text-sm text-fg-secondary">
        {t('findHelp.mapPlaceholder')}
      </div>

      {isLoading && <p className="text-sm text-fg-secondary">{t('findHelp.loading')}</p>}
      {isError && <div className="hv-alert">{t('common.error')}</div>}

      {!isLoading && !isError && organizations.length === 0 && (
        <div className="hv-card text-sm text-fg-secondary">{t('findHelp.empty')}</div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {organizations.map((org) => (
          <article key={org._id} className="hv-card space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-base font-semibold text-fg">{org.name}</h2>
              <span className="hv-badge-primary">{org.location.city}</span>
            </div>
            <p className="text-sm text-fg-secondary">{org.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {org.services.map((srv) => (
                <span key={srv} className="hv-badge">
                  {srv}
                </span>
              ))}
            </div>
            <div className="border-t border-border pt-2 text-xs text-fg-secondary">
              <p>
                {org.location.region} &bull; {org.location.address}
              </p>
              <p>
                {t('findHelp.hours')}: {org.operatingHours}
              </p>
              {org.contacts?.hotline && <p>Hotline: {org.contacts.hotline}</p>}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
