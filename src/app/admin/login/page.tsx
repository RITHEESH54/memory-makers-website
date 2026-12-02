
"use client";

import Link from "next/link";
import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  ArrowRight
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Login failed. Please try again.");
        return;
      }

      router.push("/admin/enquiries");
      router.refresh();

    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-login-page">

      <div className="login-decoration">
        <div className="login-decoration-ring" />
        <div className="login-decoration-ring second" />

        <div className="login-brand-content">
          <p>THE ART OF CELEBRATION</p>
          <h1>Every detail<br />creates a memory.</h1>
          <span>MEMORY MAKERS</span>
        </div>
      </div>

      <section className="login-form-section">

        <Link href="/" className="login-brand">
          <span>MM</span>
          <div>
            <strong>MEMORY MAKERS</strong>
            <small>ADMINISTRATION</small>
          </div>
        </Link>

        <div className="login-form-content">
          <p className="admin-eyebrow">
            PRIVATE ADMINISTRATION
          </p>

          <h2>Welcome back.</h2>

          <p className="login-description">
            Sign in to manage your experiences,
            enquiries and website content.
          </p>

          <form className="login-form" onSubmit={handleLogin}>

            <label>
              Email address

              <div className="login-input-wrap">
                <Mail size={18} />

                <input
                  type="email"
                  placeholder="Enter your email address"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
            </label>

            <label>
              Password

              <div className="login-input-wrap">
                <LockKeyhole size={18} />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </label>

            {error && (
              <p role="alert" style={{ color: "#b42318", fontSize: "14px" }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={17} />}
            </button>

          </form>

          <p className="login-security-note">
            <LockKeyhole size={14} />
            Authorised administration access only
          </p>
        </div>

        <footer className="login-footer">
          © {new Date().getFullYear()} MEMORY MAKERS
          <span>CRAFTING EXPERIENCES.</span>
        </footer>

      </section>
    </main>
  );
}
