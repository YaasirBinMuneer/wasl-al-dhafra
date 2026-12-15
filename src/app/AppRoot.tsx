import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DevBanner } from '@/components/layout/DevBanner';

export function AppRoot() {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = t('brand.name');
  }, [t]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2"
      >
        {t('skip')}
      </a>
      <DevBanner />
      <div className="flex flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  );
}
