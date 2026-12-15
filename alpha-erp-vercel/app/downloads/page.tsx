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
      <style jsx>{`
        .download-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;max-width:1000px;margin:0 auto}
        .download-card{display:flex;align-items:flex-start;gap:16px;padding:22px;background:#fff;border:1px solid #dfe7f1;border-radius:16px;box-shadow:0 8px 25px #10294a08}
        .download-icon{flex:0 0 48px;height:48px;border-radius:13px;background:#eaf3ff;color:#1266d6;display:grid;place-items:center;font-size:30px;font-weight:800}
        .download-info{flex:1;min-width:0}.download-info h2{margin:4px 0 7px;color:#082b65;font-size:1.12rem}.download-info p{margin:0 0 9px;color:#63738a;font-size:.92rem}.download-info small{color:#718096}
        .download-category{color:#1266d6;font-size:.72rem;font-weight:800;text-transform:uppercase;letter-spacing:.7px}
        .download-button{align-self:center;white-space:nowrap;background:#1266d6}
        @media(max-width:720px){.download-grid{grid-template-columns:1fr}.download-card{flex-wrap:wrap}.download-button{width:100%}}
      `}</style>
    </main>
  );
}
