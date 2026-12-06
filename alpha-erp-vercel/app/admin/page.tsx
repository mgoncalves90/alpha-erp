'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, adminEmail } from '@/lib/supabase';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(adminEmail);
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setNotice('O Supabase não está configurado. Confira as variáveis de ambiente na Vercel.');
      setChecking(false);
      return;
    }

    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setNotice('Não foi possível verificar sua sessão. Tente novamente.');
      const currentEmail = data.session?.user.email?.toLowerCase();
      if (currentEmail === adminEmail) router.replace('/admin/leads');
      else if (data.session) void supabase?.auth.signOut();
      setChecking(false);
    });

    return () => {
      active = false;
    };
  }, [router]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setNotice('O Supabase não está configurado. Confira as variáveis de ambiente na Vercel.');
      return;
    }

    if (email.trim().toLowerCase() !== adminEmail) {
      setNotice('Este e-mail não está autorizado a acessar o painel.');
      return;
    }

    setSubmitting(true);
    setNotice('');
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || data.user?.email?.toLowerCase() !== adminEmail) {
      await supabase.auth.signOut();
      setNotice('Não foi possível entrar. Confira o e-mail e a senha do administrador.');
      setSubmitting(false);
      return;
    }

    router.replace('/admin/leads');
  }

  if (checking) {
    return <main className="section"><div className="wrap adminlogin">Verificando acesso...</div></main>;
  }

  return (
    <main className="section">
      <div className="wrap adminlogin">
        <div className="sectionhead">
          <span className="eyebrow blue">ALPHA ERP • ÁREA RESTRITA</span>
          <h1>Entrar no CRM</h1>
          <p>Acesse com o e-mail e a senha cadastrados no Supabase.</p>
        </div>
        <form className="formbox" onSubmit={login}>
          <label>
            E-mail administrativo
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              required
            />
          </label>
          <label>
            Senha
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? 'Entrando...' : 'Entrar no CRM'}
          </button>
          {notice && <p className="notice" role="alert">{notice}</p>}
        </form>
      </div>
    </main>
  );
}
