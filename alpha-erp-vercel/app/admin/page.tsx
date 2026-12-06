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
  const [editCase, setEditCase] = useState<string | null>(null);
  const [editPost, setEditPost] = useState<string | null>(null);
  const [editInsta, setEditInsta] = useState<string | null>(null);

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
    if (client === null) { setNotice('Conexão com Supabase indisponível. Confira as variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY na Vercel.'); return; }
    const [caseResult, postResult, instaResult] = await Promise.all([
      client.from('casos_clientes').select('*').order('created_at', { ascending: false }),
      client.from('posts_do_blog').select('*').order('created_at', { ascending: false }),
      client.from('instagram_posts').select('*').order('created_at', { ascending: false }),
    ]);
    if (caseResult.error || postResult.error || instaResult.error) {
      setNotice(caseResult.error?.message || postResult.error?.message || instaResult.error?.message || 'Erro ao carregar conteúdo.');
      return;
    }
    setCases((caseResult.data || []) as Row[]);
    setPosts((postResult.data || []) as Row[]);
    setInsta((instaResult.data || []) as Row[]);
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

  async function saveCase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = supabase;
    if (client === null) { setNotice('Conexão com Supabase indisponível. Confira as variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY na Vercel.'); return; }
    const form = event.currentTarget;
    try {
      const values = new FormData(form);
      const photo = await upload(values.get('foto') as File | null);
      const record: Record<string, unknown> = {
        nome: String(values.get('nome') || ''),
        cidade: String(values.get('cidade') || ''),
        estado: String(values.get('estado') || 'MS'),
        segmento: String(values.get('segmento') || ''),
        depoimento: String(values.get('depoimento') || ''),
        publicado: values.get('publicado') === 'on',
      };
      if (photo) record.foto_url = photo;
      const result = editCase
        ? await client.from('casos_clientes').update(record).eq('id', editCase)
        : await client.from('casos_clientes').insert(record);
      if (result.error) throw result.error;
      setNotice(editCase ? 'Case atualizado!' : 'Case cadastrado!');
      setEditCase(null);
      form.reset();
      await refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível salvar o case.');
    }
  }

  async function savePost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = supabase;
    if (client === null) { setNotice('Conexão com Supabase indisponível. Confira as variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY na Vercel.'); return; }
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
        ? await client.from('posts_do_blog').update(record).eq('id', editPost)
        : await client.from('posts_do_blog').insert(record);
      if (result.error) throw result.error;
      setNotice(editPost ? 'Artigo atualizado!' : 'Artigo cadastrado!');
      setEditPost(null);
      form.reset();
      await refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível salvar o artigo.');
    }
  }

  async function saveInstagram(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = supabase;
    if (client === null) { setNotice('Conexão com Supabase indisponível. Confira as variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY na Vercel.'); return; }
    const form = event.currentTarget;
    const values = new FormData(form);
    const url = String(values.get('url') || '').trim();
    if (!/^https:\/\/(www\.)?instagram\.com\/(p|reel|tv)\//.test(url)) {
      setNotice('Cole o link público de uma publicação ou Reel do Instagram.');
      return;
    }
    try {
      const record = { url, legenda: String(values.get('legenda') || ''), publicado: values.get('publicado') === 'on' };
      const result = editInsta
        ? await client.from('instagram_posts').update(record).eq('id', editInsta)
        : await client.from('instagram_posts').insert(record);
      if (result.error) throw result.error;
      setNotice(editInsta ? 'Publicação atualizada com sucesso!' : 'Publicação adicionada com sucesso!');
      setEditInsta(null);
      form.reset();
      await refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível salvar a publicação do Instagram.');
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

  async function remove(table: 'casos_clientes' | 'posts_do_blog' | 'instagram_posts', id: string) {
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
              <button className="btn" type="submit">{editCase ? 'Atualizar case' : 'Salvar case'}</button>
            </form>
            <div className="listmini">{cases.map((item) => <div key={item.id}>{item.nome} — {item.cidade}/{item.estado}<span><button type="button" onClick={() => { setEditCase(item.id); fillForm('case-editor', { nome: item.nome, cidade: item.cidade, estado: item.estado, segmento: item.segmento, depoimento: item.depoimento, publicado: item.publicado }); }}>Editar</button> <button type="button" onClick={() => void remove('casos_clientes', item.id)}>Excluir</button></span></div>)}</div>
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
            <div className="listmini">{posts.map((item) => <div key={item.id}>{item.titulo}<span><button type="button" onClick={() => { setEditPost(item.id); fillForm('post-editor', { titulo: item.titulo, slug: item.slug, resumo: item.resumo, conteudo: item.conteudo, publicado: item.publicado }); }}>Editar</button> <button type="button" onClick={() => void remove('posts_do_blog', item.id)}>Excluir</button></span></div>)}</div>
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
        </div>
      </div>
    </main>
  );
}
