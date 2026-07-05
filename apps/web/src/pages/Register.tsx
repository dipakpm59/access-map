import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

type RegisterFormState = {
  name: string;
  email: string;
  password: string;
};

export default function Register() {
  const [form, setForm] = useState<RegisterFormState>({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState("");
  const { authError, clearAuthError, register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearAuthError();
    setValidationError("");

    const name = form.name.trim();
    const email = form.email.trim();
    const password = form.password;

    if (!name || !email || !password) {
      setValidationError("Enter your name, email, and password.");
      return;
    }

    if (!email.includes("@")) {
      setValidationError("Enter a valid email address.");
      return;
    }

    if (password.length < 12) {
      setValidationError("Password must be at least 12 characters.");
      return;
    }

    setIsLoading(true);

    try {
      await register({ name, email, password });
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
      <section className="login-panel" aria-labelledby="register-heading">
        <div className="login-intro">
          <p className="eyebrow">Account</p>
          <h1 id="register-heading">Create your account</h1>
          <p>
            Join AccessMap to rate locations, share accessibility notes, and help others plan with confidence.
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="name">Name</label>
            <div className="input-control">
              <UserRound aria-hidden="true" />
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                autoComplete="name"
                placeholder="Your name"
                aria-describedby={errorMessage ? "register-error" : undefined}
                onChange={(event) => {
                  clearAuthError();
                  setValidationError("");
                  setForm((current) => ({ ...current, name: event.target.value }));
                }}
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="register-email">Email</label>
            <div className="input-control">
              <Mail aria-hidden="true" />
              <input
                id="register-email"
                name="email"
                type="email"
                value={form.email}
                autoComplete="email"
                placeholder="you@example.com"
                aria-describedby={errorMessage ? "register-error" : undefined}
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
            <label htmlFor="register-password">Password</label>
            <div className="input-control password-control">
              <LockKeyhole aria-hidden="true" />
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                autoComplete="new-password"
                placeholder="At least 12 characters"
                aria-describedby={errorMessage ? "register-error" : undefined}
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

          <p className="form-error" id="register-error" role="alert" aria-live="polite">
            {errorMessage}
          </p>

          <button className="login-submit" type="submit" disabled={isLoading}>
            {isLoading && <span className="spinner" aria-hidden="true" />}
            <span>{isLoading ? "Creating account" : "Create account"}</span>
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </section>
    </main>
  );
}
