import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { extractApiError } from '../api/client';
import { useLoginMutation } from '../api/hooks';
import { loginFormSchema } from '../lib/schemas';

export function StaffLoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const loginMutation = useLoginMutation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = loginFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? t('common.error'));
      return;
    }

    try {
      const user = await loginMutation.mutateAsync(parsed.data);
      navigate(user.role === 'admin' ? '/admin' : '/org');
    } catch (err) {
      setErrorMsg(extractApiError(err, t('common.error')));
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-fg">{t('auth.title')}</h1>
        <p className="text-sm text-fg-secondary">{t('auth.subtitle')}</p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="hv-card space-y-4">
        {errorMsg && <div className="hv-alert">{errorMsg}</div>}

        <div>
          <label className="hv-label" htmlFor="staff-email">
            {t('auth.email')}
          </label>
          <input
            id="staff-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="hv-input"
            required
          />
        </div>

        <div>
          <label className="hv-label" htmlFor="staff-password">
            {t('auth.password')}
          </label>
          <input
            id="staff-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="hv-input"
            required
          />
        </div>

        <button type="submit" disabled={loginMutation.isPending} className="hv-btn-primary w-full">
          {loginMutation.isPending ? t('common.loading') : t('auth.signIn')}
        </button>
      </form>
    </div>
  );
}
