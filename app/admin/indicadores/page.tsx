
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminEmail, supabase } from '@/lib/supabase';

type Lead = {
  id: string;
  nome: string | null;
  empresa: string | null;
  cidade: string | null;
  segmento: string | null;
  telefone: string | null;
  origem: string | null;
  status: string | null;
  created_at: string | null;
};

type Period = '7' | '30' | '90' | 'all';

const statusLabel = (status: string) => {
  const value = status.toLowerCase();
  if (['novo', 'new'].includes(value)) return 'Novos';
  if (['contatado', 'contacted', 'em_contato'].includes(value)) return 'Contatados';
  if (['negociacao', 'negociação', 'em_negociacao', 'em negociação'].includes(value)) return 'Em negociação';
  if (['fechado', 'fechados', 'cliente', 'ganho', 'concluido', 'concluído'].includes(value)) return 'Fechados';
  return status || 'Sem status';
};

const sourceLabel = (source: string) => {
  const value = source.toLowerCase();
  if (value.includes('instagram')) return 'Instagram';
  if (value.includes('google')) return 'Google';
  if (value.includes('facebook') || value.includes('meta')) return 'Facebook';
  if (value.includes('whatsapp')) return 'WhatsApp';
  if (value === 'site' || value.includes('direto')) return 'Site / Direto';
  return source || 'Não informado';
};

export default function IndicadoresPage() {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [period, setPeriod] = useState<Period>('30');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [authorized, setAuthorized] = useState(false);

  const loadLeads = useCallback(async () => {
    const client = supabase;
    if (!client) {
      setNotice('Conexão com Supabase não configurada. Confira as variáveis da Vercel.');
      setLoading(false);
      return;
    }

    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    if (sessionError || !sessionData.session) {
      router.replace('/admin');
      return;
    }

    const email = sessionData.session.user.email?.toLowerCase();
    if (email !== adminEmail) {
      await client.auth.signOut();
      router.replace('/admin');
      return;
    }

    setAuthorized(true);
    setLoading(true);
    const { data, error } = await client
      .from('crm_leads')
      .select('id,nome,empresa,cidade,segmento,telefone,origem,status,created_at')
      .order('created_at', { ascending: false });

    if (error) {
      setNotice(`Não foi possível carregar os leads: ${error.message}`);
      setLeads([]);
    } else {
      setNotice('');
      setLeads((data || []) as Lead[]);
    }
    setLoading(false);
  }, [router]);

  useEffect(() => {
    void loadLeads();
  }, [loadLeads]);

  const filtered = useMemo(() => {
    if (period === 'all') return leads;
    const days = Number(period);
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return leads.filter((lead) => lead.created_at && new Date(lead.created_at).getTime() >= cutoff);
  }, [leads, period]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    filtered.forEach((lead) => {
      const label = statusLabel(lead.status || '');
      counts[label] = (counts[label] || 0) + 1;
    });
    return counts;
  }, [filtered]);

  const sourceCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    filtered.forEach((lead) => {
      const label = sourceLabel(lead.origem || '');
      counts[label] = (counts[label] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [filtered]);

  const monthCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    filtered.forEach((lead) => {
      if (!lead.created_at) return;
      const date = new Date(lead.created_at);
      const label = date.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
      counts[label] = (counts[label] || 0) + 1;
    });
    return Object.entries(counts).slice(-6);
  }, [filtered]);

  const closedCount = filtered.filter((lead) =>
    ['fechado', 'fechados', 'cliente', 'ganho', 'concluido', 'concluído'].includes((lead.status || '').toLowerCase())
  ).length;

  const maxMonth = Math.max(1, ...monthCounts.map(([, count]) => count));
  const maxSource = Math.max(1, ...sourceCounts.map(([, count]) => count));

  if (loading) {
    return <main className="section"><div className="wrap"><p>Carregando indicadores...</p></div></main>;
  }

  if (!authorized && !notice) return null;

  return (
    <main className="section">
      <div className="wrap">
        <div className="adminhead" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <span className="eyebrow blue">ALPHA ERP</span>
            <h1>Indicadores comerciais</h1>
            <p className="muted">Acompanhe os contatos cadastrados no CRM.</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn ghost" type="button" onClick={() => router.push('/admin')}>Voltar ao painel</button>
            <button className="btn dark" type="button" onClick={() => void loadLeads()}>Atualizar dados</button>
          </div>
        </div>

        {notice && <p role="alert" style={{ color: '#b42318', margin: '18px 0' }}>{notice}</p>}

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', margin: '24px 0' }}>
          <strong>Período:</strong>
          {([
            ['7', '7 dias'],
            ['30', '30 dias'],
            ['90', '90 dias'],
            ['all', 'Todo o período'],
          ] as [Period, string][]).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={period === value ? 'btn' : 'btn ghost'}
              onClick={() => setPeriod(value)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="cards" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))' }}>
          <article className="card"><small>LEADS NO PERÍODO</small><h2>{filtered.length}</h2><p>Contatos registrados no CRM</p></article>
          <article className="card"><small>LEADS NOVOS</small><h2>{statusCounts['Novos'] || 0}</h2><p>Aguardando primeiro atendimento</p></article>
          <article className="card"><small>EM NEGOCIAÇÃO</small><h2>{statusCounts['Em negociação'] || 0}</h2><p>Oportunidades em andamento</p></article>
          <article className="card"><small>FECHADOS</small><h2>{closedCount}</h2><p>Marcados como clientes ganhos</p></article>
        </div>

        <div className="cards" style={{ marginTop: 24, gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
          <section className="card">
            <h2>Origem dos contatos</h2>
            {sourceCounts.length === 0 ? <p className="muted">Ainda não há contatos neste período.</p> : sourceCounts.map(([label, count]) => (
              <div key={label} style={{ margin: '16px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><span>{label}</span><strong>{count}</strong></div>
                <div style={{ height: 9, background: '#e8edf3', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ width: `${(count / maxSource) * 100}%`, height: '100%', background: '#1685d8', borderRadius: 99 }} />
                </div>
              </div>
            ))}
          </section>

          <section className="card">
            <h2>Leads por mês</h2>
            {monthCounts.length === 0 ? <p className="muted">Ainda não há dados para exibir.</p> : (
              <div style={{ display: 'flex', alignItems: 'end', gap: 12, height: 190, paddingTop: 20 }}>
                {monthCounts.map(([month, count]) => (
                  <div key={month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'end', height: '100%', gap: 7 }}>
                    <strong>{count}</strong>
                    <div title={`${count} leads`} style={{ width: '100%', maxWidth: 42, height: `${Math.max(5, (count / maxMonth) * 125)}px`, background: '#1685d8', borderRadius: '7px 7px 0 0' }} />
                    <small>{month}</small>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="card" style={{ marginTop: 24 }}>
          <h2>Contatos recentes</h2>
          {filtered.length === 0 ? <p className="muted">Nenhum contato encontrado neste período.</p> : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 650 }}>
                <thead><tr style={{ textAlign: 'left' }}>
                  <th style={{ padding: 10 }}>Nome</th><th style={{ padding: 10 }}>Empresa</th><th style={{ padding: 10 }}>Origem</th><th style={{ padding: 10 }}>Status</th><th style={{ padding: 10 }}>Cadastro</th>
                </tr></thead>
                <tbody>{filtered.slice(0, 20).map((lead) => (
                  <tr key={lead.id} style={{ borderTop: '1px solid #e5e7eb' }}>
                    <td style={{ padding: 10 }}>{lead.nome || '—'}</td>
                    <td style={{ padding: 10 }}>{lead.empresa || '—'}</td>
                    <td style={{ padding: 10 }}>{sourceLabel(lead.origem || '')}</td>
                    <td style={{ padding: 10 }}>{statusLabel(lead.status || '')}</td>
                    <td style={{ padding: 10 }}>{lead.created_at ? new Date(lead.created_at).toLocaleDateString('pt-BR') : '—'}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </section>

        <p className="muted" style={{ marginTop: 18, fontSize: 13 }}>
          Este painel apresenta os leads registrados em crm_leads. O total de visitantes do site é uma métrica separada do Google Analytics e não é calculado por esta tabela.
        </p>
      </div>
    </main>
  );
}
