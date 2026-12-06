import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/Header';

export const metadata: Metadata = {
  title: 'Alpha ERP | A sua gestão começa aqui',
  description: 'Soluções de gestão comercial, emissão fiscal, estoque e automação para sua empresa.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body><Header />{children}<footer className="footer"><div className="wrap footerrow"><div><b>ALPHA ERP</b><p>A sua gestão começa aqui.</p></div><span>© {new Date().getFullYear()} Alpha Sistemas</span></div></footer></body></html>;
}
