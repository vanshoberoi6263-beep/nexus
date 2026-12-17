"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserClient, isSupabaseConfigured } from "@/lib/supabase";
import Logo from "@/components/Logo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    const supabase = getBrowserClient();
    if (!supabase) return setErr("Supabase keys are missing. Add them to .env.local and restart.");
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return setErr(error.message);
    router.replace("/admin");
  }

  return (
    <div className="a-login">
      <form className="a-card" onSubmit={onSubmit}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
          <Logo />
          <h1 style={{ fontSize: 28 }}>Admin sign in</h1>
        </div>
        {!isSupabaseConfigured ? (
          <p className="a-err" style={{ marginBottom: 12 }}>Supabase isn&apos;t configured yet — see README.</p>
        ) : null}
        <div className="a-fields" style={{ marginTop: 0 }}>
          <div>
            <label className="a-label" htmlFor="email">Email</label>
            <input id="email" className="a-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="a-label" htmlFor="pw">Password</label>
            <input id="pw" className="a-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
        </div>
        {err ? <p className="a-err" style={{ marginTop: 12 }}>{err}</p> : null}
        <button className="a-btn a-btn-red" style={{ width: "100%", marginTop: 20, padding: 12 }} disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <p style={{ marginTop: 14, fontSize: 14 }}><a href="/">← Back to site</a></p>
      </form>
    </div>
  );
}
