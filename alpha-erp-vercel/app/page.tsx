'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';

type BlogPost = { id: string; titulo: string; slug?: string | null; resumo?: string | null; imagem_url?: string | null; created_at?: string | null; publicado?: boolean | null };
type SuccessCase = { id: string; nome: string; cidade?: string | null; estado?: string | null; segmento?: string | null; depoimento?: string | null; foto_url?: string | null; publicado?: boolean | null; destaque?: boolean | null };
type Partner = { id: string; nome: string; descricao?: string | null; categoria?: string | null; logo_url?: string | null; site_url?: string | null; ordem?: number | null };

export default function Home() {
  const [recentPosts, setRecentPosts] = useState<BlogPost[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [recentCases, setRecentCases] = useState<SuccessCase[]>([]);
  const [casesLoading, setCasesLoading] = useState(true);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [partnersLoading, setPartnersLoading] = useState(true);
  const [activeSolution, setActiveSolution] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadRecentPosts() {
      try {
        if (!supabase) return;
        const { data, error } = await supabase
          .from('blog_posts')
          .select('id, titulo, slug, resumo, imagem_url, created_at, publicado')
          .eq('publicado', true)
          .order('created_at', { ascending: false })
          .limit(3);
        if (error) throw error;
        if (active) setRecentPosts((data || []) as BlogPost[]);
      } catch (error) {
        console.error('Não foi possível carregar as postagens recentes:', error);
      } finally {
        if (active) setPostsLoading(false);
      }
    }
    void loadRecentPosts();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadRecentCases() {
      try {
        if (!supabase) return;
        const { data, error } = await supabase
          .from('cases_clientes')
          .select('id, nome, cidade, estado, segmento, depoimento, foto_url, publicado, destaque')
          .eq('publicado', true)
          .eq('destaque', true)
          .order('created_at', { ascending: false })
          .limit(4);
        if (error) throw error;
        if (active) setRecentCases((data || []) as SuccessCase[]);
      } catch (error) {
        console.error('Não foi possível carregar os cases de sucesso:', error);
      } finally {
        if (active) setCasesLoading(false);
      }
    }
    void loadRecentCases();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadPartners() {
      try {
        if (!supabase) return;
        const { data, error } = await supabase
          .from('site_partners')
          .select('id, nome, descricao, categoria, logo_url, site_url, ordem')
          .eq('publicado', true)
          .order('ordem', { ascending: true })
          .order('created_at', { ascending: false });
        if (error) throw error;
        if (active) setPartners((data || []) as Partner[]);
      } catch (error) {
        console.error('Não foi possível carregar parceiros e integrações:', error);
      } finally {
        if (active) setPartnersLoading(false);
      }
    }
    void loadPartners();
    return () => { active = false; };
  }, []);

  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [city, setCity] = useState('');
  const [segment, setSegment] = useState('');
  const [phone, setPhone] = useState('');

  const [sending, setSending] = useState(false);
  const [formNotice, setFormNotice] = useState('');

  async function sendLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    setSending(true);
    setFormNotice('');

    // Abre uma janela durante o clique do usuário para evitar bloqueio de popup.
    const whatsappWindow = window.open('about:blank', '_blank');

    const message = [
      'Olá! Tenho interesse em conhecer a Alpha ERP.',
      '',
      `Nome: ${name.trim()}`,
      `Empresa: ${business.trim()}`,
      `Cidade/UF: ${city.trim()}`,
      `Segmento: ${segment}`,
      `Telefone para contato: ${phone.trim() || 'Não informado'}`,
      '',
      'Gostaria de receber mais informações e uma demonstração.'
    ].join('\n');

    const whatsappUrl = `https://wa.me/5567981410348?text=${encodeURIComponent(message)}`;

    try {
      if (!supabase) {
        throw new Error('A conexão com o banco de dados não está configurada.');
      }

      const { error } = await supabase.from('crm_leads').insert({
        nome: name.trim(),
        empresa: business.trim(),
        cidade: city.trim(),
        segmento: segment,
        telefone: phone.trim() || null,
        origem: 'site',
        status: 'novo'
      });

      if (error) throw error;

      setFormNotice('Seus dados foram registrados no CRM da Alpha ERP. O WhatsApp será aberto para continuar o atendimento.');
      if (whatsappWindow) {
        whatsappWindow.location.href = whatsappUrl;
      } else {
        window.location.href = whatsappUrl;
      }

      setName('');
      setBusiness('');
      setCity('');
      setSegment('');
      setPhone('');
    } catch (error) {
      console.error('Erro ao registrar lead no CRM:', error);
      setFormNotice(
        error instanceof Error
          ? `Não foi possível registrar seus dados: ${error.message}`
          : 'Não foi possível registrar seus dados no CRM. Tente novamente.'
      );
      if (whatsappWindow) whatsappWindow.close();
    } finally {
      setSending(false);
    }
  }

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
                href="#contato"
              >
                Solicitar demonstração ↓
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

          <div
            className="cards"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: 18,
              alignItems: 'stretch',
            }}
          >
            {[
              {
                icon: '🧾',
                title: 'Emissão fiscal',
                description: 'Emissão de NFe e NFCe para apoiar a rotina fiscal.',
                improvements: [
                  'Emita documentos fiscais dentro do fluxo de vendas.',
                  'Reduza tarefas manuais e retrabalho na rotina fiscal.',
                  'Tenha mais organização das operações e dos registros fiscais.',
                ],
              },
              {
                icon: '📦',
                title: 'Controle de estoque',
                description: 'Acompanhe produtos e movimentações.',
                improvements: [
                  'Acompanhe entradas, saídas e saldo dos produtos.',
                  'Tenha mais visibilidade sobre a movimentação do estoque.',
                  'Facilite conferências e identificação de necessidades de reposição.',
                ],
              },
              {
                icon: '🛒',
                title: 'Vendas e caixa',
                description: 'Organize vendas e acompanhe a operação comercial.',
                improvements: [
                  'Centralize os registros das vendas e operações de caixa.',
                  'Consulte movimentações para acompanhar o desempenho comercial.',
                  'Ganhe agilidade no atendimento e na rotina da equipe.',
                ],
              },
              {
                icon: '💳',
                title: 'Pagamentos integrados',
                description: 'Integrações com meios de pagamento e maquininhas compatíveis.',
                improvements: [
                  'Conecte o processo de venda aos meios de pagamento compatíveis.',
                  'Evite etapas repetitivas na finalização das vendas.',
                  'Facilite a conferência dos recebimentos da operação.',
                ],
              },
              {
                icon: '📲',
                title: 'WhatsApp e PIX',
                description: 'Recursos para facilitar comunicação e recebimentos.',
                improvements: [
                  'Facilite o contato com clientes pelo WhatsApp.',
                  'Ofereça praticidade no recebimento via PIX.',
                  'Organize melhor a comunicação e o fluxo de recebimentos.',
                ],
              },
              {
                icon: '🍽️',
                title: 'Restaurantes',
                description: 'Controle de mesas, atendimento e aplicativo para garçom.',
                improvements: [
                  'Organize mesas e pedidos em um fluxo de atendimento.',
                  'Apoie a equipe com aplicativo para garçom.',
                  'Acompanhe os pedidos e facilite a comunicação entre atendimento e operação.',
                ],
              },
            ].map(({ icon, title, description, improvements }) => {
              const expanded = activeSolution === title;
              return (
                <article
                  className="card"
                  key={title}
                  tabIndex={0}
                  aria-expanded={expanded}
                  onMouseEnter={() => setActiveSolution(title)}
                  onMouseLeave={() => setActiveSolution(null)}
                  onFocus={() => setActiveSolution(title)}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                      setActiveSolution(null);
                    }
                  }}
                  onClick={() => setActiveSolution(expanded ? null : title)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setActiveSolution(expanded ? null : title);
                    }
                  }}
                  style={{
                    position: 'relative',
                    zIndex: expanded ? 2 : 1,
                    minWidth: 0,
                    padding: 24,
                    border: expanded ? '1px solid #168bd2' : '1px solid #e1e7ee',
                    borderRadius: 16,
                    background: '#fff',
                    boxShadow: expanded
                      ? '0 18px 38px rgba(8, 43, 101, .16)'
                      : '0 5px 18px rgba(15, 35, 65, .05)',
                    transform: expanded ? 'scale(1.035)' : 'scale(1)',
                    transition: 'transform 220ms ease, box-shadow 220ms ease, border-color 220ms ease',
                    cursor: 'pointer',
                    outline: 'none',
                  }}
                >
                  <div
                    className="ico"
                    style={{
                      width: 48,
                      height: 48,
                      display: 'grid',
                      placeItems: 'center',
                      borderRadius: 12,
                      background: '#edf5ff',
                      fontSize: 25,
                      marginBottom: 14,
                    }}
                  >
                    {icon}
                  </div>
                  <h3 style={{ margin: '0 0 12px', color: '#12345b', fontSize: 19 }}>
                    {title}
                  </h3>
                  <p style={{ margin: 0, color: '#607086', lineHeight: 1.6 }}>
                    {description}
                  </p>
                  <div
                    aria-hidden={!expanded}
                    style={{
                      display: 'grid',
                      gridTemplateRows: expanded ? '1fr' : '0fr',
                      opacity: expanded ? 1 : 0,
                      transition: 'grid-template-rows 220ms ease, opacity 180ms ease',
                    }}
                  >
                    <div style={{ overflow: 'hidden' }}>
                      <div style={{ borderTop: '1px solid #e6edf5', marginTop: 16, paddingTop: 14 }}>
                        <strong style={{ display: 'block', color: '#168bd2', fontSize: 14, marginBottom: 9 }}>
                          Melhorias para sua empresa
                        </strong>
                        <ul style={{ margin: 0, paddingLeft: 18, color: '#526174', fontSize: 14, lineHeight: 1.55 }}>
                          {improvements.map((item) => (
                            <li key={item} style={{ marginBottom: 6 }}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                  <span style={{ display: 'block', marginTop: 14, color: '#168bd2', fontSize: 12, fontWeight: 700 }}>
                    {expanded ? 'Recolher' : 'Passe o mouse ou toque para ver melhorias'}
                  </span>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        className="section"
        style={{
          background: 'linear-gradient(115deg, #082b65 0%, #104b91 52%, #168bd2 100%)',
          paddingTop: 'clamp(56px, 7vw, 88px)',
          paddingBottom: 'clamp(56px, 7vw, 88px)',
        }}
      >
        <div className="wrap">
          <div className="sectionhead" style={{ textAlign: 'center' }}>
            <span className="eyebrow" style={{ color: '#ffffff', opacity: 0.9 }}>SEGMENTOS</span>
            <h2 style={{ color: '#ffffff' }}>Uma solução para diferentes negócios</h2>
          </div>
          <div className="tags" style={{ justifyContent: 'center', gap: 12 }}>
            {['Supermercados', 'Boutiques', 'Padarias', 'Restaurantes', 'Conveniências', 'Oficinas mecânicas', 'Autopeças'].map((item) => (
              <span
                key={item}
                style={{
                  background: '#ffffff',
                  color: '#082b65',
                  border: '1px solid rgba(255,255,255,.7)',
                  boxShadow: '0 5px 16px rgba(0, 12, 40, .12)',
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="cases-sucesso">
        <div className="wrap">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 36, alignItems: 'center', marginBottom: 34 }}>
            <div>
              <span className="eyebrow blue">HISTÓRIAS DE SUCESSO</span>
              <h2 style={{ margin: '10px 0 0', fontSize: 'clamp(30px, 4vw, 42px)', lineHeight: 1.12, color: '#26364b' }}>Empresas que confiam na Alpha ERP</h2>
            </div>
            <p style={{ margin: 0, color: '#526174', fontSize: 20, lineHeight: 1.55, textAlign: 'right' }}>Conheça empresas que utilizam nossas soluções para organizar a gestão e melhorar os resultados dos seus negócios.</p>
          </div>

          {casesLoading ? (
            <p className="muted">Carregando histórias de sucesso...</p>
          ) : recentCases.length === 0 ? (
            <p className="muted">Em breve, você poderá conhecer aqui as histórias dos clientes Alpha ERP.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 28, alignItems: 'stretch' }}>
              <Link href="/cases" style={{ position: 'relative', display: 'block', minHeight: 300, overflow: 'hidden', borderRadius: 14, background: '#082b65', color: '#fff', textDecoration: 'none' }}>
                {recentCases[0].foto_url ? (
                  <img src={recentCases[0].foto_url} alt={`Case ${recentCases[0].nome}`} loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.72 }} />
                ) : (
                  <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg, #082b65, #168bd2)', fontSize: 38, fontWeight: 800 }}>ALPHA ERP</div>
                )}
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(3,18,42,.88), rgba(3,18,42,0.02) 75%)' }} />
                <div style={{ position: 'absolute', left: 24, right: 24, bottom: 24 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase' }}>CASE DE SUCESSO</span>
                  <h3 style={{ margin: '8px 0', fontSize: 27, lineHeight: 1.2 }}>{recentCases[0].nome}</h3>
                  <p style={{ margin: 0, color: '#e5edf8' }}>{[recentCases[0].cidade, recentCases[0].estado].filter(Boolean).join(' / ')}{recentCases[0].segmento ? ` • ${recentCases[0].segmento}` : ''}</p>
                </div>
              </Link>

              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
                {recentCases.slice(1, 5).map((item) => (
                  <Link key={item.id} href="/cases" style={{ display: 'flex', alignItems: 'center', gap: 16, minHeight: 72, padding: 12, borderBottom: '1px solid #e5eaf0', color: 'inherit', textDecoration: 'none' }}>
                    {item.foto_url ? <img src={item.foto_url} alt="" loading="lazy" style={{ width: 92, height: 68, borderRadius: 9, objectFit: 'cover', flexShrink: 0 }} /> : <div style={{ width: 92, height: 68, borderRadius: 9, background: 'linear-gradient(135deg, #082b65, #168bd2)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, flexShrink: 0 }}>A</div>}
                    <div><span style={{ color: '#168bd2', fontSize: 11, fontWeight: 800, letterSpacing: 1 }}>CLIENTE ALPHA ERP</span><h3 style={{ margin: '4px 0', color: '#26364b', fontSize: 19 }}>{item.nome}</h3><p style={{ margin: 0, color: '#718096', fontSize: 14 }}>{[item.cidade, item.estado].filter(Boolean).join(' / ')}</p></div>
                  </Link>
                ))}
                <div style={{ textAlign: 'right', paddingTop: 8 }}>
                  <Link className="btn ghost" href="/cases">Conheça nossos cases →</Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section" id="blog-recente">
        <div className="wrap">
          <div className="sectionhead">
            <span className="eyebrow blue">FIQUE POR DENTRO</span>
            <h2>Postagens recentes</h2>
            <p>Conteúdos, novidades e dicas para ajudar a melhorar a gestão da sua empresa.</p>
          </div>

          {postsLoading ? (
            <p className="muted">Carregando as publicações...</p>
          ) : recentPosts.length === 0 ? (
            <p className="muted">Em breve, novas publicações no blog da Alpha ERP.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 22, alignItems: 'stretch' }}>
              {recentPosts.map((post, index) => (
                <Link
                  key={post.id}
                  href={post.slug ? `/blog/${post.slug}` : '/blog'}
                  style={{ display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden', borderRadius: 14, background: '#fff', border: '1px solid #e5eaf0', boxShadow: '0 8px 24px rgba(15, 35, 65, 0.08)', color: 'inherit', textDecoration: 'none' }}
                >
                  {post.imagem_url ? (
                    <img src={post.imagem_url} alt={post.titulo} loading="lazy" style={{ width: '100%', height: index === 0 ? 250 : 190, objectFit: 'cover' }} />
                  ) : (
                    <div style={{ height: index === 0 ? 250 : 190, display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg, #082b65, #168bd2)', color: '#fff', fontSize: 34, fontWeight: 800 }}>ALPHA ERP</div>
                  )}
                  <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                    <span style={{ color: '#168bd2', fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1 }}>BLOG</span>
                    <h3 style={{ margin: 0, color: '#172b4d', fontSize: 20, lineHeight: 1.25 }}>{post.titulo}</h3>
                    {post.resumo && <p style={{ margin: 0, color: '#607086', lineHeight: 1.55 }}>{post.resumo}</p>}
                    <span style={{ marginTop: 'auto', color: '#168bd2', fontWeight: 700 }}>Leia mais →</span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div style={{ marginTop: 26, textAlign: 'center' }}>
            <Link className="btn ghost" href="/blog">Ver todas as postagens</Link>
          </div>
        </div>
      </section>

      <section className="section" id="parceiros-integracoes" style={{ paddingTop: 0 }}>
        <div style={{ width: '100%', background: 'linear-gradient(120deg, #082b65 0%, #1266d6 55%, #168bd2 100%)', color: '#fff', borderRadius: 0, padding: 'clamp(32px, 5vw, 72px) max(24px, calc((100vw - 1200px) / 2))', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 28, alignItems: 'center', marginBottom: 42, boxSizing: 'border-box' }}>
            <div>
              <span style={{ display: 'block', width: 80, height: 2, background: '#fff', marginBottom: 28 }} />
              <h2 style={{ color: '#fff', fontSize: 'clamp(32px, 4vw, 48px)', lineHeight: 1.1, margin: 0 }}>Parceiros e integrações</h2>
            </div>
            <div>
              <h3 style={{ color: '#fff', fontSize: 'clamp(22px, 2.5vw, 30px)', lineHeight: 1.2, margin: '0 0 16px' }}>Amplie as possibilidades da sua empresa com as integrações da Alpha ERP</h3>
              <p style={{ color: 'rgba(255,255,255,.9)', margin: 0 }}>Conheça nossos parceiros e soluções integradas. Quer integrar sua solução? <a href="https://wa.me/5567981410348?text=Ol%C3%A1!%20Gostaria%20de%20conversar%20sobre%20uma%20integra%C3%A7%C3%A3o%20com%20a%20Alpha%20ERP." target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'underline', fontWeight: 700 }}>Envie uma mensagem</a>.</p>
            </div>
        </div>
        <div className="wrap">
          {partnersLoading ? (
            <p className="muted">Carregando parceiros...</p>
          ) : partners.length === 0 ? (
            <p className="muted">Em breve, novidades sobre nossos parceiros e integrações.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 22 }}>
              {partners.map((partner) => {
                const content = (
                  <article key={partner.id} style={{ minHeight: 190, background: '#fff', border: '1px solid #e5eaf0', borderRadius: 12, padding: 24, display: 'grid', gridTemplateColumns: 'minmax(110px,  .8fr) minmax(0, 1.2fr)', gap: 22, alignItems: 'center', boxShadow: '0 6px 20px rgba(15,35,65,.05)' }}>
                    <div style={{ minHeight: 100, display: 'grid', placeItems: 'center' }}>
                      {partner.logo_url ? <img src={partner.logo_url} alt={`Logo ${partner.nome}`} loading="lazy" style={{ maxWidth: '100%', maxHeight: 105, objectFit: 'contain' }} /> : <strong style={{ color: '#168bd2', fontSize: 22, textAlign: 'center' }}>{partner.nome}</strong>}
                    </div>
                    <div>
                      {partner.categoria && <span style={{ color: '#168bd2', fontSize: 11, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase' }}>{partner.categoria}</span>}
                      <h3 style={{ color: '#26364b', margin: '5px 0 8px', fontSize: 22 }}>{partner.nome}</h3>
                      {partner.descricao && <p style={{ color: '#607086', margin: 0, lineHeight: 1.55 }}>{partner.descricao}</p>}
                    </div>
                  </article>
                );
                return partner.site_url ? <a key={partner.id} href={partner.site_url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: 'inherit' }}>{content}</a> : content;
              })}
            </div>
          )}
        </div>
      </section>

      <section className="section" id="contato">
        <div className="wrap">
          <div className="sectionhead">
            <span className="eyebrow blue">FALE COM A ALPHA</span>
            <h2>Receba uma demonstração da Alpha ERP</h2>
            <p>Preencha os dados abaixo. Vamos abrir uma conversa no WhatsApp com as informações para nossa equipe entender o que sua empresa precisa.</p>
          </div>

          <div className="formbox leadbox">
            <form onSubmit={sendLead}>
              <label>
                Seu nome
                <input
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Como podemos chamar você?"
                  autoComplete="name"
                />
              </label>

              <label>
                Nome da empresa
                <input
                  required
                  value={business}
                  onChange={(event) => setBusiness(event.target.value)}
                  placeholder="Nome do seu negócio"
                  autoComplete="organization"
                />
              </label>

              <label>
                Cidade e estado
                <input
                  required
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="Ex.: Costa Rica - MS"
                />
              </label>

              <label>
                Segmento da empresa
                <select required value={segment} onChange={(event) => setSegment(event.target.value)}>
                  <option value="">Selecione o segmento</option>
                  <option>Supermercado</option>
                  <option>Loja / Boutique</option>
                  <option>Padaria</option>
                  <option>Restaurante</option>
                  <option>Conveniência</option>
                  <option>Oficina mecânica</option>
                  <option>Autopeças</option>
                  <option>Outro</option>
                </select>
              </label>

              <label>
                Telefone para contato (opcional)
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="DDD + telefone"
                  autoComplete="tel"
                  inputMode="tel"
                />
              </label>

              <button className="btn dark" type="submit" disabled={sending}>
                {sending ? 'Enviando...' : 'Enviar pelo WhatsApp ↗'}
              </button>
              {formNotice && <p className="notice" role="status">{formNotice}</p>}
              <p className="muted">
                Ao clicar em enviar, seus dados serão registrados no CRM da Alpha ERP antes da abertura do WhatsApp. Você não precisa enviar a mensagem para que o contato fique registrado.
              </p>
            </form>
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
