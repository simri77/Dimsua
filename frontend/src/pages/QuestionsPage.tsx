import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { apiClient, extractApiError } from '../api/client';
import { useAnsweredQuestions } from '../api/hooks';
import { questionFormSchema } from '../lib/schemas';

export function QuestionsPage() {
  const { t, i18n } = useTranslation();
  const currentLang = (['am', 'om', 'en'].includes(i18n.language) ? i18n.language : 'am') as
    | 'am'
    | 'om'
    | 'en';

  const { data: questions = [], isLoading } = useAnsweredQuestions();
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitted(false);

    const parsed = questionFormSchema.safeParse({ text, language: currentLang });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? t('common.error'));
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post('/questions', parsed.data);
      setSubmitted(true);
      setText('');
    } catch (err) {
      setErrorMsg(extractApiError(err, t('common.error')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-fg">{t('questions.title')}</h1>
        <p className="text-sm text-fg-secondary">{t('questions.subtitle')}</p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="hv-card space-y-4">
        {errorMsg && <div className="hv-alert">{errorMsg}</div>}
        {submitted && <div className="hv-surface-panel text-sm">{t('questions.submitted')}</div>}

        <div>
          <label className="hv-label" htmlFor="question-text">
            {t('questions.askLabel')}
          </label>
          <textarea
            id="question-text"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="hv-input"
            required
          />
        </div>

        <button type="submit" disabled={submitting} className="hv-btn-primary">
          {submitting ? t('common.loading') : t('questions.submit')}
        </button>
      </form>

      {isLoading && <p className="text-sm text-fg-secondary">{t('common.loading')}</p>}
      {!isLoading && questions.length === 0 && (
        <div className="hv-card text-sm text-fg-secondary">{t('questions.empty')}</div>
      )}

      <div className="space-y-4">
        {questions.map((item) => (
          <article key={item._id} className="hv-card space-y-2">
            <div className="flex items-center justify-between gap-2">
              {item.isGeneralInfoLabel && (
                <span className="hv-badge-primary">{t('questions.generalInfoBadge')}</span>
              )}
              <span className="hv-badge uppercase">{item.language}</span>
            </div>
            <h2 className="text-base font-semibold text-fg">{item.text}</h2>
            {item.answer && <p className="text-sm text-fg-secondary">{item.answer}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
