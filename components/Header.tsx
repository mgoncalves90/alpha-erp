'use client';

import Link from 'next/link';

export default function Header() {
  return (
    <header className="header">
      <div className="wrap nav">
        <Link href="/" className="brand" aria-label="Alpha ERP - Página inicial">
          <img
            className="brandlogo"
            src="/logo-alpha-erp.webp"
            alt="Alpha ERP - A sua gestão começa aqui"
          />
        </Link>

        <nav aria-label="Menu principal" className="main-nav">
          <Link href="/#solucoes">Soluções</Link>
          <Link href="/cases">Cases</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/instagram">Instagram</Link>
          <Link href="/downloads" className="downloads-link">Downloads</Link>
          <Link
            href="/#parceiros-integracoes"
            className="partners-link"
            title="Conheça nossos parceiros e integrações"
          >
            <svg
              className="partners-icon"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
              <path d="M14 7h3a4 4 0 0 1 4 4v3M10 17H7a4 4 0 0 1-4-4v-3" />
            </svg>
            <span>Parceiros e Integrações</span>
          </Link>
        </nav>

        <a
          className="btn small"
          href="https://wa.me/5567981410348?text=Ol%C3%A1%21%20Quero%20conhecer%20a%20Alpha%20ERP."
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </a>
      </div>

      <style jsx>{`
        .main-nav {
          display: flex;
          align-items: center;
          gap: 22px;
          flex-wrap: wrap;
        }
        .downloads-link {
          display: inline-flex;
          align-items: center;
          color: #1266d6;
          font-weight: 700;
          white-space: nowrap;
        }
        .downloads-link:hover {
          color: #084b9f;
          text-decoration: underline;
        }
        .partners-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #1266d6;
          font-weight: 700;
        }
        .partners-link:hover {
          color: #084b9f;
        }
        .partners-icon {
          flex: 0 0 auto;
          color: #1266d6;
        }
        @media (max-width: 760px) {
          .main-nav {
            gap: 12px;
          }
          .partners-link {
            font-size: 14px;
          }
        }
      `}</style>
    </header>
  );
}
