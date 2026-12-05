import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiClient, type ApiEnvelope } from '../api/client';
import type { OrganizationItem, QuestionItem, StoryItem } from '../api/hooks';

type AdminTab = 'organizations' | 'stories' | 'questions';

export function AdminDashboardPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<AdminTab>('organizations');

  const orgsQuery = useQuery({
    queryKey: ['admin', 'organizations'],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<{ organizations: OrganizationItem[] }>>(
        '/admin/organizations',
      );
      return res.data.data?.organizations ?? [];
    },
  });

  const storiesQuery = useQuery({
    queryKey: ['admin', 'stories'],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<{ stories: StoryItem[] }>>(
        '/admin/stories?status=pending',
      );
      return res.data.data?.stories ?? [];
    },
  });

  const questionsQuery = useQuery({
    queryKey: ['admin', 'questions'],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<{ questions: QuestionItem[] }>>(
        '/admin/questions',
      );
      return res.data.data?.questions ?? [];
    },
  });

  const verifyOrg = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'verified' | 'rejected' }) => {
      await apiClient.patch(`/admin/organizations/${id}/verify`, { status });
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['admin', 'organizations'] }),
  });

  const moderateStory = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'approved' | 'rejected' }) => {
      await apiClient.patch(`/admin/stories/${id}/moderate`, { status });
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['admin', 'stories'] }),
  });

  const tabClass = (active: boolean) =>
    active ? 'hv-btn-primary py-2 text-xs' : 'hv-btn-secondary py-2 text-xs';

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{t('dashboard.adminTitle')}</h1>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setTab('organizations')} className={tabClass(tab === 'organizations')}>
          {t('dashboard.orgsTab')}
        </button>
        <button type="button" onClick={() => setTab('stories')} className={tabClass(tab === 'stories')}>
          {t('dashboard.storiesTab')}
        </button>
        <button type="button" onClick={() => setTab('questions')} className={tabClass(tab === 'questions')}>
          {t('dashboard.questionsTab')}
        </button>
      </div>

      {tab === 'organizations' && (
        <div className="hv-table-wrap">
          <table className="hv-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>City</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {(orgsQuery.data ?? []).map((org) => (
                <tr key={org._id}>
                  <td className="font-medium">{org.name}</td>
                  <td>{org.location.city}</td>
                  <td>
                    <span className="hv-badge-primary uppercase">{org.status}</span>
                  </td>
                  <td className="space-x-2">
                    <button
                      type="button"
                      onClick={() => verifyOrg.mutate({ id: org._id, status: 'verified' })}
                      className="hv-btn-primary py-1 text-xs"
                    >
                      {t('dashboard.verify')}
                    </button>
                    <button
                      type="button"
                      onClick={() => verifyOrg.mutate({ id: org._id, status: 'rejected' })}
                      className="hv-btn-secondary py-1 text-xs"
                    >
                      {t('dashboard.reject')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'stories' && (
        <div className="space-y-3">
          {(storiesQuery.data ?? []).map((story) => (
            <div key={story._id} className="hv-card space-y-3">
              <div className="flex items-center justify-between">
                <span className="hv-badge-primary">{story.purpose}</span>
                <span className="hv-badge uppercase">{story.language}</span>
              </div>
              <p className="text-sm text-fg">{story.content}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => moderateStory.mutate({ id: story._id, status: 'approved' })}
                  className="hv-btn-primary py-1 text-xs"
                >
                  {t('dashboard.approve')}
                </button>
                <button
                  type="button"
                  onClick={() => moderateStory.mutate({ id: story._id, status: 'rejected' })}
                  className="hv-btn-secondary py-1 text-xs"
                >
                  {t('dashboard.reject')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'questions' && (
        <div className="space-y-3">
          {(questionsQuery.data ?? []).map((q) => (
            <div key={q._id} className="hv-card space-y-2">
              <span className="hv-badge uppercase">{q.language}</span>
              <p className="text-sm font-medium text-fg">{q.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
