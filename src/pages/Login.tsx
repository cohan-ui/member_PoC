import { useState, type FormEvent } from "react";
import { Logo } from "../components/Icon";
import { useStore } from "../store";

/** TEMPORARY sign-in. To be replaced by the designed sign-in flow. Checks the dummy members tab only. */
export function Login() {
  const { db, signIn } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [failed, setFailed] = useState(false);
  const submit = (e: FormEvent) => { e.preventDefault(); setFailed(!signIn(email, password)); };
  const demo = db!.members.filter((m) => m.can_login);
  return (
    <main className="login">
      <Logo />
      <h1>Sign in</h1>
      <form onSubmit={submit} noValidate>
        <label>Email<input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {failed && <p className="login__error" role="alert">That email and password don’t match a demo member.</p>}
        <button className="claim-btn" type="submit">Sign in</button>
      </form>
      <section className="group">
        <h2 className="group__label">Demo members (dummy data)</h2>
        <div className="chips">
          {demo.map((m) => (
            <button key={m.member_id} className="pill" type="button" onClick={() => { setEmail(m.login_email!); setPassword(m.demo_password!); setFailed(false); }}>
              {m.preferred_name} · {m.role}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
