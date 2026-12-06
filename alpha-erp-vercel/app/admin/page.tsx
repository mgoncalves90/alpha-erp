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

  async function remove(table: 'cases_clientes' | 'blog_posts' | 'instagram_posts', id: string) {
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
          <button className="btn dark" type="button" onClick={() => { const client = supabase; if (client) void client.auth.signOut(); }}>Sair</button>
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
            <div className="listmini">{cases.map((item) => <div key={item.id}>{item.nome} — {item.cidade}/{item.estado}<span><button type="button" onClick={() => { setEditCase(item.id); fillForm('case-editor', { nome: item.nome, cidade: item.cidade, estado: item.estado, segmento: item.segmento, depoimento: item.depoimento, publicado: item.publicado }); }}>Editar</button> <button type="button" onClick={() => void remove('cases_clientes', item.id)}>Excluir</button></span></div>)}</div>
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
        </div>
      </div>
    </main>
