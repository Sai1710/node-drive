import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HttpError } from "../api/http";
import { AccountCreatedError } from "../auth/AuthContext";
import { useAuth } from "../auth/useAuth";

// Mirrors the ums-service rules so users see the problem before a round trip.
function passwordProblem(p: string): string | null {
  if (p.length < 8 || p.length > 72) return "Password must be 8-72 characters.";
  if (!/[a-z]/.test(p) || !/[A-Z]/.test(p) || !/\d/.test(p) || !/[^A-Za-z0-9]/.test(p)) {
    return "Password needs a lowercase letter, an uppercase letter, a number and a special character.";
  }
  return null;
}

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  return (
    <>
      <h1>Create account</h1>
      <p className="muted">Get started with your Drive</p>
      <form
        className="auth-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const password = String(data.get("password"));
          const confirm = String(data.get("confirm"));
          if (password !== confirm) {
            setError("Passwords do not match.");
            return;
          }
          const weak = passwordProblem(password);
          if (weak) {
            setError(weak);
            return;
          }
          setError("");
          setSubmitting(true);
          try {
            // Registers, then signs in with the same credentials.
            await signup(String(data.get("email")).trim(), password, confirm);
            navigate("/drive", { replace: true });
          } catch (err) {
            if (err instanceof AccountCreatedError) {
              navigate("/login", { replace: true, state: { notice: "Account created. Please sign in." } });
              return;
            }
            setError(
              err instanceof HttpError && err.status === 409
                ? "An account with this email already exists. Try signing in instead."
                : err instanceof Error
                  ? err.message
                  : "Sign up failed.",
            );
            setSubmitting(false);
          }
        }}
      >
        <label>
          Email
          <input type="email" name="email" required autoComplete="email" placeholder="you@example.com" />
        </label>
        <label>
          Password
          <input type="password" name="password" required minLength={8} autoComplete="new-password" />
        </label>
        <label>
          Confirm password
          <input type="password" name="confirm" required minLength={8} autoComplete="new-password" />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </>
  );
}
