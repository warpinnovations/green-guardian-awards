"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { CARD, CoverBackdrop, GOLD_BUTTON, LeafRing } from "@/app/components/theme";

const FIELD =
  "w-full rounded-xl border border-forest/15 bg-white py-3 pl-11 text-forest outline-none transition focus:border-gold focus:ring-4 focus:ring-gold/25";
const FIELD_ICON = "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-forest/40";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        setError("Wrong email or password.");
        setSubmitting(false);
        return;
      }

      router.push("/admin/submissions");
    } catch {
      setError("Could not reach the server. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-forest px-4 py-10">
      <CoverBackdrop priority />
      <LeafRing className="-bottom-[360px] -left-[360px] w-[720px] opacity-[0.1]" />
      <LeafRing className="-top-[360px] -right-[360px] w-[720px] rotate-180 opacity-[0.1]" />

      <div className={`${CARD} animate-fade-up relative w-full max-w-md px-6 py-9 sm:px-10`}>
        <div className="text-center">
          <Image src="/theme/mark.png" alt="" width={38} height={64} priority className="mx-auto h-16 w-auto" />
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-ink">
            Green Guardian Awards
          </p>
          <h1 className="font-alviona mt-2 text-3xl text-forest">Admin sign in</h1>
        </div>

        <form onSubmit={submit} className="mt-7">
          <label htmlFor="admin-email" className="text-sm font-semibold text-ink">Email</label>
          <div className="relative mt-2 mb-4">
            <Mail size={18} aria-hidden="true" className={FIELD_ICON} />
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${FIELD} pr-4`}
            />
          </div>

          <label htmlFor="admin-password" className="text-sm font-semibold text-ink">Password</label>
          <div className="relative mt-2">
            <Lock size={18} aria-hidden="true" className={FIELD_ICON} />
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${FIELD} pr-12 [&::-ms-reveal]:hidden`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-controls="admin-password"
              className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-r-xl text-forest/50 hover:text-forest focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`${GOLD_BUTTON} mt-6 flex w-full items-center justify-center gap-2 py-3.5 disabled:cursor-wait disabled:opacity-70`}
          >
            {submitting && <Loader2 size={18} aria-hidden="true" className="animate-spin" />}
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <Link
          href="/"
          className="mt-6 flex items-center justify-center gap-2 text-sm text-ink transition hover:text-forest"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back to website
        </Link>
      </div>
    </main>
  );
}
