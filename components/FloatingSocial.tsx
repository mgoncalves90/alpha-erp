'use client';

const socialLinks = [
  {
    name: 'WhatsApp',
    href: 'https://wa.me/5567981410348?text=Ol%C3%A1%21%20Quero%20conhecer%20a%20Alpha%20ERP.',
    className: 'alpha-social-whatsapp',
    label: 'Fale com a Alpha ERP pelo WhatsApp',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M20.52 3.48A11.8 11.8 0 0 0 12.1 0C5.55 0 .22 5.33.22 11.9c0 2.1.55 4.15 1.6 5.96L.1 24l6.3-1.65a11.9 11.9 0 0 0 5.7 1.45h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.49-8.42ZM12.1 21.78h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.52-5.25c0-5.46 4.45-9.9 9.92-9.9a9.84 9.84 0 0 1 7.01 2.91 9.84 9.84 0 0 1 2.9 7.02c0 5.47-4.45 9.92-9.92 9.92Zm5.44-7.42c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.27.5 1.7.64.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z"/>
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/alphaerp.dev/',
    className: 'alpha-social-instagram',
    label: 'Visite o Instagram da Alpha ERP',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/>
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/>
        <circle cx="17.5" cy="6.8" r="1.2" fill="currentColor"/>
      </svg>
    ),
  },
];

export default function FloatingSocial() {
  return (
    <>
      <nav className="alpha-social-bar" aria-label="Redes sociais e contato da Alpha ERP">
        {socialLinks.map((link) => (
          <a
            key={link.name}
            className={`alpha-social-button ${link.className}`}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.label}
            title={link.name}
          >
            {link.icon}
          </a>
        ))}
      </nav>
      <style jsx>{`
        .alpha-social-bar {
          position: fixed;
          right: 20px;
          top: 50%;
          transform: translateY(-50%);
          z-index: 1000;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .alpha-social-button {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          box-shadow: 0 4px 12px rgba(0, 0, 0, .18);
          transition: transform .2s ease, box-shadow .2s ease;
        }
        .alpha-social-button:hover {
          transform: scale(1.08);
          box-shadow: 0 6px 16px rgba(0, 0, 0, .24);
        }
        .alpha-social-button svg { width: 25px; height: 25px; }
        .alpha-social-whatsapp { background: #25D366; }
        .alpha-social-instagram {
          background: linear-gradient(35deg, #feda75 0%, #fa7e1e 28%, #d62976 62%, #962fbf 82%, #4f5bd5 100%);
        }
        @media (max-width: 600px) {
          .alpha-social-bar { right: 12px; gap: 10px; }
          .alpha-social-button { width: 44px; height: 44px; }
          .alpha-social-button svg { width: 23px; height: 23px; }
        }
      `}</style>
    </>
  );
}

