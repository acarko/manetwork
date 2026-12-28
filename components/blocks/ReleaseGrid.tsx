import type { ReactNode } from 'react';
import { getArtists, getLabels, type Release } from '@/content';
import { formatDate, formatLabel, textLang } from '@/content/format';
import { CoverArt } from '@/components/media/CoverArt';
import styles from './ReleaseGrid.module.css';

export async function ReleaseGrid({ releases, columns = 4 }: { releases: Release[]; columns?: 3 | 4 }) {
  const [artists, labels] = await Promise.all([getArtists(), getLabels()]);
  return (
    <ul className={styles.grid} style={{ ['--cols' as string]: columns }}>
      {releases.map((r) => {
        const artist = artists.find((a) => a.id === r.artistId)!;
        const label = labels.find((l) => l.id === r.labelId)!;
        // Soundloop bağlantısı varsa kapak ve başlık yeni sekmede açılır.
        const open = (node: ReactNode, block = false) =>
          r.soundloopUrl ? (
            <a href={r.soundloopUrl} target="_blank" rel="noopener noreferrer" style={block ? { display: 'block' } : undefined}>
              {node}
            </a>
          ) : (
            node
          );
        return (
          <li key={r.id} id={r.id} className={styles.item}>
            <article>
              <div className={styles.art}>
                {open(<CoverArt release={r} artist={artist} label={label} />, true)}
              </div>
              <div className={styles.meta}>
                <span className="t-meta t-muted">{r.catalog}</span>
                <span className="t-meta t-muted">{formatDate(r.date)}</span>
              </div>
              <h3 className={styles.title}>{open(r.title)}</h3>
              <p className={styles.artist}>
                {artist.name}
                <span className="t-meta t-muted">
                  <span lang={textLang(formatLabel(r.format))}>{formatLabel(r.format)}</span>
                  {r.tracks ? ` · ${r.tracks} parça` : ''}
                </span>
              </p>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
