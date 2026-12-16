'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function RedefinirSenhaPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [validSession, setValidSession] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setError('Não foi possível conectar ao Supabase. Verifique as variáveis da Vercel.');
      setReady(true);
      return;
    }
    let mounted = true;
    const checkSession = async () => {
      const { data, error: sessionError } = await client.auth.getSession();
      if (!mounted) return;
      if (sessionError) setError('O link de recuperação é inválido ou expirou. Solicite um novo e-mail.');
      setValidSession(Boolean(data.session));
      setReady(true);
    };
    void checkSession();
    const { data: listener } = client.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY' || session) {
        setValidSession(true);
        setError('');
      }
    });
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(''); setMessage('');
    if (password.length < 8) { setError('A senha precisa ter pelo menos 8 caracteres.'); return; }
    if (password !== confirmPassword) { setError('As senhas não conferem.'); return; }
    if (!supabase) { setError('Serviço de autenticação indisponível.'); return; }
    setSaving(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (updateError) { setError(updateError.message || 'Não foi possível atualizar a senha. Solicite um novo link.'); return; }
    setMessage('Senha alterada com sucesso! Você será encaminhado ao painel administrativo.');
    await supabase.auth.signOut();
    window.setTimeout(() => router.push('/admin'), 1800);
  }

  const inputStyle = { width: '100%', height: '48px', boxSizing: 'border-box' as const, border: '1px solid #cbd5e1', borderRadius: '9px', padding: '0 13px', marginBottom: '16px', color: '#0f172a', background: '#fff' };
  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', background: '#f3f6fb' }}>
      <section style={{ width: '100%', maxWidth: '460px', padding: '32px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', boxShadow: '0 12px 36px rgba(15,45,85,.08)' }}>
        <div style={{ color: '#123766', fontSize: '13px', fontWeight: 700, letterSpacing: '.08em', marginBottom: '8px' }}>ALPHA ERP</div>
        <h1 style={{ color: '#123766', fontSize: '26px', margin: '0 0 10px' }}>Redefinir senha</h1>
        <p style={{ color: '#64748b', fontSize: '14px', lineHeight: 1.6, margin: '0 0 24px' }}>Crie uma nova senha para acessar o painel administrativo da Alpha Sistemas.</p>
        {!ready && <p>Validando link de recuperação...</p>}
        {ready && validSession && !message && <form onSubmit={handleSubmit}>
          <label htmlFor="new-password" style={{ display: 'block', color: '#1e293b', fontSize: '14px', fontWeight: 600, marginBottom: '7px' }}>Nova senha</label>
          <input id="new-password" type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} placeholder="Digite a nova senha" style={inputStyle} />
          <label htmlFor="confirm-password" style={{ display: 'block', color: '#1e293b', fontSize: '14px', fontWeight: 600, marginBottom: '7px' }}>Confirmar nova senha</label>
          <input id="confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required minLength={8} placeholder="Digite novamente a nova senha" style={inputStyle} />
          <button type="submit" disabled={saving} style={{ width: '100%', minHeight: '48px', border: 0, borderRadius: '9px', background: saving ? '#94a3b8' : '#159b62', color: '#fff', fontWeight: 700, cursor: saving ? 'wait' : 'pointer' }}>{saving ? 'Salvando senha...' : 'Salvar nova senha'}</button>
        </form>}
        {ready && !validSession && !message && !error && <p style={{ color: '#b45309', background: '#fffbeb', padding: '12px', borderRadius: '8px', fontSize: '14px' }}>Não encontramos uma sessão de recuperação válida. Solicite um novo e-mail e abra o link mais recente.</p>}
        {error && <p role="alert" style={{ color: '#b91c1c', background: '#fef2f2', padding: '12px', borderRadius: '8px', fontSize: '14px' }}>{error}</p>}
        {message && <p role="status" style={{ color: '#166534', background: '#f0fdf4', padding: '12px', borderRadius: '8px', fontSize: '14px' }}>{message}</p>}
        <p style={{ color: '#64748b', fontSize: '12px', lineHeight: 1.5, margin: '22px 0 0' }}>Se o link expirou ou já foi utilizado, solicite uma nova recuperação de senha.</p>
      </section>
    </main>
  );
}
