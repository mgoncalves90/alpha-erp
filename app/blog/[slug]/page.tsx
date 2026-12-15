'use client';
import {useEffect,useState} from 'react';import {useParams} from 'next/navigation';import Link from 'next/link';import {supabase} from '@/lib/supabase';
type Post={titulo:string;resumo:string|null;conteudo:string;imagem_url:string|null;created_at:string};
export default function Article(){const params=useParams<{slug:string}>();const [post,setPost]=useState<Post|null>(null);
useEffect(()=>{async function run(){if(!supabase)return;const {data}=await supabase.from('blog_posts').select('*').eq('slug',params.slug).eq('publicado',true).maybeSingle();setPost(data);}run();},[params.slug]);
if(!post)return <main className="section"><div className="wrap"><p>Artigo não encontrado ou ainda não publicado.</p><Link href="/blog" className="readmore">Voltar ao blog</Link></div></main>;
return <main className="section"><article className="article wrap"><Link href="/blog" className="readmore">← Voltar ao blog</Link><small className="muted">{new Date(post.created_at).toLocaleDateString('pt-BR')}</small><h1>{post.titulo}</h1>{post.resumo&&<p className="lead">{post.resumo}</p>}{post.imagem_url&&<img className="articleimg" src={post.imagem_url} alt={post.titulo}/>}<div className="articlecontent">{post.conteudo.split('\n').map((line,i)=><p key={i}>{line}</p>)}</div></article></main>}
