import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { devTools } from '@/services';
import { useLocalized } from '@/i18n/hooks';
import { roleHome } from '@/app/navigation';
import type { Role } from '@/services/contracts/types';
import { useAuth } from './AuthContext';

// Public pages a visitor can be sent back to after signing in (e.g. a QR product page).
const PUBLIC_RETURN = /^\/(p\/|farms|products|events|about)/;

const roleTone: Record<Role, BadgeTone> = { admin: 'gold', farmer: 'success', customer: 'neutral' };

export function SignInPage() {
  const { t } = useTranslation('auth');
  const localize = useLocalized();
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const from = (location.state as { from?: string } | null)?.from;

  async function signInAs(email: string) {
    setBusy(email);
    setFailed(false);
    try {
      const user = await signIn({ email });
      const canReturn = from && (from.startsWith(`/${user.role}`) || PUBLIC_RETURN.test(from));
      navigate(canReturn ? from : roleHome[user.role], { replace: true });
    } catch {
      setFailed(true);
      setBusy(null);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10 md:py-16">
      <h1 className="text-2xl font-semibold md:text-3xl">{t('signIn.title')}</h1>
      {from && <p className="mt-2 text-muted">{t('signIn.returnNote')}</p>}

      {!devTools ? (
        <p className="mt-4 text-muted">{t('signIn.backendNote')}</p>
      ) : (
        <>
          <p className="mt-2 text-muted">{t('signIn.devNote')}</p>
          {failed && (
            <p role="alert" className="mt-4 rounded-lg bg-clay-soft px-3 py-2 text-sm text-clay">
              {t('signIn.error')}
            </p>
          )}
          <Card className="mt-6 p-2">
            <ul className="divide-y divide-line">
              {devTools.listDemoUsers().map((u) => (
                <li key={u.id}>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void signInAs(u.email)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-start transition-colors hover:bg-gold-soft disabled:opacity-60"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">
                        <bdi>{localize(u.name)}</bdi>
                      </span>
                      <bdi dir="ltr" className="block truncate text-sm text-muted">
                        {u.email}
                      </bdi>
                    </span>
                    {u.status !== 'active' && (
                      <Badge tone="warning">{t(`accountStatus.${u.status}`)}</Badge>
                    )}
                    <Badge tone={roleTone[u.role]}>{t(`common:roles.${u.role}`)}</Badge>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </div>
  );
}
