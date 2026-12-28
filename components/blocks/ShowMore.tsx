'use client';

import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import styles from './ShowMore.module.css';

/** Çocukları (sunucuda hazırlanmış liste) "Daha fazla gör" butonuna basılınca yumuşakça açar. */
export function ShowMore({ children, count }: { children: ReactNode; count: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className={`${styles.more} ${open ? styles.open : ''}`} aria-hidden={!open} inert={!open}>
        <div className={styles.inner}>{children}</div>
      </div>
      {!open && (
        <div className={styles.bar}>
          <Button variant="outline" onClick={() => setOpen(true)}>
            Daha fazla gör ({count})
          </Button>
        </div>
      )}
    </>
  );
}
