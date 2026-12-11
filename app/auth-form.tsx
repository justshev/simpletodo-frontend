import { Form, Link, useNavigation } from "react-router";

export function AuthForm({ register = false, result }: {
  register?: boolean;
  result?: { error: string; email: string };
}) {
  const navigation = useNavigation();
  const pending = navigation.state !== "idle";
  const title = register ? "Buat akun" : "Masuk";

  return (
    <main className="auth">
      <div className="brand"><span aria-hidden="true">✓</span> Simple Todo</div>
      <div className="auth-panel">
        <h1>{title}</h1>
        <Form method="post" aria-busy={pending}>
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" maxLength={254}
            defaultValue={result?.email} required />
          <label htmlFor="password">Kata sandi</label>
          <input id="password" name="password" type="password" maxLength={128}
            minLength={register ? 8 : undefined} autoComplete={register ? "new-password" : "current-password"}
            aria-describedby={register ? "password-hint" : undefined} required />
          {register && <p id="password-hint" className="hint">Minimal 8 karakter.</p>}
          {result && <p className="error" role="alert">{result.error}</p>}
          <button className="primary" disabled={pending}>{pending ? "Memproses…" : title}</button>
        </Form>
        <p className="auth-switch">
          {register ? "Sudah punya akun? " : "Belum punya akun? "}
          <Link to={register ? "/login" : "/register"}>{register ? "Masuk" : "Daftar"}</Link>
        </p>
      </div>
    </main>
  );
}
