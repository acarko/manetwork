import type { Metadata } from 'next';
import { getVentures } from '@/content';
import { PageIntro } from '@/components/layout/PageIntro';
import { VentureList } from '@/components/blocks/VentureList';
import styles from '@/styles/InnerPages.module.css';

export const metadata: Metadata = { title: 'Mağazalar' };

const shelves = [
  ['Plaklar', 'İki plak şirketinden yeni baskılar, nadir ikinci el plaklar ve Vinylism’in seçtiği kasa önerileri.'],
  ['Hi-fi ve ekipman', 'Pikaplar, hoparlörler, kulaklıklar ve mühendislerin gerçekten kullandığı stüdyo ekipmanları.'],
  ['Resmî ürünler', 'Her Ma. Corp sanatçısı için giyim, aksesuar ve koleksiyon parçaları — başka hiçbir yerde satılmaz.'],
];

export default async function StoresPage() {
  const stores = await getVentures(['store']);
  return (
    <>
      <PageIntro
        index="ST"
        kicker="Mağazalar"
        title="Mağazalar"
        lead="Plaklar, hi-fi ekipman ve her Ma. Corp sanatçısının resmî ürünleri — yüz yüze, rafta."
      />
      <section className="surface-ink section">
        <div className="container">
          <VentureList ventures={stores} />
          <ol className={styles.steps}>
            {shelves.map(([t, d], i) => (
              <li key={t}>
                <span className="t-meta">{String(i + 1).padStart(2, '0')}</span>
                <strong>{t}</strong>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
