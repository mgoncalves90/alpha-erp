import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import Header from '@/components/Header';
import FloatingSocial from '@/components/FloatingSocial';

const GA_MEASUREMENT_ID = 'G-9D37XZNM8G';

export const metadata: Metadata = {
  title: 'Alpha ERP | A sua gestão começa aqui',
  description:
    'Soluções de gestão comercial, emissão fiscal, estoque e automação para sua empresa.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>

        <Header />
        {children}
        <footer className="footer">
          <div className="wrap footerrow">
            <div>
              <b>ALPHA ERP</b>
              <p>A sua gestão começa aqui.</p>
            </div>
            <span>© {new Date().getFullYear()} Alpha Sistemas</span>
          </div>
        </footer>

        <FloatingSocial />
      </body>
    </html>
  );
}
