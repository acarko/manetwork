'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { primaryNav } from '@/lib/navigation';
import type { Company } from '@/content/types';
import { useAuth } from '@/features/auth';
import { Logo } from '@/components/ui/Logo';
import { NotificationBell } from '@/features/notifications/NotificationBell';
import styles from './SiteHeader.module.css';

export function SiteHeader({ company }: { company: Company }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`));
  const { status } = useAuth();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const accountLink =
    status === 'authenticated'
      ? { to: '/account', label: 'Hesap' }
      : status === 'pending'
        ? { to: '/login', label: 'Girişe devam et' }
        : { to: '/login', label: 'Sanatçı girişi' };

  return (
    <>
      <div className={`${styles.utility} surface-ink`}>
        <div className={`container ${styles.utilityInner}`}>
          <span className="t-meta" lang="en">
            {company.name} — {company.descriptor}
          </span>
          <span className={`t-meta ${styles.utilityRight}`} lang="en">
            <span>{company.headquarters}</span>
            <span>Switchboard {company.switchboard}</span>
          </span>
        </div>
      </div>

      <header className={`${styles.header} surface-ink`}>
        <div className={`container ${styles.inner}`}>
          <Link prefetch href="/" className={styles.brand} aria-label="Ma. Corp — home">
            <Logo />
            <span className={styles.brandText}>
              <span>Ma. Corp</span>
              <span className={styles.brandSub} lang="en">Est. Hawick</span>
            </span>
          </Link>

          <nav className={styles.nav} aria-label="Primary">
            {primaryNav.map((item) => (
              <Link prefetch key={item.to} href={item.to} className={`${styles.link} ${isActive(item.to) ? styles.active : ''}`}>
                <span className={styles.bracket}>[</span>
                {item.label}
                <span className={styles.bracket}>]</span>
              </Link>
            ))}
          </nav>

          <div className={styles.actions}>
            {status === 'authenticated' && <NotificationBell />}
            <Link prefetch href={accountLink.to} className={styles.login}>
              <span className={styles.loginDot} aria-hidden="true" />
              {accountLink.label}
            </Link>
            <button
              className={styles.menuBtn}
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
              <span className={`${styles.burger} ${open ? styles.burgerOpen : ''}`} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div id="site-menu" className={`${styles.menu} surface-ink ${open ? styles.menuOpen : ''}`} hidden={!open}>
        <nav className="container" aria-label="Mobile">
          <ol className={styles.menuList}>
            {[{ label: 'Home', to: '/' }, ...primaryNav].map((item, i) => (
              <li key={item.to}>
                <Link prefetch href={item.to} className={`${styles.menuLink} ${isActive(item.to) ? styles.menuActive : ''}`}>
                  <span className="t-meta">{String(i + 1).padStart(2, '0')}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ol>
          <div className={styles.menuFoot}>
            <Link prefetch href={accountLink.to} className={styles.menuLogin}>
              {accountLink.label} →
            </Link>
            <span className="t-meta t-muted">
              {company.email} · {company.switchboard}
            </span>
          </div>
        </nav>
      </div>
    </>
  );
}
