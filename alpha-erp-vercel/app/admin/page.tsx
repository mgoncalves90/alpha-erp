'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { supabase, adminEmail } from '@/lib/supabase';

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
    if (client === null) return;
    const [caseResult, postResult, instaResult] = await Promise.all([
      client.from('cases_clientes').select('*').order('created_at', { ascending: false }),
      client.from('blog_posts').select('*').order('created_at', { ascending: false }),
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
