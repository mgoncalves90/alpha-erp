'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { supabase, adminEmail } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

type Row = {
  id: string;
  nome?: string;
  cidade?: string;
  estado?: string;
  segmento?: string;
  depoimento?: string;
  titulo?: string;
  slug?: string;
  resumo?: string;
  conteudo?: string;
  url?: string;
  legenda?: string;
  publicado?: boolean;
  destaque?: boolean;
  descricao?: string;
  categoria?: string;
  logo_url?: string;
  site_url?: string;
  ordem?: number;
  arquivo_url?: string;
  arquivo_nome?: string;
  tamanho_bytes?: number;
  [key: string]: unknown;
};

export default function Admin() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState(adminEmail);
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [cases, setCases] = useState<Row[]>([]);
  const [posts, setPosts] = useState<Row[]>([]);
  const [insta, setInsta] = useState<Row[]>([]);
  const [partners, setPartners] = useState<Row[]>([]);
  const [downloads, setDownloads] = useState<Row[]>([]);
  const [downloadSubmitting, setDownloadSubmitting] = useState(false);
  const [editCase, setEditCase] = useState<string | null>(null);
  const [editPost, setEditPost] = useState<string | null>(null);
  const [editInsta, setEditInsta] = useState<string | null>(null);
  const [editPartner, setEditPartner] = useState<string | null>(null);

  useEffect(() => {
    const client = supabase;
    if (client === null) {
      setNotice('Configure as variáveis do Supabase na Vercel.');
      return;
    }

    let active = true;
    client.auth.getSession().then(({ data, error }) => {
      if (!active || error) return;
      const current = data.session;
      if (current?.user.email?.toLowerCase() === adminEmail) {
        setSession(current);
      } else if (current) {
        void client.auth.signOut();
      }
    });

    const { data } = client.auth.onAuthStateChange((_event, current) => {
      if (current?.user.email?.toLowerCase() === adminEmail) {
        setSession(current);
      } else {
        setSession(null);
      }
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  async function refresh() {
    const client = supabase;
    if (client === null) return;
    const [caseResult, postResult, instaResult, partnersResult, downloadsResult] = await Promise.all([
      client.from('cases_clientes').select('*').order('created_at', { ascending: false }),
      client.from('blog_posts').select('*').order('created_at', { ascending: false }),
      client.from('instagram_posts').select('*').order('created_at', { ascending: false }),
      client.from('site_partners').select('*').order('ordem', { ascending: true }).order('created_at', { ascending: false }),
      client.from('site_downloads').select('*').order('created_at', { ascending: false }),
    ]);
    if (caseResult.error || postResult.error || instaResult.error || partnersResult.error || downloadsResult.error) {
      setNotice(caseResult.error?.message || postResult.error?.message || instaResult.error?.message || partnersResult.error?.message || downloadsResult.error?.message || 'Erro ao carregar conteúdo.');
      return;
    }
    setCases((caseResult.data || []) as Row[]);
    setPosts((postResult.data || []) as Row[]);
    setInsta((instaResult.data || []) as Row[]);
    setPartners((partnersResult.data || []) as Row[]);
    setDownloads((downloadsResult.data || []) as Row[]);
  }

  useEffect(() => {
    if (session) void refresh();
  }, [session]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = supabase;
    if (client === null) {
      setNotice('Configure as variáveis do Supabase na Vercel.');
      return;
    }
    if (email.trim().toLowerCase() !== adminEmail) {
      setNotice('E-mail não autorizado.');
      return;
    }
    const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    setNotice(error ? 'Não foi possível entrar. Confira suas credenciais.' : '');
  }

  async function upload(file: File | null): Promise<string | null> {
    const client = supabase;
    if (!file || client === null || file.size === 0) return null;
    if (file.size > 5 * 1024 * 1024) throw new Error('A imagem deve ter até 5 MB.');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Use JPG, PNG ou WebP.');
    const extension = file.name.split('.').pop() || 'jpg';
    const path = `${crypto.randomUUID()}.${extension}`;
    const { error } = await client.storage.from('site-media').upload(path, file);
    if (error) throw error;
    return client.storage.from('site-media').getPublicUrl(path).data.publicUrl;
  }

  async function saveDownload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const client = supabase;
    if (!client) {
      setNotice('Conexão com o Supabase não configurada. Confira as variáveis na Vercel.');
      return;
    }
    if (downloadSubmitting) return;

    setDownloadSubmitting(true);
    setNotice('Validando link do arquivo...');
    try {
      const { data: authData, error: authError } = await client.auth.getUser();
      if (authError) throw new Error(`Falha ao verificar o login: ${authError.message}`);
      const currentEmail = authData.user?.email?.toLowerCase();
      if (!currentEmail || currentEmail !== adminEmail.toLowerCase()) {
        throw new Error('Sua sessão não está autorizada. Saia do painel e entre novamente com o e-mail administrador.');
      }

      const values = new FormData(form);
      const nome = String(values.get('nome') || '').trim();
      const link = String(values.get('arquivo_url') || '').trim();
      const arquivoNome = String(values.get('arquivo_nome') || '').trim();
      const tamanhoMbRaw = String(values.get('tamanho_mb') || '').trim();
      if (!nome) throw new Error('Informe o nome que aparecerá no site.');
      if (!link) throw new Error('Cole o link direto do arquivo publicado no GitHub Releases.');
      let parsed: URL;
      try { parsed = new URL(link); } catch { throw new Error('Informe um link válido começando com https://.'); }
      if (parsed.protocol !== 'https:') throw new Error('Por segurança, o link precisa usar HTTPS.');
      if (!parsed.hostname.toLowerCase().endsWith('github.com')) {
        throw new Error('Por enquanto, use o link do arquivo publicado em github.com/.../releases/download/.');
      }
      if (!parsed.pathname.includes('/releases/download/')) {
        throw new Error('Este não parece ser o link direto do arquivo. Abra o GitHub Release e copie o link do instalador em Assets.');
      }
      const finalFileName = arquivoNome || decodeURIComponent(parsed.pathname.split('/').pop() || 'arquivo');
      const tamanhoBytes = tamanhoMbRaw ? Math.round(Number(tamanhoMbRaw) * 1024 * 1024) : null;
      if (tamanhoMbRaw && (!Number.isFinite(tamanhoBytes) || Number(tamanhoBytes) <= 0)) {
        throw new Error('Informe um tamanho válido em MB ou deixe o campo vazio.');
      }

      const record = {
        nome,
        descricao: String(values.get('descricao') || '').trim(),
        categoria: String(values.get('categoria') || '').trim(),
        arquivo_url: link,
        arquivo_path: 'external-github-release',
        arquivo_nome: finalFileName,
        tamanho_bytes: tamanhoBytes,
        publicado: values.get('publicado') === 'on',
      };

      setNotice('Salvando link na Central de Downloads...');
      const { error: insertError } = await client.from('site_downloads').insert(record);
      if (insertError) throw new Error(`Não foi possível cadastrar o link: ${insertError.message}`);

      setNotice('Link cadastrado com sucesso! O cliente já poderá baixar pela página pública.');
      form.reset();
      await refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível cadastrar o link.');
    } finally {
      setDownloadSubmitting(false);
    }
  }

  async function removeDownload(item: Row) {
    const client = supabase;
    if (!client || !window.confirm(`Excluir o download "${item.nome}"?`)) return;
    const path = typeof item.arquivo_path === 'string' ? item.arquivo_path : '';
    const { error } = await client.from('site_downloads').delete().eq('id', item.id);
    if (error) { setNotice(error.message); return; }
    if (path && path !== 'external-github-release') await client.storage.from('site-downloads').remove([path]);
    setNotice('Download excluído.');
    void refresh();
  }

  async function saveCase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = supabase;
    if (client === null) return;
    const form = event.currentTarget;
    try {
      const values = new FormData(form);
      const photo = await upload(values.get('foto') as File | null);
      const destaque = values.get('destaque') === 'on';
      if (destaque) {
        const currentHighlights = cases.filter((item) => item.destaque && item.id !== editCase);
        if (currentHighlights.length >= 4) {
          throw new Error('Você já selecionou 4 cases para a página principal. Desmarque outro destaque antes de selecionar este.');
        }
      }
      const record: Record<string, unknown> = {
        nome: String(values.get('nome') || ''),
        cidade: String(values.get('cidade') || ''),
        estado: String(values.get('estado') || 'MS'),
        segmento: String(values.get('segmento') || ''),
        depoimento: String(values.get('depoimento') || ''),
        publicado: values.get('publicado') === 'on',
        destaque,
      };
      if (photo) record.foto_url = photo;
      const result = editCase
        ? await client.from('cases_clientes').update(record).eq('id', editCase)
        : await client.from('cases_clientes').insert(record);
      if (result.error) throw result.error;
      setNotice(editCase ? 'Case atualizado!' : 'Case cadastrado!');
      setEditCase(null);
      form.reset();
      void refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível salvar o case.');
    }
  }

  async function savePost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = supabase;
    if (client === null) return;
    const form = event.currentTarget;
    try {
      const values = new FormData(form);
      const image = await upload(values.get('imagem') as File | null);
      const title = String(values.get('titulo') || '');
      const slugInput = String(values.get('slug') || '');
      const slug = slugInput.trim() || title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const record: Record<string, unknown> = {
        titulo: title,
        slug,
        resumo: String(values.get('resumo') || ''),
        conteudo: String(values.get('conteudo') || ''),
        publicado: values.get('publicado') === 'on',
      };
      if (image) record.imagem_url = image;
      const result = editPost
        ? await client.from('blog_posts').update(record).eq('id', editPost)
        : await client.from('blog_posts').insert(record);
      if (result.error) throw result.error;
      setNotice(editPost ? 'Artigo atualizado!' : 'Artigo cadastrado!');
      setEditPost(null);
      form.reset();
      void refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível salvar o artigo.');
    }
  }

  async function saveInstagram(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = supabase;
    if (client === null) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const url = String(values.get('url') || '').trim();
    if (!/^https:\/\/(www\.)?instagram\.com\/(p|reel|tv)\//.test(url)) {
      setNotice('Cole o link público de uma publicação ou Reel do Instagram.');
      return;
    }
    const record = { url, legenda: String(values.get('legenda') || ''), publicado: values.get('publicado') === 'on' };
    const result = editInsta
      ? await client.from('instagram_posts').update(record).eq('id', editInsta)
      : await client.from('instagram_posts').insert(record);
    setNotice(result.error ? result.error.message : editInsta ? 'Publicação atualizada!' : 'Publicação adicionada!');
    if (!result.error) {
      setEditInsta(null);
      form.reset();
      void refresh();
    }
  }

  async function savePartner(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = supabase;
    if (client === null) return;
    const form = event.currentTarget;
    try {
      const values = new FormData(form);
      const logo = await upload(values.get('logo') as File | null);
      const rawUrl = String(values.get('site_url') || '').trim();
      if (rawUrl && !/^https?:\/\//i.test(rawUrl)) throw new Error('O link do parceiro deve começar com https:// ou http://.');
      const record: Record<string, unknown> = {
        nome: String(values.get('nome') || '').trim(),
        descricao: String(values.get('descricao') || '').trim(),
        categoria: String(values.get('categoria') || '').trim(),
        site_url: rawUrl || null,
        ordem: Number(values.get('ordem') || 0),
        publicado: values.get('publicado') === 'on',
      };
      if (logo) record.logo_url = logo;
      const result = editPartner
        ? await client.from('site_partners').update(record).eq('id', editPartner)
        : await client.from('site_partners').insert(record);
      if (result.error) throw result.error;
      setNotice(editPartner ? 'Parceiro atualizado!' : 'Parceiro cadastrado!');
      setEditPartner(null);
      form.reset();
      void refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível salvar o parceiro.');
    }
  }

  function fillForm(formId: string, values: Record<string, string | boolean | null | undefined>) {
    const form = document.getElementById(formId) as HTMLFormElement | null;
    if (!form) return;
    Object.entries(values).forEach(([name, value]) => {
      const field = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;
      if (!field) return;
      if (field instanceof HTMLInputElement && field.type === 'checkbox') field.checked = Boolean(value);
      else field.value = String(value ?? '');
    });
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function remove(table: 'cases_clientes' | 'blog_posts' | 'instagram_posts' | 'site_partners', id: string) {
    const client = supabase;
    if (client === null || !window.confirm('Excluir este registro?')) return;
    const { error } = await client.from(table).delete().eq('id', id);
    setNotice(error ? error.message : 'Registro excluído.');
    if (!error) void refresh();
  }

  if (!session) {
    return (
      <main className="section">
        <div className="wrap adminlogin">
          <div className="sectionhead">
            <span className="eyebrow blue">ÁREA RESTRITA</span>
            <h1>Painel administrativo</h1>
            <p>Entre com o e-mail autorizado da Alpha ERP.</p>
          </div>
          <form className="formbox" onSubmit={login}>
            <label>E-mail<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
            <label>Senha<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
            <button className="btn" type="submit">Entrar no painel</button>
            {notice && <p className="notice">{notice}</p>}
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="section">
      <div className="wrap">
        <div className="adminhead">
          <div><span className="eyebrow blue">ALPHA ERP</span><h1>Gerenciar conteúdo</h1><p>Logado como {session.user.email}</p></div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn ghost" type="button" onClick={() => router.push('/admin/leads')}>Abrir CRM</button>
            <button className="btn dark" type="button" onClick={() => { const client = supabase; if (client) void client.auth.signOut(); }}>Sair</button>
          </div>
        </div>
        {notice && <p className="notice">{notice}</p>}
        <div className="admincols">
          <section className="formbox">
            <h2>Cases de sucesso</h2>
            <form id="case-editor" onSubmit={saveCase}>
              <label>Nome da empresa<input name="nome" required /></label>
              <div className="twocol"><label>Cidade<input name="cidade" required /></label><label>Estado (UF)<input name="estado" maxLength={2} defaultValue="MS" required /></label></div>
              <label>Segmento<input name="segmento" placeholder="Supermercado, restaurante..." /></label>
              <label>Depoimento<textarea name="depoimento" rows={3} /></label>
              <label>Foto<input name="foto" type="file" accept="image/png,image/jpeg,image/webp" /></label>
              <label className="check"><input name="publicado" type="checkbox" defaultChecked /> Publicar no site</label>
              <label className="check"><input name="destaque" type="checkbox" /> Mostrar na página principal (máximo de 4)</label>
              <button className="btn" type="submit">{editCase ? 'Atualizar case' : 'Salvar case'}</button>
            </form>
            <div className="listmini">{cases.map((item) => <div key={item.id}>{item.nome} — {item.cidade}/{item.estado} {item.destaque ? '★ Na página principal' : ''}<span><button type="button" onClick={() => { setEditCase(item.id); fillForm('case-editor', { nome: item.nome, cidade: item.cidade, estado: item.estado, segmento: item.segmento, depoimento: item.depoimento, publicado: item.publicado, destaque: item.destaque }); }}>Editar</button> <button type="button" onClick={() => void remove('cases_clientes', item.id)}>Excluir</button></span></div>)}</div>
          </section>
          <section className="formbox">
            <h2>Artigos do blog</h2>
            <form id="post-editor" onSubmit={savePost}>
              <label>Título<input name="titulo" required /></label>
              <label>Slug / endereço<input name="slug" placeholder="Deixe vazio para gerar automaticamente" /></label>
              <label>Resumo<input name="resumo" /></label>
              <label>Conteúdo<textarea name="conteudo" rows={6} required /></label>
              <label>Imagem de capa<input name="imagem" type="file" accept="image/png,image/jpeg,image/webp" /></label>
              <label className="check"><input name="publicado" type="checkbox" defaultChecked /> Publicar artigo</label>
              <button className="btn" type="submit">{editPost ? 'Atualizar artigo' : 'Publicar artigo'}</button>
            </form>
            <div className="listmini">{posts.map((item) => <div key={item.id}>{item.titulo}<span><button type="button" onClick={() => { setEditPost(item.id); fillForm('post-editor', { titulo: item.titulo, slug: item.slug, resumo: item.resumo, conteudo: item.conteudo, publicado: item.publicado }); }}>Editar</button> <button type="button" onClick={() => void remove('blog_posts', item.id)}>Excluir</button></span></div>)}</div>
          </section>
          <section className="formbox">
            <h2>Publicações do Instagram</h2>
            <p>Cole o link de um post ou Reel público do Instagram para exibi-lo no site.</p>
            <form id="instagram-editor" onSubmit={saveInstagram}>
              <label>Link da publicação<input name="url" type="url" placeholder="https://www.instagram.com/p/.../" required /></label>
              <label>Legenda / descrição<input name="legenda" /></label>
              <label className="check"><input name="publicado" type="checkbox" defaultChecked /> Mostrar no site</label>
              <button className="btn" type="submit">{editInsta ? 'Atualizar publicação' : 'Adicionar publicação'}</button>
            </form>
            <div className="listmini">{insta.map((item) => <div key={item.id}>{item.url}<span><button type="button" onClick={() => { setEditInsta(item.id); fillForm('instagram-editor', { url: item.url, legenda: item.legenda, publicado: item.publicado }); }}>Editar</button> <button type="button" onClick={() => void remove('instagram_posts', item.id)}>Excluir</button></span></div>)}</div>
          </section>
          <section className="formbox">
            <h2>Central de Downloads</h2>
            <p>Cadastre links de instaladores, atualizações, manuais e outros arquivos publicados no GitHub Releases. O arquivo fica hospedado no GitHub; o site guarda apenas o link.</p>
            <form id="download-editor" onSubmit={saveDownload}>
              <label>Nome que aparecerá no site<input name="nome" placeholder="Ex.: Instalador Alpha Remote" required /></label>
              <label>Descrição<textarea name="descricao" rows={3} placeholder="Explique para que serve este arquivo." /></label>
              <label>Categoria<input name="categoria" placeholder="Instalador, Atualização, Manual, Driver..." /></label>
              <label>Link direto do arquivo (GitHub Releases)<input name="arquivo_url" type="url" placeholder="https://github.com/usuario/repositorio/releases/download/..." required /></label>
              <label>Nome do arquivo (opcional)<input name="arquivo_nome" placeholder="AlphaRemote_Setup.exe" /></label>
              <label>Tamanho em MB (opcional)<input name="tamanho_mb" type="number" min="0.01" step="0.01" placeholder="87.7" /></label>
              <label className="check"><input name="publicado" type="checkbox" defaultChecked /> Disponibilizar para os clientes</label>
              <button className="btn" type="submit" disabled={downloadSubmitting}>{downloadSubmitting ? 'Cadastrando link...' : 'Cadastrar link de download'}</button>
            </form>
            <div className="listmini">{downloads.map((item) => <div key={item.id}>{item.nome} — {item.publicado ? 'Publicado' : 'Oculto'}<span><button type="button" onClick={() => void removeDownload(item)}>Excluir</button></span></div>)}</div>
            <p className="muted">A página pública fica em <strong>/downloads</strong>. Arquivos ocultos aparecem apenas neste painel.</p>
          </section>
          <section className="formbox">
            <h2>Parceiros e integrações</h2>
            <p>Cadastre parceiros, logotipos e integrações que serão exibidos na página inicial.</p>
            <form id="partner-editor" onSubmit={savePartner}>
              <label>Nome do parceiro<input name="nome" required /></label>
              <label>Categoria<input name="categoria" placeholder="CRM, Pagamentos, Fiscal, Automação..." /></label>
              <label>Descrição<textarea name="descricao" rows={3} placeholder="Descreva a parceria ou integração." /></label>
              <label>Logotipo (JPG, PNG ou WebP, até 5 MB)<input name="logo" type="file" accept="image/png,image/jpeg,image/webp" /></label>
              <label>Site do parceiro (opcional)<input name="site_url" type="url" placeholder="https://..." /></label>
              <label>Ordem de exibição<input name="ordem" type="number" min="0" defaultValue="0" /></label>
              <label className="check"><input name="publicado" type="checkbox" defaultChecked /> Publicar na página inicial</label>
              <button className="btn" type="submit">{editPartner ? 'Atualizar parceiro' : 'Salvar parceiro'}</button>
              {editPartner && <button className="btn ghost" type="button" onClick={() => { setEditPartner(null); (document.getElementById('partner-editor') as HTMLFormElement | null)?.reset(); }}>Cancelar edição</button>}
            </form>
            <div className="listmini">{partners.map((item) => <div key={item.id}>{item.nome} — {item.categoria || 'Sem categoria'} {item.publicado ? '• Publicado' : '• Oculto'}<span><button type="button" onClick={() => { setEditPartner(item.id); fillForm('partner-editor', { nome: item.nome, categoria: item.categoria, descricao: item.descricao, site_url: item.site_url, ordem: String(item.ordem ?? 0), publicado: item.publicado }); }}>Editar</button> <button type="button" onClick={() => void remove('site_partners', item.id)}>Excluir</button></span></div>)}</div>
          </section>
        </div>
      </div>
    </main>
  );
}
