import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DevBanner } from '@/components/layout/DevBanner';

/**
 * The whole app is one fixed-height screen. Only the element with id "main" scrolls, so the
 * headers and sidebar stay in place. Layouts render inside it.
 */
export function AppRoot() {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = t('brand.name');
  }, [t]);

  useEffect(() => {
    document.getElementById('main')?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2"
      >
        {t('skip')}
      </a>
      <div className="shrink-0">
        <DevBanner />
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  );
}
