import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

interface PageContainerProps {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}

const DASHBOARD_PATH = /^\/(customer|farmer|admin)(\/|$)/;

export function PageContainer({ title, actions, children }: PageContainerProps) {
  const { pathname } = useLocation();
  // Dashboard screens use the whole content area. Public pages keep the reading width of the header.
  const frame = DASHBOARD_PATH.test(pathname) ? 'w-full px-4 py-6 md:px-8 md:py-8' : 'mx-auto max-w-6xl px-4 py-8 md:py-10';
  return (
    <div className={frame}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold md:text-3xl">{title}</h1>
        {actions}
      </div>
      <div className="mt-6">{children}</div>
    </div>
  );
}
