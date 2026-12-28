import { NextResponse } from 'next/server';
import { loadSiteTexts } from '@/features/webdev/server/texts';

export const dynamic = 'force-dynamic';

/** Web Dev'de yapılan yazı düzenlemeleri. Açık sayfalar bunu düzenli aralıkla çekip kendini günceller. */
export async function GET() {
  return NextResponse.json({ edits: await loadSiteTexts() }, { headers: { 'Cache-Control': 'public, s-maxage=3, stale-while-revalidate=5' } });
}
