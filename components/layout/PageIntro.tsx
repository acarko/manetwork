import type { ReactNode } from 'react';
import styles from './PageIntro.module.css';

interface Props {
  index: string;
  kicker: string;
  title: ReactNode;
  lead?: ReactNode;
  aside?: ReactNode;
  /** Başlığın sağındaki alana (açıklamanın yerine) konan özel içerik. */
  extra?: ReactNode;
  /** Başlık tam genişlikte olsun (açıklaması olmayan uzun başlıklar kelime ortasından bölünmesin). */
  wide?: boolean;
  /** Daha küçük başlık (uzun başlıklar için). */
  compact?: boolean;
}

/** Opening block for every inner page — the section head, one size up. */
export function PageIntro({ index, kicker, title, lead, aside, extra, wide, compact }: Props) {
  return (
    <section className={`${styles.intro} surface-ink`}>
      <div className="container">
        <div className={styles.rule}>
          <span className="t-meta">[{index}]</span>
          <span className="t-meta">{kicker}</span>
          <span className={styles.line} aria-hidden="true" />
          {aside && <span className="t-meta t-muted">{aside}</span>}
        </div>
        <div className={`${styles.body} ${wide ? styles.wide : ''} ${compact ? styles.compact : ''}`}>
          <h1 className={styles.title}>{title}</h1>
          {lead && <p className={styles.lead}>{lead}</p>}
          {extra && <div className={styles.extra}>{extra}</div>}
        </div>
      </div>
    </section>
  );
}
