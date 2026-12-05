import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { apiClient, extractApiError, type ApiEnvelope } from '../api/client';
import { useApprovedStories } from '../api/hooks';
import { storyFormSchema } from '../lib/schemas';

const PURPOSE_OPTIONS = [
  'sharing',
  'awareness',
  'inspiration',
  'advice',
  'request_help',
  'other',
] as const;

export function StoriesPage() {
  const { t, i18n } = useTranslation();
  const currentLang = (['am', 'om', 'en'].includes(i18n.language) ? i18n.language : 'am') as
    | 'am'
    | 'om'
    | 'en';

  const { data: stories = [], isLoading } = useApprovedStories();
  const [purpose, setPurpose] = useState<(typeof PURPOSE_OPTIONS)[number]>('sharing');
  const [content, setContent] = useState('');
  const [removalToken, setRemovalToken] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const parsed = storyFormSchema.safeParse({ content, purpose, language: currentLang });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? t('common.error'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiClient.post<ApiEnvelope<{ removalToken: string }>>(
        '/stories',
        parsed.data,
      );
      setRemovalToken(res.data.data?.removalToken ?? null);
      setContent('');
    } catch (err) {
      setErrorMsg(extractApiError(err, t('common.error')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-fg">{t('stories.title')}</h1>
        <p className="text-sm text-fg-secondary">{t('stories.subtitle')}</p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="hv-card space-y-4">
        <h2 className="text-base font-semibold text-fg">{t('stories.shareHeading')}</h2>
        {errorMsg && <div className="hv-alert">{errorMsg}</div>}
        {removalToken && (
          <div className="hv-surface-panel space-y-1 text-sm">
            <p>{t('stories.submitted')}</p>
            <p className="font-mono font-semibold text-primary dark:text-secondary">
              {removalToken}
            </p>
          </div>
        )}

        <div>
          <label className="hv-label" htmlFor="story-purpose">
            {t('stories.purpose')}
          </label>
          <select
            id="story-purpose"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value as (typeof PURPOSE_OPTIONS)[number])}
            className="hv-input"
          >
            {PURPOSE_OPTIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="hv-label" htmlFor="story-content">
            {t('stories.content')}
          </label>
          <textarea
            id="story-content"
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="hv-input"
            required
          />
        </div>

        <button type="submit" disabled={submitting} className="hv-btn-primary">
          {submitting ? t('common.loading') : t('stories.submit')}
        </button>
      </form>

      {isLoading && <p className="text-sm text-fg-secondary">{t('common.loading')}</p>}
      {!isLoading && stories.length === 0 && (
        <div className="hv-card text-sm text-fg-secondary">{t('stories.empty')}</div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {stories.map((story) => (
          <article key={story._id} className="hv-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="hv-badge-primary">{story.purpose}</span>
              <span className="hv-badge uppercase">{story.language}</span>
            </div>
            <p className="text-sm leading-relaxed text-fg">{story.content}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
