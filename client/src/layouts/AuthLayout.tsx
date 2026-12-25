import { Cloud } from "lucide-react";
import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="auth-shell">
      <div className="auth-hero">
        <div className="auth-brand">
          <Cloud size={28} aria-hidden />
          <span>Drive</span>
        </div>
        <h2>
          A quiet place
          <br />
          for your files.
        </h2>
        <p>Sign in to pick up where you left off. Everything you have uploaded is right where you put it.</p>
      </div>
      <div className="auth-card">
        <Outlet />
      </div>
    </div>
  );
}
