import type { ReactNode } from 'react';
import { t } from '../texts';
import type { Route } from '../router';
import { ThemeSwitch } from './ThemeSwitch';

type Section = 'quiz' | 'atlas' | 'info' | null;

function sectionOf(route: Route): Section {
  switch (route.screen) {
    case 'start':
    case 'quiz':
    case 'results':
    case 'meet':
      return 'quiz';
    case 'atlas':
    case 'biome':
    case 'species':
    case 'biome-meet':
      return 'atlas';
    case 'sources':
    case 'credits':
      return 'info';
    default:
      return null;
  }
}

const LINKS: { section: Exclude<Section, null>; href: string; label: string }[] = [
  { section: 'quiz', href: '#/', label: t.nav.quiz },
  { section: 'atlas', href: '#/atlas', label: t.nav.atlas },
  { section: 'info', href: '#/izvori', label: t.nav.info },
];

interface Props {
  route: Route;
  /** Where "Kviz" leads: the open question during a round, otherwise the start. */
  quizHref?: string;
  children: ReactNode;
}

export function Layout({ route, quizHref = '#/', children }: Props) {
  const current = sectionOf(route);
  return (
    <>
      <a className="skip-link" href="#sadrzaj" onClick={focusMain}>
        {t.nav.skipToContent}
      </a>
      <header className="site-header">
        <a className="site-header__name" href="#/">
          {t.appName}
        </a>
        <nav aria-label={t.nav.label} className="site-nav">
          <ul>
            {LINKS.map((l) => (
              <li key={l.section}>
                <a
                  href={l.section === 'quiz' ? quizHref : l.href}
                  aria-current={current === l.section ? 'page' : undefined}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeSwitch />
      </header>
      <main id="sadrzaj" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}

/** The skip link must not change the hash address, so focus the content directly. */
function focusMain(e: React.MouseEvent) {
  e.preventDefault();
  document.getElementById('sadrzaj')?.focus();
}
