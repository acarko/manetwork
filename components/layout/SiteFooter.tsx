import Link from 'next/link';
import { primaryNav, socialLinks } from '@/lib/navigation';
import { getCompany, getDirectory, getVentures } from '@/content';
import { FooterCta } from './FooterCta';
import styles from './SiteFooter.module.css';
import { FooterWordmark } from './FooterWordmark';

export async function SiteFooter() {
  const [company, directory, ventures] = await Promise.all([getCompany(), getDirectory(), getVentures()]);
  const year = new Date().getFullYear();

  return (
    <footer className={`${styles.footer} surface-ink`}>
      <div className="container">
        <FooterCta />

        <div className={styles.cols}>
          <div className={styles.col}>
            <h3 className="t-meta t-muted">Gezinme</h3>
            <ul>
              <li>
                <Link prefetch href="/">Home</Link>
              </li>
              {primaryNav.map((n) => (
                <li key={n.to}>
                  <Link prefetch href={n.to}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.col}>
            <h3 className="t-meta t-muted">Ekosistem</h3>
            <ul>
              <li>
                <Link prefetch href="/labels">Recordooze Studio x Records</Link>
              </li>
              <li>
                <Link prefetch href="/labels">Deadwax Records</Link>
              </li>
              {ventures.map((v) => (
                <li key={v.id}>
                  <Link prefetch href={v.kind === 'store' ? '/store#fiziksel-magaza' : '/connections'}>{v.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={`${styles.col} ${styles.wide}`}>
            <h3 className="t-meta t-muted">Rehber</h3>
            <dl className={styles.dir}>
              {directory.map((d) => (
                <div key={d.label}>
                  <dt className="t-meta t-muted">{d.label}</dt>
                  <dd>{d.href ? <a href={d.href}>{d.value}</a> : d.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className={styles.col}>
            <h3 className="t-meta t-muted">Takip et</h3>
            <ul>
              {socialLinks.map((s) => (
                <li key={s.label}>
                  {s.href !== '#' ? (
                    <a href={s.href} target="_blank" rel="noreferrer">
                      {s.label} ↗
                    </a>
                  ) : (
                    <span className={styles.soon}>
                      {s.label} <span className="t-meta">yakında</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <FooterWordmark />

      <div className={`container ${styles.legal}`}>
        <span className="t-meta t-muted">
          © {year} {company.name} — <span lang="en">{company.headquarters}</span>
        </span>
        <span className="t-meta t-muted">{company.status}</span>
      </div>
    </footer>
  );
}
