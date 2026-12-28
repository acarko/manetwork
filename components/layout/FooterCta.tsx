'use client';

import Link from 'next/link';
import { useAuth } from '@/features/auth';
import styles from './SiteFooter.module.css';

/** Footer call-to-action: sign-in prompt for guests, a direct booking link once signed in. */
export function FooterCta() {
  const { status } = useAuth();
  const signedIn = status === 'authenticated';

  return (
    <Link prefetch href={signedIn ? '/studios/book' : '/login'} className={styles.cta}>
      <span className="t-meta">Sanatçı alanı</span>
      <span className={styles.ctaLine}>
        <span>
          {signedIn ? (
            <>
              Giriş yaptın — stüdyo zamanı <em>ayır</em>
            </>
          ) : (
            <>
              Stüdyo zamanı ayırmak için <em>UCP</em> ile giriş yap
            </>
          )}
        </span>
        <span className={styles.ctaArrow} aria-hidden="true">
          →
        </span>
      </span>
    </Link>
  );
}
