import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiClient, type ApiEnvelope } from '../api/client';

interface StaffRequestSummary {
  _id: string;
  supportType: string;
  status: string;
  consentToShare: boolean;
  createdAt: string;
}

export function OrgDashboardPage() {
  const { t } = useTranslation();

  const requestsQuery = useQuery({
    queryKey: ['staff', 'requests'],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<{ requests: StaffRequestSummary[] }>>('/requests');
      return res.data.data?.requests ?? [];
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-fg">{t('dashboard.orgTitle')}</h1>
        <p className="text-sm text-fg-secondary">{t('dashboard.requestsTab')}</p>
      </div>

      <div className="hv-table-wrap">
        <table className="hv-table">
          <thead>
            <tr>
              <th>Support Type</th>
              <th>Status</th>
              <th>Consent</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {(requestsQuery.data ?? []).map((item) => (
              <tr key={item._id}>
                <td className="font-medium">{item.supportType}</td>
                <td>
                  <span className="hv-badge-primary uppercase">{item.status}</span>
                </td>
                <td>{item.consentToShare ? 'Yes' : 'No'}</td>
                <td className="text-fg-secondary">
                  {new Date(item.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
