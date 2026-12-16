import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLang } from '@/i18n/hooks';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { useReducedMotion } from '@/lib/useReducedMotion';
import type { Passport } from '@/services/contracts/passport';
import { CoverPage, DetailsPage, STAMPS_PER_PAGE, StampsPage } from './BookPages';
import { useMarkPassportSeen } from './hooks';

const TURN_MS = 650;
const EMPTY: ReadonlySet<string> = new Set();

interface PassportBookProps {
  passport: Passport;
  /** Stamp to bring into view, e.g. one just collected with a code. */
  focusStampId?: string | null;
}

/**
 * The passport as a book: cover, personal details, then stamp pages of six.
 * One page is open at a time; turning one is a CSS 3D flip around the spine, which sits on the
 * start edge (left in English, right in Arabic). Reduced motion swaps pages with no animation.
 */
export function PassportBook({ passport, focusStampId }: PassportBookProps) {
  const { t } = useTranslation('passport');
  const lang = useLang();
  const reduced = useReducedMotion();
  const markSeen = useMarkPassportSeen();

  // What to reveal is captured once, then only added to, so marking stamps as seen never replays it.
  const [revealIds, setRevealIds] = useState<Set<string>>(() => new Set(passport.stamps.filter((s) => s.isNew).map((s) => s.id)));
  useEffect(() => {
    const fresh = passport.stamps.filter((s) => s.isNew && !revealIds.has(s.id)).map((s) => s.id);
    if (fresh.length) setRevealIds((prev) => new Set([...prev, ...fresh]));
  }, [passport.stamps, revealIds]);

  const stampPages = Math.max(1, Math.ceil(passport.stamps.length / STAMPS_PER_PAGE));
  const total = 2 + stampPages; // cover + details + stamp pages
  const [page, setPage] = useState(0);
  const [turn, setTurn] = useState<{ from: number; to: number } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Stamps whose reveal already played (or that we are turning back to) are not animated again.
  const played = useRef(new Set<string>());
  const idsOnPage = useCallback(
    (p: number) => (p < 2 ? [] : passport.stamps.slice((p - 2) * STAMPS_PER_PAGE, (p - 1) * STAMPS_PER_PAGE).map((s) => s.id)),
    [passport.stamps],
  );

  const go = useCallback(
    (to: number) => {
      const target = Math.min(total - 1, Math.max(0, to));
      if (target === page || turn) return;
      idsOnPage(page).forEach((id) => played.current.add(id));
      if (target < page) idsOnPage(target).forEach((id) => played.current.add(id));
      if (reduced) {
        setPage(target);
        return;
      }
      setTurn({ from: page, to: target });
      setPage(target);
      timer.current = window.setTimeout(() => setTurn(null), TURN_MS);
    },
    [page, turn, total, reduced, idsOnPage],
  );

  // Jump to the stamp page of a stamp that was just collected.
  const jumped = useRef<string | null>(null);
  useEffect(() => {
    if (!focusStampId || jumped.current === focusStampId) return;
    const i = passport.stamps.findIndex((s) => s.id === focusStampId);
    if (i < 0) return;
    jumped.current = focusStampId;
    go(2 + Math.floor(i / STAMPS_PER_PAGE));
  }, [focusStampId, passport.stamps, go]);

  // Once every page that holds a new stamp has been shown for a moment, mark them as seen.
  const newPages = useMemo(
    () => new Set(passport.stamps.flatMap((s, i) => (revealIds.has(s.id) ? [2 + Math.floor(i / STAMPS_PER_PAGE)] : []))),
    [passport.stamps, revealIds],
  );
  const visited = useRef(new Set<number>());
  const hasUnseen = passport.stamps.some((s) => s.isNew);
  useEffect(() => {
    visited.current.add(page);
    if (!hasUnseen || newPages.size === 0 || ![...newPages].every((p) => visited.current.has(p))) return;
    const id = window.setTimeout(() => markSeen.mutate(), 2500);
    return () => window.clearTimeout(id);
    // markSeen is stable enough; re-running on it would restart the timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, hasUnseen, newPages]);

  const renderPage = (i: number) => {
    if (i === 0) return <CoverPage passport={passport} />;
    if (i === 1) return <DetailsPage passport={passport} />;
    const n = i - 2;
    return (
      <StampsPage
        stamps={passport.stamps.slice(n * STAMPS_PER_PAGE, (n + 1) * STAMPS_PER_PAGE)}
        index={n + 1}
        count={stampPages}
        firstNumber={n * STAMPS_PER_PAGE + 1}
        revealIds={revealIds}
        animateIds={reduced ? EMPTY : new Set([...revealIds].filter((id) => !played.current.has(id)))}
      />
    );
  };

  // The base page keeps the same place in the tree, so it is not remounted when a turn ends.
  // Forward: the old page flips away over the new one. Backward: the new page flips in on top.
  const forward = turn ? turn.to > turn.from : true;
  const leaf = 'book-leaf absolute inset-0';
  const label = (i: number) => (i === 0 ? t('book.cover') : i === 1 ? t('book.details') : t('book.stampPage', { n: formatNumber(i - 1, lang) }));

  function onKeyDown(e: React.KeyboardEvent) {
    const rtl = document.documentElement.dir === 'rtl';
    const next = rtl ? 'ArrowLeft' : 'ArrowRight';
    const prev = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (e.key === next) { e.preventDefault(); go(page + 1); }
    if (e.key === prev) { e.preventDefault(); go(page - 1); }
  }

  const ctl = 'inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium transition-colors hover:bg-gold-soft disabled:pointer-events-none disabled:opacity-40';

  return (
    <div className="mx-auto w-full max-w-md">
      <div
        role="group"
        aria-roledescription={t('book.roledescription')}
        aria-label={t('book.label')}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="book-stage rounded-card focus-visible:outline-offset-4"
      >
        <div className="book-pages relative aspect-[5/7] w-full">
          <div className={leaf} aria-hidden={turn ? true : undefined} inert={turn ? true : undefined}>
            {renderPage(turn ? (forward ? turn.to : turn.from) : page)}
          </div>
          {turn && (
            <div className={cn(leaf, 'z-20', forward ? 'leaf-away' : 'leaf-back')} aria-hidden="true" inert>
              {renderPage(forward ? turn.from : turn.to)}
            </div>
          )}
        </div>
      </div>

      <p role="status" className="sr-only">
        {t('book.pageOf', { n: formatNumber(page + 1, lang), total: formatNumber(total, lang) })}: {label(page)}
      </p>

      <div className="mt-5 flex items-center justify-between gap-3">
        <button type="button" className={ctl} disabled={page === 0 || Boolean(turn)} onClick={() => go(page - 1)}>
          <ChevronLeft size={18} className="rtl:rotate-180" aria-hidden="true" />
          {t('book.previous')}
        </button>
        <span className="text-sm text-muted" aria-hidden="true">
          {t('book.pageOf', { n: formatNumber(page + 1, lang), total: formatNumber(total, lang) })}
        </span>
        <button type="button" className={ctl} disabled={page === total - 1 || Boolean(turn)} onClick={() => go(page + 1)}>
          {t('book.next')}
          <ChevronRight size={18} className="rtl:rotate-180" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label={t('book.jump')} className="mt-3">
        <ul className="flex flex-wrap justify-center gap-1.5">
          {Array.from({ length: total }, (_, i) => (
            <li key={i}>
              <button
                type="button"
                aria-label={`${t('book.goTo')}: ${label(i)}`}
                aria-current={i === page ? 'page' : undefined}
                disabled={Boolean(turn)}
                onClick={() => go(i)}
                className="flex size-6 items-center justify-center"
              >
                <span className={cn('block rounded-full transition-all', i === page ? 'h-2.5 w-6 bg-gold-dark' : 'size-2.5 bg-line hover:bg-gold')} />
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
