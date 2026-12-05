import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { apiClient, extractApiError } from '../api/client';

const SERVICE_OPTIONS = ['counseling', 'legal', 'health', 'safety', 'police', 'information'];

export function OrganizationApplyPage() {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [region, setRegion] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [operatingHours, setOperatingHours] = useState('Mon-Fri 08:30 - 17:00');
  const [phone, setPhone] = useState('');
  const [services, setServices] = useState<string[]>(['counseling']);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const toggleService = (service: string) => {
    setServices((prev) =>
      prev.includes(service) ? prev.filter((item) => item !== service) : [...prev, service],
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitted(false);
    setSubmitting(true);

    try {
      await apiClient.post('/organizations/apply', {
        name,
        description,
        services,
        location: {
          region,
          city,
          address,
          // Default coordinates in Ethiopia until map picker is added
          coordinates: [38.74, 9.03],
        },
        operatingHours,
        contacts: { phone: phone || undefined },
      });
      setSubmitted(true);
      setName('');
      setDescription('');
    } catch (err) {
      setErrorMsg(extractApiError(err, t('common.error')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-fg">{t('orgApply.title')}</h1>
        <p className="text-sm text-fg-secondary">{t('orgApply.subtitle')}</p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="hv-card space-y-4">
        {errorMsg && <div className="hv-alert">{errorMsg}</div>}
        {submitted && <div className="hv-surface-panel text-sm">{t('orgApply.submitted')}</div>}

        <div>
          <label className="hv-label" htmlFor="org-name">
            {t('orgApply.name')}
          </label>
          <input
            id="org-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="hv-input"
            required
          />
        </div>

        <div>
          <label className="hv-label" htmlFor="org-desc">
            {t('orgApply.description')}
          </label>
          <textarea
            id="org-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="hv-input"
            required
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {SERVICE_OPTIONS.map((item) => {
            const active = services.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleService(item)}
                className={active ? 'hv-btn-primary py-1.5 text-xs' : 'hv-btn-secondary py-1.5 text-xs'}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="hv-label" htmlFor="org-region">
              {t('orgApply.region')}
            </label>
            <input
              id="org-region"
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="hv-input"
              required
            />
          </div>
          <div>
            <label className="hv-label" htmlFor="org-city">
              {t('orgApply.city')}
            </label>
            <input
              id="org-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="hv-input"
              required
            />
          </div>
        </div>

        <div>
          <label className="hv-label" htmlFor="org-address">
            {t('orgApply.address')}
          </label>
          <input
            id="org-address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="hv-input"
            required
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="hv-label" htmlFor="org-hours">
              {t('orgApply.hours')}
            </label>
            <input
              id="org-hours"
              type="text"
              value={operatingHours}
              onChange={(e) => setOperatingHours(e.target.value)}
              className="hv-input"
              required
            />
          </div>
          <div>
            <label className="hv-label" htmlFor="org-phone">
              {t('orgApply.phone')}
            </label>
            <input
              id="org-phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="hv-input"
            />
          </div>
        </div>

        <button type="submit" disabled={submitting} className="hv-btn-primary">
          {submitting ? t('common.loading') : t('orgApply.submit')}
        </button>
      </form>
    </div>
  );
}
