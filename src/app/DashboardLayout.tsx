import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BookMarked, ChevronRight, LogOut, Menu, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { Logo } from '@/components/layout/Logo';
import { useAuth } from '@/features/auth/AuthContext';
import { SidebarCartButton } from '@/features/cart/CartButton';
import { NotificationBell } from '@/features/customer/NotificationBell';
import { useLocalized } from '@/i18n/hooks';
import { cn } from '@/lib/cn';
import type { Role } from '@/services/contracts/types';
import { roleHome, roleNav } from './navigation';

const sideLink = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
    isActive ? 'bg-gold-soft font-medium text-ink' : 'text-muted hover:bg-gold-soft/60 hover:text-ink',
  );

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

/**
 * Full-height sidebar (brand, profile, quick links, navigation, sign out) and a content column.
 * There is no top bar: the bell and language switch sit at the top of the content column. Only
 * the content scrolls. On phones the sidebar is a drawer.
 */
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

  const name = user ? localize(user.name) : '';

  return (
    <div className="flex min-h-0 flex-1">
      {open && <div className="fixed inset-0 z-30 bg-ink/40 md:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside
        id="sidebar"
        className={cn(
          'fixed inset-y-0 start-0 z-40 flex w-72 flex-col border-e border-line bg-surface transition-[transform,visibility] duration-200 md:static md:w-64 md:shrink-0',
          open ? 'translate-x-0' : '-translate-x-full invisible rtl:translate-x-full',
          'md:visible md:translate-x-0 md:rtl:translate-x-0',
        )}
      >
        <div className="flex shrink-0 items-center justify-between px-5 pt-5">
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

        {user && (
          <div className="mt-5 flex shrink-0 items-center gap-3 px-5">
            <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold-soft text-sm font-semibold text-gold-deeper">
              {initials(name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                <bdi>{name}</bdi>
              </p>
              <Badge tone="gold" className="mt-1">
                {t(`roles.${user.role}`)}
              </Badge>
            </div>
          </div>
        )}

        {role === 'customer' && (
          <ul className="mt-5 shrink-0 space-y-1 px-3">
            <li>
              <NavLink to="/customer/passport" className={sideLink}>
                <BookMarked size={18} aria-hidden="true" />
                <span className="flex-1">{t('nav.customer.passport')}</span>
                <ChevronRight size={16} aria-hidden="true" className="text-muted rtl:-scale-x-100" />
              </NavLink>
            </li>
            <li>
              <SidebarCartButton />
            </li>
          </ul>
        )}

        <nav className="mt-4 min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          <ul className="flex flex-col gap-1">
            {roleNav[role].map(({ to, labelKey, icon: Icon, end }) => (
              <li key={to}>
                <NavLink to={to} end={end} className={sideLink}>
                  {Icon && <Icon size={18} aria-hidden="true" />}
                  {t(labelKey)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="shrink-0 border-t border-line p-3">
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted transition-colors hover:bg-gold-soft/60 hover:text-ink"
          >
            <LogOut size={18} aria-hidden="true" className="rtl:-scale-x-100" />
            {t('actions.signOut')}
          </button>
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-2 px-4 pt-4 md:px-8 md:pt-6">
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
          {role === 'customer' && <NotificationBell />}
          <LanguageSwitcher />
        </div>

        <main id="main" className="min-h-0 flex-1 overflow-y-auto">
          <div key={pathname} className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
