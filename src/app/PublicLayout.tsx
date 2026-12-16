import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LinkButton } from '@/components/ui/Button';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { Logo } from '@/components/layout/Logo';
import { useAuth } from '@/features/auth/AuthContext';
import { CartButton } from '@/features/cart/CartButton';
import { cn } from '@/lib/cn';
import { publicNav, roleHome } from './navigation';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-gold-soft text-ink' : 'text-muted hover:text-ink',
  );

/** Header and mobile menu stay fixed. Only the page content below them scrolls. */
export function PublicLayout() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="relative z-30 shrink-0 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
          <Link to="/" aria-label={t('brand.name')}>
            <Logo />
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {publicNav.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                {t(item.labelKey)}
              </NavLink>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-2">
            {user?.role === 'customer' && <CartButton />}
            <LanguageSwitcher />
            {user ? (
              <LinkButton to={roleHome[user.role]} variant="secondary" className="hidden sm:inline-flex">
                {t('actions.dashboard')}
              </LinkButton>
            ) : (
              <LinkButton to="/signin" className="hidden sm:inline-flex">
                {t('actions.signInRegister')}
              </LinkButton>
            )}
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-lg hover:bg-gold-soft md:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? t('actions.closeMenu') : t('actions.openMenu')}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div
          inert={!open}
          className={cn(
            'grid transition-[grid-template-rows] duration-200 md:hidden',
            open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
          )}
        >
          <nav id="mobile-nav" className="overflow-hidden">
            <ul className="flex flex-col gap-1 px-4 pb-4">
              {publicNav.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.end} className={(s) => cn(linkClass(s), 'block py-2.5')}>
                    {t(item.labelKey)}
                  </NavLink>
                </li>
              ))}
              <li className="pt-2 sm:hidden">
                <LinkButton to={user ? roleHome[user.role] : '/signin'} className="w-full">
                  {user ? t('actions.dashboard') : t('actions.signInRegister')}
                </LinkButton>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <div id="main" className="min-h-0 flex-1 overflow-y-auto">
        <main key={pathname} className="page-enter">
          <Outlet />
        </main>
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 md:flex-row md:items-center md:justify-between">
            <Logo />
            <p className="text-sm text-muted">{t('footer.note')}</p>
          </div>
        </footer>
      </div>
    </>
  );
}
