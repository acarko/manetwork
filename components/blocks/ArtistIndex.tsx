'use client';

import { useState } from 'react';
import type { Artist, Label, LabelId } from '@/content/types';
import { Halftone } from '@/components/media/Halftone';
import { kindLabel, textLang } from '@/content/format';
import styles from './ArtistIndex.module.css';

type Filter = 'all' | LabelId;

/**
 * Roster as an editorial index: one big line per act, with a printed
 * portrait that follows the row you're on.
 */
export function ArtistIndex({ artists, labels }: { artists: Artist[]; labels: Label[] }) {
  const byFilter = (f: Filter) => (f === 'all' ? artists : artists.filter((a) => a.labelId === f));
  const label = (id: LabelId) => labels.find((l) => l.id === id)!;

  const [filter, setFilter] = useState<Filter>('all');
  const list = byFilter(filter);
  const [activeId, setActiveId] = useState(list[0]?.id);
  const active = list.find((a) => a.id === activeId) ?? list[0];
  if (!active) return null;

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: 'all', label: 'Tümü', count: artists.length },
    ...labels.map((l) => ({ id: l.id, label: l.shortName, count: byFilter(l.id).length })),
  ];

  return (
    <div className={styles.wrap}>
      <div className={styles.filters} role="tablist" aria-label="Plak şirketine göre filtrele">
        {filters.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filter === f.id}
            className={`${styles.filter} ${filter === f.id ? styles.filterOn : ''}`}
            onClick={() => {
              setFilter(f.id);
              setActiveId(byFilter(f.id)[0]?.id);
            }}
          >
            <span lang={f.id === 'all' ? 'tr' : 'en'}>{f.label}</span>
            <sup>{String(f.count).padStart(2, '0')}</sup>
          </button>
        ))}
      </div>

      <div className={styles.grid}>
        <ol className={styles.list}>
          {list.map((a, i) => (
            <li key={a.id} id={a.id}>
              <button
                className={`${styles.row} ${a.id === active.id ? styles.rowOn : ''}`}
                onMouseEnter={() => setActiveId(a.id)}
                onFocus={() => setActiveId(a.id)}
                onClick={() => setActiveId(a.id)}
              >
                <span className={`t-meta ${styles.num}`}>{String(i + 1).padStart(2, '0')}</span>
                <img className={styles.thumb} src={a.image} alt="" loading="lazy" />
                <span className={styles.name} lang="en">{a.name}</span>
                <span className={`t-meta ${styles.meta}`}>
                  <span>{kindLabel(a.kind)}</span>
                  <span lang={textLang(a.descriptor)}>{a.descriptor}</span>
                  <span lang="en">{label(a.labelId).shortName}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>

        <aside className={styles.preview} aria-live="polite">
          <div className={styles.frame}>
            <Halftone src={active.image} alt={`${active.name} portresi`} dot="#0b0b0b" density={48} gamma={1.2} onPaper />
          </div>
          <div className={styles.caption}>
            <span className="t-meta" lang="en">{active.name}</span>
            <span className="t-meta t-muted" lang="en">{label(active.labelId).name}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
