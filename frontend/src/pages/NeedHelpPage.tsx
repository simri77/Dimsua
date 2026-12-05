import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { apiClient, extractApiError, type ApiEnvelope } from '../api/client';
import { useVerifiedOrganizations } from '../api/hooks';
import { StepIndicator } from '../features/support/StepIndicator';
import { supportRequestSchema } from '../lib/schemas';

export function NeedHelpPage() {
  const { t } = useTranslation();
  const [step, setStep] = useState(1);
  const [supportType, setSupportType] = useState('counseling');
  const [message, setMessage] = useState('');
  const [contactDetails, setContactDetails] = useState('');
  const [safeContactTime, setSafeContactTime] = useState('');
  const [consentToShare, setConsentToShare] = useState(false);
  const [organizationId, setOrganizationId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  const { data: orgs = [] } = useVerifiedOrganizations({});

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = supportRequestSchema.safeParse({
      supportType,
      message,
      contactDetails: contactDetails || undefined,
      safeContactTime: safeContactTime || undefined,
      consentToShare,
      organizationId: organizationId || undefined,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? t('common.error'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiClient.post<ApiEnvelope<{ referenceCode: string }>>(
        '/requests',
        parsed.data,
      );
      setCreatedCode(res.data.data?.referenceCode ?? null);
    } catch (err) {
      setErrorMsg(extractApiError(err, t('common.error')));
    } finally {
      setSubmitting(false);
    }
  };

  if (createdCode) {
    return (
      <div className="hv-card mx-auto max-w-xl space-y-4">
        <h1 className="text-xl font-bold text-fg">{t('needHelp.successTitle')}</h1>
        <p className="text-sm text-fg-secondary">{t('needHelp.successCode')}</p>
        <div className="hv-surface-panel text-center font-mono text-xl font-bold tracking-wider text-primary dark:text-secondary">
          {createdCode}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-fg">{t('needHelp.title')}</h1>
        <p className="text-sm text-fg-secondary">{t('needHelp.subtitle')}</p>
      </div>

      <StepIndicator
        steps={[t('needHelp.step1'), t('needHelp.step2'), t('needHelp.step3')]}
        currentStep={step}
      />

      <form onSubmit={(e) => void handleSubmit(e)} className="hv-card space-y-5">
        {errorMsg && <div className="hv-alert">{errorMsg}</div>}

        {step === 1 && (
          <div>
            <label className="hv-label" htmlFor="support-type">
              {t('needHelp.supportType')}
            </label>
            <select
              id="support-type"
              value={supportType}
              onChange={(e) => setSupportType(e.target.value)}
              className="hv-input"
            >
              <option value="counseling">counseling</option>
              <option value="legal">legal</option>
              <option value="health">health</option>
              <option value="safety">safety</option>
              <option value="information">information</option>
            </select>
          </div>
        )}

        {step === 2 && (
          <div>
            <label className="hv-label" htmlFor="support-message">
              {t('needHelp.message')}
            </label>
            <textarea
              id="support-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="hv-input"
              required
            />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label className="hv-label" htmlFor="contact-details">
                {t('needHelp.contactDetails')}
              </label>
              <input
                id="contact-details"
                type="text"
                value={contactDetails}
                onChange={(e) => setContactDetails(e.target.value)}
                className="hv-input"
              />
            </div>

            <div>
              <label className="hv-label" htmlFor="safe-time">
                {t('needHelp.safeTime')}
              </label>
              <input
                id="safe-time"
                type="text"
                value={safeContactTime}
                onChange={(e) => setSafeContactTime(e.target.value)}
                className="hv-input"
              />
            </div>

            <label className="flex items-start gap-2.5 text-sm text-fg">
              <input
                type="checkbox"
                checked={consentToShare}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setConsentToShare(checked);
                  if (!checked) setOrganizationId('');
                }}
                className="mt-1 accent-primary"
              />
              <span>{t('needHelp.consent')}</span>
            </label>

            <div>
              <label className="hv-label" htmlFor="select-org">
                {t('needHelp.selectOrg')}
              </label>
              <select
                id="select-org"
                value={organizationId}
                disabled={!consentToShare}
                onChange={(e) => setOrganizationId(e.target.value)}
                className="hv-input"
              >
                <option value="">--</option>
                {orgs.map((org) => (
                  <option key={org._id} value={org._id}>
                    {org.name} ({org.location.city})
                  </option>
                ))}
              </select>
              {!consentToShare && (
                <p className="mt-1 text-xs text-fg-muted">{t('needHelp.errorConsent')}</p>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="hv-btn-secondary"
          >
            {t('needHelp.back')}
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(3, s + 1))}
              className="hv-btn-primary"
            >
              {t('needHelp.next')}
            </button>
          ) : (
            <button type="submit" disabled={submitting} className="hv-btn-primary">
              {submitting ? t('common.loading') : t('needHelp.submit')}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
