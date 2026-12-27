import { Award, BookOpen, User } from 'lucide-react';
import { Link, useLocation } from '../router.tsx';
import { useApp } from '../AppState.tsx';
import s from './BottomNav.module.css';

const TABS = [
  { href: '/learn', label: 'Learn', Icon: BookOpen },
  { href: '/rewards', label: 'Rewards', Icon: Award },
  { href: '/me', label: 'Me', Icon: User },
] as const;

/** Three tabs. A tab is badged only when the learner should go there now. */
export function BottomNav() {
  const { path } = useLocation();
  const { unseenRewards } = useApp();
  return (
    <nav className={s.nav} aria-label="Main">
      <ul className={s.list}>
        {TABS.map(({ href, label, Icon }) => {
          const active = path.startsWith(href) || (href === '/learn' && (path.startsWith('/course') || path === '/recap'));
          const badge = href === '/rewards' && unseenRewards > 0 && !active;
          return (
            <li key={href}>
              <Link href={href} className={`${s.tab} ${active ? s.active : ''}`} aria-current={active ? 'page' : undefined}>
                <Icon size={24} strokeWidth={2} aria-hidden="true" />
                {label}
                {badge && <span className={s.dot} role="img" aria-label="New reward" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
