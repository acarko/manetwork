import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { AuthProvider } from '@/features/auth';
import { getAuthState } from '@/features/auth/server/session';
import { getCompany } from '@/content';
import { SiteTexts } from '@/features/webdev/SiteTexts';
import { loadSiteTexts } from '@/features/webdev/server/texts';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import '@/styles/base.css';

export const metadata: Metadata = {
  title: {
    default: 'Ma. Corp — Media, Arts & Entertainment Group',
    template: '%s — Ma. Corp',
  },
  description:
    'Ma. Corp — bağımsız medya, sanat ve eğlence grubu. Kayıt, yayın, perakende, sahne ve radyo tek çatı altında. Rockford Hills, Los Santos.',
  icons: { icon: '/favicon.svg' },
};

export const viewport: Viewport = { themeColor: '#0b0b0b' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [auth, company, texts] = await Promise.all([getAuthState(), getCompany(), loadSiteTexts()]);
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AuthProvider initial={auth}>
          <a href="#main" className="skip-link">
            İçeriğe geç
          </a>
          <SiteHeader company={company} />
          <main id="main">{children}</main>
          <SiteFooter />
        </AuthProvider>
        <SiteTexts edits={texts} />
      </body>
    </html>
  );
}
