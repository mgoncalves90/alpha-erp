ALPHA ERP — PROJETO PARA VERCEL

O QUE ESTÁ INCLUÍDO
- Site institucional responsivo.
- Página /cases com cases cadastrados no painel.
- Blog em /blog e página individual de artigo.
- Página /instagram para incorporar links de posts/Reels públicos.
- Painel /admin com login, cadastro de cases, artigos e publicações do Instagram.
- Upload de imagens para Supabase Storage.
- Acesso administrativo limitado por RLS ao e-mail maicomgs@gmail.com.

IMPORTANTE: Vercel não é o banco de dados. O projeto usa Supabase gratuito para autenticação, banco e fotos. Antes do primeiro deploy, configure as variáveis de ambiente.

PASSO 1 — SUPABASE
1. Crie um projeto em https://supabase.com/
2. Abra SQL Editor > New query.
3. Copie todo o arquivo supabase_setup.sql e execute.
4. Em Authentication > Users, crie o usuário maicomgs@gmail.com com senha forte.
   Não habilite cadastro público.
5. Em Project Settings > API, copie Project URL e anon/publishable key.
   NUNCA use service_role/secret key no navegador.

PASSO 2 — GITHUB
1. Crie uma conta em https://github.com/ se ainda não tiver.
2. Crie um repositório novo, por exemplo alpha-erp-site.
3. Envie todos os arquivos e pastas deste projeto para a raiz do repositório.
   Não envie node_modules nem .env.local.

PASSO 3 — VERCEL
1. Entre em https://vercel.com/ e conecte ao GitHub.
2. Clique Add New > Project e importe o repositório alpha-erp-site.
3. Framework Preset: Next.js (detecção automática).
4. Em Environment Variables, adicione:
   NEXT_PUBLIC_SUPABASE_URL = sua Project URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY = sua chave anon/publishable
   NEXT_PUBLIC_ADMIN_EMAIL = maicomgs@gmail.com
5. Clique Deploy.
6. A Vercel dará um endereço gratuito parecido com alpha-erp-site.vercel.app.
   Não é necessário comprar domínio. O subdomínio vercel.app é fornecido pela Vercel.

PASSO 4 — USAR O PAINEL
- Acesse https://SEU-SITE.vercel.app/admin
- Entre com maicomgs@gmail.com e a senha criada no Supabase.
- Cadastre cases, artigos e links de publicações do Instagram.
- Marque Publicar para exibir o conteúdo no site.

INSTAGRAM
- Esta primeira versão incorpora posts e Reels públicos a partir do link que você cadastrar.
- Para adicionar: abra o Instagram, copie o link público do post/Reel e cole em /admin.
- Não é uma sincronização automática de todo o feed. Feed automático oficial exige conta profissional, configuração de aplicativo Meta, permissões e tokens da Instagram Graph API.
- A exibição incorporada depende de a publicação ser pública e permitir incorporação.

OBSERVAÇÕES
- O plano gratuito da Vercel e o plano gratuito do Supabase têm limites e condições que podem mudar.
- O código está preparado, mas não está publicado nem conectado ao seu projeto Supabase.
- Depois de alterar variáveis de ambiente na Vercel, faça redeploy.
- Publique somente fotos e depoimentos de clientes com autorização.


CENTRAL DE DOWNLOADS
- A página pública fica em /downloads e aparece no menu principal.
- No painel /admin, use a seção Central de Downloads para enviar e publicar arquivos.
- O script supabase_setup.sql cria a tabela e o bucket site-downloads.
- Execute novamente o supabase_setup.sql no SQL Editor do Supabase antes de usar o novo recurso.
- Limite configurado por arquivo: 200 MB (sujeito ao limite vigente do plano Supabase).


CENTRAL DE DOWNLOADS
- A página pública fica em /downloads e aparece no menu principal.
- No painel /admin, use a seção Central de Downloads para enviar e publicar arquivos.
- O script supabase_setup.sql cria a tabela e o bucket site-downloads.
- Execute novamente o supabase_setup.sql no SQL Editor do Supabase antes de usar o novo recurso.
- Limite configurado por arquivo: 200 MB (sujeito ao limite vigente do plano Supabase).
