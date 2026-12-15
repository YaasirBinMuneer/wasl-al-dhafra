import { Ban, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { Logo } from '@/components/layout/Logo';
import { useAuth } from './AuthContext';

/** Shown instead of a workspace while an account is pending approval or suspended. */
export function AccountStatusPage() {
  const { t } = useTranslation('auth');
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const status = user?.status === 'suspended' ? 'suspended' : 'pending';
  const Icon = status === 'pending' ? Clock : Ban;

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-4 py-3">
        <Logo />
        <LanguageSwitcher />
      </header>
      <main id="main" className="page-enter mx-auto flex w-full max-w-lg flex-1 items-center px-4 pb-16">
        <Card className="w-full">
          <EmptyState
            icon={Icon}
            title={t(`status.${status}.title`)}
            description={t(`status.${status}.body`)}
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  void signOut().then(() => navigate('/'));
                }}
              >
                {t('common:actions.signOut')}
              </Button>
            }
          />
        </Card>
      </main>
    </div>
  );
}
