-- Alpha ERP: execute no SQL Editor do Supabase.
-- Antes de executar, substitua maicomgs@gmail.com se quiser trocar o administrador.
create table if not exists public.cases_clientes (
 id uuid primary key default gen_random_uuid(), nome text not null, cidade text not null, estado varchar(2) not null,
 segmento text, depoimento text, foto_url text, publicado boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.blog_posts (
 id uuid primary key default gen_random_uuid(), titulo text not null, slug text not null unique, resumo text, conteudo text not null,
 imagem_url text, publicado boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.instagram_posts (
 id uuid primary key default gen_random_uuid(), url text not null, legenda text, publicado boolean not null default true, created_at timestamptz not null default now()
);
alter table public.cases_clientes enable row level security;
alter table public.blog_posts enable row level security;
alter table public.instagram_posts enable row level security;

-- Remove políticas com estes nomes para permitir reexecutar o script.
drop policy if exists "public cases read" on public.cases_clientes;
drop policy if exists "admin cases all" on public.cases_clientes;
drop policy if exists "public blog read" on public.blog_posts;
drop policy if exists "admin blog all" on public.blog_posts;
drop policy if exists "public instagram read" on public.instagram_posts;
drop policy if exists "admin instagram all" on public.instagram_posts;

create policy "public cases read" on public.cases_clientes for select to anon using (publicado = true);
create policy "admin cases all" on public.cases_clientes for all to authenticated
using (lower(coalesce(auth.jwt()->>'email','')) = lower('maicomgs@gmail.com'))
with check (lower(coalesce(auth.jwt()->>'email','')) = lower('maicomgs@gmail.com'));

create policy "public blog read" on public.blog_posts for select to anon using (publicado = true);
create policy "admin blog all" on public.blog_posts for all to authenticated
using (lower(coalesce(auth.jwt()->>'email','')) = lower('maicomgs@gmail.com'))
with check (lower(coalesce(auth.jwt()->>'email','')) = lower('maicomgs@gmail.com'));

create policy "public instagram read" on public.instagram_posts for select to anon using (publicado = true);
create policy "admin instagram all" on public.instagram_posts for all to authenticated
using (lower(coalesce(auth.jwt()->>'email','')) = lower('maicomgs@gmail.com'))
with check (lower(coalesce(auth.jwt()->>'email','')) = lower('maicomgs@gmail.com'));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('site-media','site-media',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "public media read" on storage.objects;
drop policy if exists "admin media upload" on storage.objects;
drop policy if exists "admin media update" on storage.objects;
drop policy if exists "admin media delete" on storage.objects;
create policy "public media read" on storage.objects for select to anon,authenticated using(bucket_id='site-media');
create policy "admin media upload" on storage.objects for insert to authenticated
with check(bucket_id='site-media' and lower(coalesce(auth.jwt()->>'email',''))=lower('maicomgs@gmail.com'));
create policy "admin media update" on storage.objects for update to authenticated
using(bucket_id='site-media' and lower(coalesce(auth.jwt()->>'email',''))=lower('maicomgs@gmail.com'))
with check(bucket_id='site-media' and lower(coalesce(auth.jwt()->>'email',''))=lower('maicomgs@gmail.com'));
create policy "admin media delete" on storage.objects for delete to authenticated
using(bucket_id='site-media' and lower(coalesce(auth.jwt()->>'email',''))=lower('maicomgs@gmail.com'));


-- Central de Downloads da Alpha Sistemas.
create table if not exists public.site_downloads (
 id uuid primary key default gen_random_uuid(),
 nome text not null,
 descricao text,
 categoria text,
 arquivo_url text not null,
 arquivo_path text not null,
 arquivo_nome text not null,
 tamanho_bytes bigint,
 publicado boolean not null default true,
 created_at timestamptz not null default now()
);
alter table public.site_downloads enable row level security;
drop policy if exists "public downloads read" on public.site_downloads;
drop policy if exists "admin downloads all" on public.site_downloads;
create policy "public downloads read" on public.site_downloads for select to anon, authenticated using (publicado = true);
create policy "admin downloads all" on public.site_downloads for all to authenticated
using (lower(coalesce(auth.jwt()->>'email','')) = lower('maicomgs@gmail.com'))
with check (lower(coalesce(auth.jwt()->>'email','')) = lower('maicomgs@gmail.com'));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('site-downloads','site-downloads',true,209715200,null)
on conflict(id) do update set public=true,file_size_limit=209715200,allowed_mime_types=null;
drop policy if exists "public downloads files read" on storage.objects;
drop policy if exists "admin downloads files upload" on storage.objects;
drop policy if exists "admin downloads files delete" on storage.objects;
create policy "public downloads files read" on storage.objects for select to anon,authenticated using(bucket_id='site-downloads');
create policy "admin downloads files upload" on storage.objects for insert to authenticated
with check(bucket_id='site-downloads' and lower(coalesce(auth.jwt()->>'email',''))=lower('maicomgs@gmail.com'));
create policy "admin downloads files delete" on storage.objects for delete to authenticated
using(bucket_id='site-downloads' and lower(coalesce(auth.jwt()->>'email',''))=lower('maicomgs@gmail.com'));
