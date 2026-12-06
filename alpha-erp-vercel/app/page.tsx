'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';

export default function Home() {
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

    // Registra o interessado no CRM. O WhatsApp continua sendo aberto
    // mesmo se o banco estiver temporariamente indisponível.
    let saved = false;
    if (supabase) {
      const { error } = await supabase.from('crm_leads').insert({
        nome: name.trim(),
        empresa: business.trim(),
        cidade: city.trim(),
        segmento,
        telefone: phone.trim() || null,
        origem: 'site',
        status: 'novo'
      });
      saved = !error;
    }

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

    const url = `https://wa.me/5567981410348?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setFormNotice(saved
      ? 'Seus dados foram registrados. O WhatsApp será aberto para continuar o atendimento.'
      : 'O WhatsApp será aberto. Não foi possível registrar no CRM agora; confira a conexão com o Supabase.');
    setSending(false);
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
          <div className="cards">
            {[
              ['🧾', 'Emissão fiscal', 'Emissão de NFe e NFCe para apoiar a rotina fiscal.'],
              ['📦', 'Controle de estoque', 'Acompanhe produtos e movimentações.'],
              ['🛒', 'Vendas e caixa', 'Organize vendas e acompanhe a operação comercial.'],
              ['💳', 'Pagamentos integrados', 'Integrações com meios de pagamento e maquininhas compatíveis.'],
              ['📲', 'WhatsApp e PIX', 'Recursos para facilitar comunicação e recebimentos.'],
              ['🍽️', 'Restaurantes', 'Controle de mesas, atendimento e aplicativo para garçom.']
            ].map(([icon, title, description]) => (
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
            {['Supermercados', 'Boutiques', 'Padarias', 'Restaurantes', 'Conveniências', 'Oficinas mecânicas', 'Autopeças'].map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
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
                Ao enviar, os dados preenchidos serão incluídos em uma mensagem do WhatsApp. Nada é salvo neste site.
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
