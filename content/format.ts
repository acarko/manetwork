/** Catalogue-style dates: 2026-09-12 → 12.09.26, 2024-04 → 04.2024 */
export const formatDate = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return d ? `${d}.${m}.${y.slice(2)}` : `${m}.${y}`;
};

/** Görünen Türkçe karşılıklar (veritabanı değerleri aynı kalır). */
/**
 * CSS büyük harfe çevirirken (lang="tr") İngilizce kelimelerdeki i → İ olur (Rockford Hİlls gibi).
 * Veritabanından gelen kısa metinlerde dili tahmin eder: Türkçe harf ya da bilinen Türkçe kelime varsa 'tr', yoksa 'en'.
 */
export const textLang = (s: string) => (/[çğıöşüÇĞİÖŞÜ]|elektronik|akustik|grubu/i.test(s) ? 'tr' : 'en');
export const kindLabel = (kind: string) => (kind === 'Group' ? 'Grup' : kind === 'Artist' ? 'Sanatçı' : kind);
export const formatLabel = (format: string) => (format === 'Live' ? 'Canlı' : format === 'LP' ? 'Albüm' : format);
export const tierLabel = (tier: string) =>
  tier === 'Flagship label' ? 'Ana plak şirketi' : tier === 'Sub-label' ? 'Alt plak şirketi' : tier;
