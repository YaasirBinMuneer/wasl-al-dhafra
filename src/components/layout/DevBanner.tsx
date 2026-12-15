import type { ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { env } from '@/config/env';
import { devTools } from '@/services';
import { useAuth } from '@/features/auth/AuthContext';
import { useLocalized } from '@/i18n/hooks';
import { roleHome } from '@/app/navigation';

/** Development-only role switcher. Hidden unless VITE_API_MODE=mock. */
export function DevBanner() {
  if (env.apiMode !== 'mock' || !devTools) return null;
  return <DevBannerContent users={devTools.listDemoUsers()} />;
}

function DevBannerContent({ users }: { users: ReturnType<NonNullable<typeof devTools>['listDemoUsers']> }) {
  const { t } = useTranslation();
  const localize = useLocalized();
  const { user, signIn, signOut } = useAuth();
  const navigate = useNavigate();

  async function onChange(event: ChangeEvent<HTMLSelectElement>) {
    const email = event.target.value;
    if (!email) {
      await signOut();
      navigate('/');
      return;
    }
    const next = await signIn({ email });
    navigate(roleHome[next.role]);
  }

  return (
    <div className="bg-ink text-sm text-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-1.5">
        <span className="flex-1">{t('dev.banner')}</span>
        <label className="flex items-center gap-2">
          <span>{t('dev.viewingAs')}</span>
          <select
            value={user?.email ?? ''}
            onChange={(e) => void onChange(e)}
            className="rounded-md border border-paper/30 bg-ink px-2 py-0.5"
          >
            <option value="">{t('dev.signedOut')}</option>
            {users.map((u) => (
              <option key={u.id} value={u.email}>
                {localize(u.name)} ({t(`roles.${u.role}`)})
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
