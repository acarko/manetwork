'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import styles from './SiteFooter.module.css';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Dev "Ma. Corp" yazısı: yazı tipi/tarayıcı ne olursa olsun satırın genişliğine tam sığacak şekilde ölçülür,
 * böylece hiçbir tarayıcıda dışarı taşmaz. (Ölçülene kadar CSS'teki vw boyutu geçerlidir.)
 *
 * Not: Ölçüm mevcut yazı boyutu üzerinden orantılı yapılır (100px'e sıfırlanmaz) ve boyut değişimi
 * yalnızca fark gerçekten anlamlıysa uygulanır; böylece yükseklik değişince tetiklenen titreme/döngü olmaz.
 */
export function FooterWordmark() {
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useIsoLayoutEffect(() => {
    const el = box.current;
    const span = text.current;
    if (!el || !span) return;

    let lastWidth = -1;

    const fit = () => {
      const room = el.clientWidth;
      const natural = span.getBoundingClientRect().width;
      const current = parseFloat(getComputedStyle(el).fontSize);
      if (!(natural > 0) || !(room > 0) || !(current > 0)) return;
      const next = (current * room) / natural;
      if (Math.abs(next - current) > 1) el.style.fontSize = `${next}px`;
    };

    fit();

    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      if (w === lastWidth) return; // sadece yükseklik değiştiyse yeniden ölçme
      lastWidth = w;
      fit();
    });
    lastWidth = el.clientWidth;
    ro.observe(el);

    const onFonts = () => fit();
    void document.fonts?.ready.then(onFonts);
    document.fonts?.addEventListener?.('loadingdone', onFonts);

    return () => {
      ro.disconnect();
      document.fonts?.removeEventListener?.('loadingdone', onFonts);
    };
  }, []);

  return (
    <div ref={box} className={styles.wordmark} aria-hidden="true">
      <span ref={text}>Ma. Corp</span>
    </div>
  );
}
