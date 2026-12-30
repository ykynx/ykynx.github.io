"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LoaderCircle, Lock } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import { logActivity, recordLoginEvent } from "@/lib/admin";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export default function AdminLoginPage() {
  const router = useRouter();
  const { configured, loading, session } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && session) router.replace("/admin/dashboard");
  }, [loading, session, router]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = getSupabaseBrowserClient();
    if (!client) return;
    setError("");
    if (!email.trim() || !password) {
      setError("Enter your email address and password.");
      return;
    }
    setBusy(true);
    try {
      const { data, error: signInError } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        await recordLoginEvent(email, false, signInError.message);
        setError("Those credentials did not match an owner account.");
        return;
      }
      await recordLoginEvent(email, true, "password");
      if (data.user) {
        await logActivity("auth.login", "admin", data.user.id, "Signed in to the Control Center");
      }
      router.replace("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Sign-in could not be completed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative grid min-h-screen overflow-hidden bg-ink lg:grid-cols-[1.02fr_0.98fr]">
      <section className="relative hidden overflow-hidden border-r border-white/10 bg-[radial-gradient(circle_at_68%_38%,rgba(255,92,53,0.13),transparent_34%),radial-gradient(circle_at_20%_10%,rgba(188,235,255,0.06),transparent_32%)] p-12 lg:flex lg:flex-col lg:justify-between">
        <Link href="/" className="inline-flex items-center gap-3 text-paper">
          <BrandMark className="h-8 w-8" />
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-muted">
            Private control center
          </span>
        </Link>

        <div className="relative z-10 max-w-2xl">
          <p className="eyebrow">Owner access</p>
          <h1 className="display mt-6 text-[clamp(4rem,7vw,7.4rem)] text-paper">
            The control room for your <em className="italic">universe.</em>
          </h1>
          <p className="mt-7 max-w-lg text-[1rem] leading-relaxed text-muted">
            Content, projects, goals, writing, visitor analytics and system health — kept
            private behind Supabase authentication and row-level security.
          </p>
        </div>

        <div className="pointer-events-none absolute -right-40 top-1/2 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full border border-white/10" aria-hidden="true">
          <div className="animate-orbit absolute inset-[8%] rounded-full border border-ember/35">
            <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-ember" />
          </div>
          <div className="animate-orbit-reverse absolute inset-[23%] rounded-full border border-white/15" />
          <div className="absolute inset-[36%] rounded-full bg-[radial-gradient(circle_at_35%_30%,#444b54,#090b0e_70%)]" />
        </div>

        <p className="relative z-10 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-dim">
          Protected by Supabase Auth · Public site on GitHub Pages
        </p>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-[26rem]">
          <div className="flex items-center justify-between lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <BrandMark className="h-7 w-7" />
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-muted">
                Control center
              </span>
            </Link>
            <Link href="/" className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-dim hover:text-paper">
              Back to site
            </Link>
          </div>

          {!configured ? (
            <div className="mt-12 lg:mt-0">
              <p className="eyebrow text-amber">Backend not connected</p>
              <h1 className="display mt-5 text-[clamp(2.8rem,7vw,4rem)] text-paper">
                Connect <em className="italic">Supabase.</em>
              </h1>
              <p className="mt-5 text-sm leading-relaxed text-muted">
                The public site can be built without a backend, but the private Control Center
                needs a Supabase project. No secret key is ever placed in this frontend.
              </p>
              <ol className="mt-7 space-y-4 text-sm leading-relaxed text-paper/75">
                <li className="flex gap-3">
                  <span className="font-mono text-[0.62rem] text-ember">01</span>
                  <span>
                    Create a Supabase project and run{" "}
                    <a
                      href="https://github.com/ykynx/ykynx.github.io/blob/main/supabase/schema.sql"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-ion underline underline-offset-2"
                    >
                      supabase/schema.sql
                    </a>{" "}
                    in the SQL Editor.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-[0.62rem] text-ember">02</span>
                  <span>
                    In Authentication → Users, create the owner account and disable public
                    sign-ups.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-[0.62rem] text-ember">03</span>
                  <span>
                    Add <code className="text-ion">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                    <code className="text-ion">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> as GitHub
                    repository secrets, then rebuild.
                  </span>
                </li>
              </ol>
              <Link href="/" className="btn btn-outline mt-9">
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to the public site
              </Link>
            </div>
          ) : loading ? (
            <div className="flex items-center gap-3 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted">
              <LoaderCircle className="h-4 w-4 animate-spin text-ember" />
              Checking session
            </div>
          ) : (
            <div>
              <p className="eyebrow">Admin</p>
              <h1 className="display mt-5 text-[clamp(3rem,8vw,4.4rem)] text-paper">
                Welcome <em className="italic">back.</em>
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Sign in with the owner account created in Supabase Authentication.
              </p>

              <form onSubmit={onSubmit} className="mt-9 space-y-5" noValidate>
                <div>
                  <label htmlFor="admin-email" className="label">
                    Email address
                  </label>
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    inputMode="email"
                    className="input"
                    placeholder="owner@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    disabled={busy}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="admin-password" className="label">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      className="input pr-12"
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      disabled={busy}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-paper"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <p role="alert" aria-live="assertive" className="min-h-5 text-sm text-danger">
                  {error}
                </p>

                <button type="submit" className="btn btn-ember w-full" disabled={busy}>
                  {busy ? (
                    <>
                      <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                      Signing in
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      Enter control center
                    </>
                  )}
                </button>
              </form>

              <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-dim">
                <span>Owner access only</span>
                <Link href="/" className="transition hover:text-paper">
                  Back to site
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
