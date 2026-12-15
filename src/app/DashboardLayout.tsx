import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { Logo } from '@/components/layout/Logo';
import { useAuth } from '@/features/auth/AuthContext';
import { useLocalized } from '@/i18n/hooks';
import { cn } from '@/lib/cn';
import type { Role } from '@/services/contracts/types';
import { roleHome, roleNav } from './navigation';

export function DashboardLayout({ role }: { role: Role }) {
  const { t } = useTranslation();
  const localize = useLocalized();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  return (
    <div className="flex flex-1">
      {open && <div className="fixed inset-0 z-30 bg-ink/40 md:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside
        id="sidebar"
        className={cn(
          'fixed inset-y-0 start-0 z-40 flex w-64 flex-col border-e border-line bg-surface transition-[transform,visibility] duration-200',
          open ? 'translate-x-0' : '-translate-x-full invisible rtl:translate-x-full',
          'md:visible md:static md:translate-x-0 md:rtl:translate-x-0',
        )}
      >
        <div className="flex h-16 items-center justify-between px-4">
          <Link to={roleHome[role]} aria-label={t('brand.name')}>
            <Logo />
          </Link>
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-lg hover:bg-gold-soft md:hidden"
            aria-label={t('actions.closeMenu')}
            onClick={() => setOpen(false)}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 pb-6">
          <ul className="flex flex-col gap-1">
            {roleNav[role].map(({ to, labelKey, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                      isActive ? 'bg-gold-soft font-medium text-ink' : 'text-muted hover:bg-gold-soft/60 hover:text-ink',
                    )
                  }
                >
                  {Icon && <Icon size={18} aria-hidden="true" />}
                  {t(labelKey)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-paper/90 px-4 backdrop-blur">
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-lg hover:bg-gold-soft md:hidden"
            aria-expanded={open}
            aria-controls="sidebar"
            aria-label={t('actions.openMenu')}
            onClick={() => setOpen(true)}
          >
            <Menu size={22} aria-hidden="true" />
          </button>
          <div className="flex-1" />
          <LanguageSwitcher />
          {user && (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-sm font-medium">
                <bdi>{localize(user.name)}</bdi>
              </span>
              <Badge tone="gold">{t(`roles.${user.role}`)}</Badge>
            </div>
          )}
          <Button variant="ghost" size="sm" onClick={() => void handleSignOut()}>
            <LogOut size={16} className="rtl:-scale-x-100" aria-hidden="true" />
            {t('actions.signOut')}
          </Button>
        </header>

        <main id="main" key={pathname} className="page-enter flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
