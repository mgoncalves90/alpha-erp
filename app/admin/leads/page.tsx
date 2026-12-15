
'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase, adminEmail } from '@/lib/supabase';

type LeadStatus = 'novo' | 'contato' | 'demonstracao' | 'convertido' | 'perdido';
type Lead = {
  id: string;
  nome: string;
  empresa: string;
  cidade: string;
  segmento: string;
  telefone: string | null;
  origem: string;
  status: LeadStatus;
  observacoes: string;
  created_at: string;
};

const statusLabels: Record<LeadStatus, string> = {
  novo: 'Novo',
  contato: 'Em contato',
  demonstracao: 'Demonstração',
  convertido: 'Convertido',
  perdido: 'Perdido',
};

export default function AdminLeadsPage() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filter, setFilter] = useState('todos');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');

  const loadLeads = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('crm_leads')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) setNotice(`Erro ao carregar interessados: ${error.message}`);
    else setLeads((data || []) as Lead[]);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setNotice('As variáveis do Supabase não estão configuradas.');
      setLoading(false);
      return;
    }

    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const current = data.session;
      if (current?.user.email?.toLowerCase() === adminEmail) setSession(current);
      else if (current) void supabase?.auth.signOut();
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, current) => {
      if (!active) return;
      if (current?.user.email?.toLowerCase() === adminEmail) setSession(current);
      else setSession(null);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session) void loadLeads();
  }, [session, loadLeads]);

  async function updateLead(id: string, changes: Partial<Lead>) {
    if (!supabase) return;
    const { error } = await supabase.from('crm_leads').update(changes).eq('id', id);
    if (error) setNotice(`Não foi possível atualizar: ${error.message}`);
    else {
      setNotice('Interessado atualizado.');
      await loadLeads();
    }
  }

  async function deleteLead(id: string) {
    if (!supabase || !window.confirm('Deseja excluir este interessado?')) return;
    const { error } = await supabase.from('crm_leads').delete().eq('id', id);
    if (error) setNotice(`Não foi possível excluir: ${error.message}`);
    else {
      setNotice('Interessado excluído.');
      await loadLeads();
    }
  }

  const filtered = leads.filter((lead) => {
    const matchesStatus = filter === 'todos' || lead.status === filter;
    const term = search.trim().toLowerCase();
    const matchesSearch = !term || [
      lead.nome, lead.empresa, lead.cidade, lead.segmento, lead.telefone || ''
    ].some((value) => value.toLowerCase().includes(term));
    return matchesStatus && matchesSearch;
  });

  const count = (status: string) => leads.filter((lead) => status === 'todos' || lead.status === status).length;

  if (loading) return <main className="section"><div className="wrap">Carregando CRM...</div></main>;

  if (!session) {
    return (
      <main className="section">
        <div className="wrap adminlogin">
          <div className="sectionhead">
            <span className="eyebrow blue">ÁREA RESTRITA</span>
            <h1>CRM Alpha ERP</h1>
            <p>Entre primeiro no painel administrativo para acessar os interessados.</p>
            <Link className="btn dark" href="/admin">Ir para o login administrativo</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="section">
      <div className="wrap">
        <div className="adminhead">
          <div>
            <span className="eyebrow blue">ALPHA ERP • COMERCIAL</span>
            <h1>CRM — Interessados</h1>
            <p>Logado como {session.user.email}</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link className="btn ghost" href="/admin" style={{ color: '#082b65', borderColor: '#cbd8e8' }}>Painel de conteúdo</Link>
            <button className="btn dark" onClick={() => void supabase?.auth.signOut()}>Sair</button>
          </div>
        </div>

        {notice && <p className="notice" role="status">{notice}</p>}

        <div className="cards" style={{ marginBottom: 22 }}>
          {[
            ['Todos', count('todos')],
            ['Novos', count('novo')],
            ['Em contato', count('contato')],
            ['Demonstrações', count('demonstracao')],
            ['Convertidos', count('convertido')],
          ].map(([label, value]) => (
            <div className="card" key={String(label)} style={{ padding: 18 }}>
              <p style={{ margin: 0, color: '#607086' }}>{label}</p>
              <h2 style={{ margin: '4px 0', color: '#082b65' }}>{value}</h2>
            </div>
          ))}
        </div>

        <section className="formbox">
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 16 }}>
            <input
              aria-label="Buscar interessado"
              placeholder="Buscar por nome, empresa, cidade ou telefone"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              style={{ flex: '1 1 260px', padding: 12, border: '1px solid #cbd8e8', borderRadius: 8 }}
            />
            <select
              aria-label="Filtrar por situação"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              style={{ padding: 12, border: '1px solid #cbd8e8', borderRadius: 8 }}
            >
              <option value="todos">Todas as situações</option>
              {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <button className="btn dark" onClick={() => void loadLeads()}>Atualizar</button>
          </div>

          {filtered.length === 0 ? (
            <div className="empty">Nenhum interessado encontrado. Os formulários do site serão listados aqui depois que a migração do banco e a nova página forem publicadas.</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 850 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid #dce6f2' }}>
                    {['Interessado', 'Empresa / segmento', 'Cidade', 'Entrada', 'Situação', 'Ações'].map((item) => (
                      <th key={item} style={{ padding: 12, color: '#082b65' }}>{item}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((lead) => (
                    <tr key={lead.id} style={{ borderBottom: '1px solid #edf1f6', verticalAlign: 'top' }}>
                      <td style={{ padding: 12 }}>
                        <strong>{lead.nome}</strong>
                        <div className="muted">{lead.telefone || 'Sem telefone'}</div>
                      </td>
                      <td style={{ padding: 12 }}>
                        <strong>{lead.empresa}</strong>
                        <div className="muted">{lead.segmento}</div>
                      </td>
                      <td style={{ padding: 12 }}>{lead.cidade}</td>
                      <td style={{ padding: 12 }}>{new Date(lead.created_at).toLocaleDateString('pt-BR')}</td>
                      <td style={{ padding: 12 }}>
                        <select
                          aria-label={`Situação de ${lead.nome}`}
                          value={lead.status}
                          onChange={(event) => void updateLead(lead.id, { status: event.target.value as LeadStatus })}
                          style={{ padding: 8, border: '1px solid #cbd8e8', borderRadius: 8 }}
                        >
                          {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                        </select>
                        <textarea
                          aria-label={`Observações de ${lead.nome}`}
                          defaultValue={lead.observacoes || ''}
                          placeholder="Observações comerciais"
                          rows={2}
                          onBlur={(event) => {
                            if (event.target.value !== (lead.observacoes || '')) {
                              void updateLead(lead.id, { observacoes: event.target.value });
                            }
                          }}
                          style={{ display: 'block', marginTop: 7, width: 190, padding: 8, border: '1px solid #cbd8e8', borderRadius: 8 }}
                        />
                      </td>
                      <td style={{ padding: 12 }}>
                        {lead.telefone && (
                          <a
                            className="readmore"
                            href={`https://wa.me/${lead.telefone.replace(/\D/g, '').replace(/^0+/, '').startsWith('55') ? lead.telefone.replace(/\D/g, '') : `55${lead.telefone.replace(/\D/g, '')}`}`}
                            target="_blank"
                            rel="noreferrer"
                          >WhatsApp</a>
                        )}
                        <button
                          type="button"
                          onClick={() => void deleteLead(lead.id)}
                          style={{ display: 'block', marginTop: 8, border: 0, background: 'transparent', color: '#b42318', cursor: 'pointer' }}
                        >Excluir</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
