import Link from 'next/link';

const solutions = [
  ['🧾', 'Emissão fiscal', 'Emissão de NFe e NFCe para apoiar a rotina fiscal.'],
  ['📦', 'Controle de estoque', 'Acompanhe produtos e movimentações.'],
  ['🛒', 'Vendas e caixa', 'Organize vendas e acompanhe a operação comercial.'],
  ['💳', 'Pagamentos integrados', 'Integrações com meios de pagamento e maquininhas compatíveis.'],
  ['📲', 'WhatsApp e PIX', 'Recursos para facilitar comunicação e recebimentos.'],
  ['🍽️', 'Restaurantes', 'Controle de mesas, atendimento e aplicativo para garçom.'],
];

const segments = [
  'Supermercados',
  'Boutiques',
  'Padarias',
  'Restaurantes',
  'Conveniências',
  'Oficinas mecânicas',
  'Autopeças',
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="wrap herogrid">
          <div>
            <span className="eyebrow">GESTÃO INTELIGENTE PARA SUA EMPRESA</span>
            <h1>Seu negócio mais simples. Sua gestão mais eficiente.</h1>
            <p>
              Com a Alpha ERP, você organiza vendas, estoque e emissão fiscal
              em uma solução pensada para facilitar o dia a dia da sua empresa.
            </p>
            <div className="actions">
              <a
                className="btn"
                href="https://wa.me/5567981410348?text=Ol%C3%A1%21%20Quero%20solicitar%20uma%20demonstra%C3%A7%C3%A3o%20da%20Alpha%20ERP."
                target="_blank"
                rel="noreferrer"
              >
                Solicitar demonstração ↗
              </a>
              <Link className="btn ghost" href="/cases">
                Ver cases de sucesso
              </Link>
            </div>
          </div>

          <div className="heroPanel">
            <div className="paneltop">
              <b>ALPHA ERP • GESTÃO</b>
              <span>● Integrado</span>
            </div>
            <div className="metrics">
              <div><small>VENDAS</small><b>Controle</b></div>
              <div><small>ESTOQUE</small><b>Organizado</b></div>
              <div><small>FISCAL</small><b>NFe / NFCe</b></div>
              <div><small>PAGAMENTOS</small><b>Integrados</b></div>
            </div>
            <div className="bars"><i /><i /><i /><i /><i /><i /><i /></div>
            <small className="muted">Painel ilustrativo de gestão</small>
          </div>
        </div>
      </section>

      <section className="section" id="solucoes">
        <div className="wrap">
          <div className="sectionhead">
            <span className="eyebrow blue">SOLUÇÕES</span>
            <h2>Tecnologia para acompanhar o seu negócio</h2>
            <p>Recursos para organizar a operação e ganhar praticidade no dia a dia.</p>
          </div>
          <div className="cards">
            {solutions.map(([icon, title, description]) => (
              <article className="card" key={title}>
                <div className="ico">{icon}</div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section pale">
        <div className="wrap">
          <div className="sectionhead">
            <span className="eyebrow blue">SEGMENTOS</span>
            <h2>Uma solução para diferentes negócios</h2>
          </div>
          <div className="tags">
            {segments.map((segment) => <span key={segment}>{segment}</span>)}
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="wrap ctarow">
          <div>
            <h2>Vamos simplificar a gestão da sua empresa?</h2>
            <p>Converse com nossa equipe e solicite uma demonstração.</p>
          </div>
          <a
            className="btn"
            href="https://wa.me/5567981410348?text=Ol%C3%A1%21%20Quero%20conhecer%20a%20Alpha%20ERP."
            target="_blank"
            rel="noreferrer"
          >
            Falar com a Alpha ↗
          </a>
        </div>
      </section>
    </main>
  );
}
