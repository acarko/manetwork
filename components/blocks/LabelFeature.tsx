import Link from 'next/link';
import { getArtists, type Label } from '@/content';
import { formatDate, kindLabel, tierLabel } from '@/content/format';
import { VinylDisc } from '@/components/media/VinylDisc';
import styles from './LabelFeature.module.css';

/** A label as a record: the disc, then the sleeve notes. */
export async function LabelFeature({ label, index, showRoster = false }: { label: Label; index: number; showRoster?: boolean }) {
  const roster = await getArtists(label.id);

  return (
    <article className={`${styles.label} disc-host`} id={label.id}>
      <div className={styles.discWrap}>
        <VinylDisc logo={label.logo} name={label.name} />
      </div>

      <div className={styles.notes}>
        <div className={styles.metaRow}>
          <span className="t-meta">{String(index).padStart(2, '0')}</span>
          <span className="t-meta t-muted">{tierLabel(label.tier)}</span>
          <span className="t-meta t-muted">Kuruluş {formatDate(label.established)}</span>
        </div>
        <h3 className={styles.name} lang="en">{label.name}</h3>
        <p className={styles.summary}>{label.summary}</p>

        <dl className={styles.facts}>
          <div>
            <dt className="t-meta t-muted">Ses</dt>
            <dd>{label.genres.join(' / ')}</dd>
          </div>
          <div>
            <dt className="t-meta t-muted">Plak şirketi yöneticisi</dt>
            <dd>{label.manager}</dd>
          </div>
          <div>
            <dt className="t-meta t-muted">Katalog</dt>
            <dd>{label.catalogPrefix} serisi</dd>
          </div>
          <div>
            <dt className="t-meta t-muted">Kadro</dt>
            <dd>{String(roster.length).padStart(2, '0')} sanatçı</dd>
          </div>
        </dl>

        {showRoster ? (
          <ul className={styles.roster}>
            {roster.map((a) => (
              <li key={a.id}>
                <Link href={`/artists#${a.id}`}>
                  <img src={a.image} alt="" loading="lazy" />
                  <span>{a.name}</span>
                  <span className="t-meta t-muted">{kindLabel(a.kind)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Link href={`/labels#${label.id}`} className={styles.more}>
            {label.shortName} sayfasına git <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </article>
  );
}
