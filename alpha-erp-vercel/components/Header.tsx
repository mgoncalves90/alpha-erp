'use client';
import Link from 'next/link';
export default function Header(){
 return <header className="header"><div className="wrap nav"><Link href="/" className="brand"><img className="brandlogo" src="/logo-alpha-erp.webp" alt="Alpha ERP - A sua gestão começa aqui"/></Link><nav><Link href="/#solucoes">Soluções</Link><Link href="/cases">Cases</Link><Link href="/blog">Blog</Link><Link href="/instagram">Instagram</Link></nav><a className="btn small" href="https://wa.me/5567981410348?text=Ol%C3%A1%21%20Quero%20conhecer%20a%20Alpha%20ERP." target="_blank" rel="noreferrer">WhatsApp</a></div></header>
}
