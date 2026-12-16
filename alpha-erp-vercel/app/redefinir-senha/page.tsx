"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function RedefinirSenhaPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setMessage("Não foi possível conectar ao serviço de autenticação.");
      return;
    }

    const hash = window.location.hash.startsWith("#")
      ? window.location.hash.slice(1)
      : "";
    const params = new URLSearchParams(hash);
    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");
    const errorDescription = params.get("error_description");

    if (errorDescription) {
      setMessage(decodeURIComponent(errorDescription.replace(/\+/g, " ")));
      return;
    }

    if (accessToken && refreshToken) {
      supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      }).then(({ error }) => {
        if (error) setMessage("O link de recuperação é inválido ou expirou. Solicite outro e-mail.");
        else setReady(true);
      });
      return;
    }

    // Links com PKCE podem chegar com ?code=...
    const code = new URLSearchParams(window.location.search).get("code");
    if (code) {
      supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
        if (error) setMessage("O link de recuperação é inválido ou expirou. Solicite outro e-mail.");
        else setReady(true);
      });
      return;
    }

    setMessage("Abra esta página pelo link de recuperação enviado ao seu e-mail.");
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return setMessage("Serviço de autenticação indisponível.");
    if (password.length < 8) return setMessage("A senha deve ter pelo menos 8 caracteres.");
    if (password !== confirm) return setMessage("As senhas não conferem.");

    setLoading(true);
    setMessage("");
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setMessage(`Não foi possível atualizar a senha: ${error.message}`);
      return;
    }

    setMessage("Senha atualizada com sucesso! Você será encaminhado ao painel.");
    setTimeout(() => router.push("/admin"), 1800);
  }

  return (
    <main style={{ minHeight: "65vh", display: "grid", placeItems: "center", padding: "48px 20px", background: "#f3f6fb" }}>
      <section style={{ width: "100%", maxWidth: 460, background: "#fff", padding: 32, borderRadius: 16, boxShadow: "0 8px 30px rgba(20,45,80,.08)" }}>
        <h1 style={{ color: "#12345b", fontSize: 26, marginBottom: 8 }}>Redefinir senha</h1>
        <p style={{ color: "#536273", marginBottom: 24 }}>Crie uma nova senha para acessar o painel administrativo da Alpha Sistemas.</p>
        {ready ? (
          <form onSubmit={handleSubmit}>
            <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>Nova senha</label>
            <input type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} style={{ width: "100%", height: 48, border: "1px solid #ccd5e0", borderRadius: 8, padding: "0 12px", marginBottom: 18 }} />
            <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>Confirmar nova senha</label>
            <input type="password" autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} required minLength={8} style={{ width: "100%", height: 48, border: "1px solid #ccd5e0", borderRadius: 8, padding: "0 12px", marginBottom: 18 }} />
            <button type="submit" disabled={loading} style={{ width: "100%", height: 48, border: 0, borderRadius: 8, background: "#16a36a", color: "#fff", fontWeight: 700, cursor: "pointer" }}>{loading ? "Salvando..." : "Salvar nova senha"}</button>
          </form>
        ) : null}
        {message && <p role="status" style={{ marginTop: 18, padding: 12, borderRadius: 8, background: "#eef4fb", color: "#26384d", overflowWrap: "anywhere" }}>{message}</p>}
      </section>
    </main>
  );
}
