import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { apiClient, extractApiError, type ApiEnvelope } from '../api/client';

interface RequestStatusData {
  supportType: string;
  status: string;
  consentToShare: boolean;
  updates: Array<{ status: string; note?: string; createdAt: string }>;
}

export function CheckStatusPage() {
  const { t } = useTranslation();
  const [code, setCode] = useState('');
  const [statusData, setStatusData] = useState<RequestStatusData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await apiClient.get<ApiEnvelope<RequestStatusData>>(
        `/requests/status/${encodeURIComponent(code.trim())}`,
      );
      setStatusData(res.data.data);
    } catch (err) {
      setStatusData(null);
      setErrorMsg(extractApiError(err, t('common.error')));
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await apiClient.post(`/requests/${encodeURIComponent(code.trim())}/withdraw`);
      const res = await apiClient.get<ApiEnvelope<RequestStatusData>>(
        `/requests/status/${encodeURIComponent(code.trim())}`,
      );
      setStatusData(res.data.data);
    } catch (err) {
      setErrorMsg(extractApiError(err, t('common.error')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-fg">{t('status.title')}</h1>
        <p className="text-sm text-fg-secondary">{t('status.subtitle')}</p>
      </div>

      <form onSubmit={(e) => void handleLookup(e)} className="hv-card space-y-4">
        <div>
          <label className="hv-label" htmlFor="ref-code">
            {t('status.codeLabel')}
          </label>
          <input
            id="ref-code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={t('status.codePlaceholder')}
            className="hv-input font-mono uppercase"
            required
          />
        </div>
        <button type="submit" disabled={loading} className="hv-btn-primary">
          {loading ? t('common.loading') : t('status.checkBtn')}
        </button>
      </form>

      {errorMsg && <div className="hv-alert">{errorMsg}</div>}

      {statusData && (
        <div className="hv-card space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-fg-secondary">{t('status.currentStatus')}</span>
            <span className="hv-badge-primary uppercase">{statusData.status}</span>
          </div>

          <ul className="space-y-2 border-t border-border pt-3 text-sm">
            {statusData.updates.map((u, idx) => (
              <li key={idx} className="hv-surface-panel">
                <span className="font-semibold uppercase text-fg">{u.status}</span>
                {u.note && <p className="text-fg-secondary">{u.note}</p>}
              </li>
            ))}
          </ul>

          {statusData.status !== 'withdrawn' && (
            <button
              type="button"
              onClick={() => void handleWithdraw()}
              disabled={loading}
              className="hv-btn-secondary"
            >
              {t('status.withdrawBtn')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
