import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

type Download = {
  id: string;
  nome: string;
  descricao: string | null;
  categoria: string | null;
  arquivo_url: string;
  arquivo_nome: string;
  tamanho_bytes: number | null;
  created_at: string;
};

function formatSize(bytes: number | null) {
  if (!bytes || bytes <= 0) return 'Arquivo disponível';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function DownloadsPage() {
  let files: Download[] = [];
  let loadError = '';
  if (supabase) {
    const { data, error } = await supabase
      .from('site_downloads')
      .select('id,nome,descricao,categoria,arquivo_url,arquivo_nome,tamanho_bytes,created_at')
      .eq('publicado', true)
      .order('created_at', { ascending: false });
    if (error) loadError = 'Não foi possível carregar os arquivos neste momento.';
    else files = (data || []) as Download[];
  } else {
    loadError = 'A central de downloads está temporariamente indisponível.';
  }

  return (
    <main className="section">
      <div className="wrap">
        <div className="sectionhead">
          <span className="eyebrow blue">SUPORTE ALPHA SISTEMAS</span>
          <h1>Central de Downloads</h1>
          <p>Baixe instaladores, atualizações, manuais e arquivos disponibilizados pela Alpha Sistemas.</p>
        </div>
        {loadError ? <div className="empty">{loadError}</div> : files.length === 0 ? (
          <div className="empty">Ainda não há arquivos disponíveis para download. Volte em breve!</div>
        ) : (
          <div className="download-grid">
            {files.map((file) => (
              <article className="download-card" key={file.id}>
                <div className="download-icon" aria-hidden="true">↓</div>
                <div className="download-info">
                  {file.categoria && <span className="download-category">{file.categoria}</span>}
                  <h2>{file.nome}</h2>
                  {file.descricao && <p>{file.descricao}</p>}
                  <small>{formatSize(file.tamanho_bytes)} · {new Date(file.created_at).toLocaleDateString('pt-BR')}</small>
                </div>
                <a className="btn download-button" href={`${file.arquivo_url}?download=${encodeURIComponent(file.arquivo_nome)}`} target="_blank" rel="noopener noreferrer" download={file.arquivo_nome}>
                  <span aria-hidden="true">↓</span> Baixar arquivo
                </a>
              </article>
            ))}
          </div>
        )}
      </div>

    </main>
  );
}
