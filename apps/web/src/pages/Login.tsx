import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

type LoginFormState = {
  email: string;
  password: string;
};

export default function Login() {
  const [form, setForm] = useState<LoginFormState>({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState("");
  const { authError, clearAuthError, login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearAuthError();
    setValidationError("");

    const email = form.email.trim();
    const password = form.password;

    if (!email || !password) {
      setValidationError("Enter your email and password.");
      return;
    }

    if (!email.includes("@")) {
      setValidationError("Enter a valid email address.");
      return;
    }

    setIsLoading(true);

    try {
      await login({ email, password });
      navigate("/", { replace: true });
    } catch {
      // AuthContext owns the user-facing backend error message.
    } finally {
      setIsLoading(false);
    }
  }

  const errorMessage = validationError || authError;

  return (
    <main className="login-page">
      <section className="login-panel" aria-labelledby="login-heading">
        <div className="login-intro">
          <p className="eyebrow">Account</p>
          <h1 id="login-heading">Welcome back</h1>
          <p>
            Sign in to manage your reviews, update accessibility details, and help keep AccessMap trustworthy.
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="email">Email</label>
            <div className="input-control">
              <Mail aria-hidden="true" />
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                autoComplete="email"
                placeholder="you@example.com"
                aria-describedby={errorMessage ? "login-error" : undefined}
                onChange={(event) => {
                  clearAuthError();
                  setValidationError("");
                  setForm((current) => ({ ...current, email: event.target.value }));
                }}
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="password">Password</label>
            <div className="input-control password-control">
              <LockKeyhole aria-hidden="true" />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                autoComplete="current-password"
                placeholder="Enter your password"
                aria-describedby={errorMessage ? "login-error" : undefined}
                onChange={(event) => {
                  clearAuthError();
                  setValidationError("");
                  setForm((current) => ({ ...current, password: event.target.value }));
                }}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
              </button>
            </div>
          </div>

          <p className="form-error" id="login-error" role="alert" aria-live="polite">
            {errorMessage}
          </p>

          <button className="login-submit" type="submit" disabled={isLoading}>
            {isLoading && <span className="spinner" aria-hidden="true" />}
            <span>{isLoading ? "Logging in" : "Login"}</span>
          </button>
        </form>

        <p className="auth-switch">
          Don&apos;t have an account? <Link to="/register">Register</Link>
        </p>
      </section>
    </main>
  );
}
