"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      setError("Wrong email or password.");
      return;
    }

    router.push("/admin/submissions");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0A2724] px-4" >
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl bg-white/10 border border-white/20 p-6" >
        <h1 className="text-white text-xl font-semibold mb-4" > Admin Login </h1>

        <label htmlFor="admin-email" className="text-white/80 text-sm">Email</label>
        <input
          id="admin-email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-2 mb-4 w-full rounded-lg bg-white/10 border border-white/20 p-2 text-white focus:outline-none focus:ring-2 focus:ring-white"
        />

        <label htmlFor="admin-password" className="text-white/80 text-sm">Password</label>
        <div className="relative mt-2">
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg bg-white/10 border border-white/20 p-2 pr-11 text-white focus:outline-none focus:ring-2 focus:ring-white [&::-ms-reveal]:hidden"
          />
          <button
            type="button"
            onClick={() => setShowPassword((shown) => !shown)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-controls="admin-password"
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-white/70 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>

        {error && <p className="text-red-200 text-sm mt-3" > {error} </p>}

        <button
          type="submit"
          className="mt-5 w-full rounded-xl bg-[#D4AF37] py-2 font-semibold text-black hover:opacity-90"
        >
          Enter Admin
        </button>
      </form>
    </div>
  );
}
