"use client";
import { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";

export default function RegistrationPage() {
  const [invitees, setInvitees] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [status, setStatus] = useState<null | "idle" | "saving" | "done" | "already" >("idle");

  useEffect(() => {
    fetch("/files/invitees.json")
      .then((r) => r.json())
      .then((data) => setInvitees(Array.isArray(data) ? data : []))
      .catch(() => setInvitees([]));
  }, []);

  const matches = useMemo(() => {
    if (!query) return [];
    const q = query.toLowerCase();
    return invitees.filter((n) => n.toLowerCase().includes(q)).slice(0, 8);
  }, [query, invitees]);

  async function confirmRegistration(name: string) {
    setStatus("saving");

    try {
      // Check if already registered
      const res = await fetch(`/api/registration?name=${encodeURIComponent(name)}`);
      const existing = await res.json();

      if (existing?.data?.length) {
        // Already registered
        setSelected(name);
        setStatus("already"); // custom status
        return;
      }

      // Proceed to register
      const postRes = await fetch("/api/registration", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const data = await postRes.json();
      if (!data.ok) throw new Error(data.error || "Registration failed");

      setSelected(name);
      setStatus("done");
    } catch (err) {
      console.error(err);
      setStatus("idle");
      alert("Registration failed");
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      if (matches.length > 0) {
        setSelected(matches[0]);
        setQuery(matches[0]);
      } else if (query.trim()) {
        setSelected(query.trim());
      }
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 sm:p-6 max-lg:pt-24 bg-gradient-to-br from-[#052e2b] via-[#063a36] to-[#031f1d]">
      <Header variant="minimal" />
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="p-5 sm:p-8 lg:p-12">
          <h1 className="font-alviona text-3xl lg:text-4xl text-neutral-900 mb-2">Registration</h1>
          <p className="text-sm text-neutral-600 mb-6">Type your name to find your invitation and confirm your attendance.</p>

          <label className="block relative">
            <input
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:shadow-md focus:ring-2 focus:ring-[#8FC73F]/40"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelected(null);
                setStatus("idle");
              }}
              onKeyDown={handleKeyDown}
              placeholder="Type your name..."
              aria-label="Search invitees"
            />

            {matches.length > 0 && !selected && (
              <ul className="absolute left-0 right-0 bg-white border border-t-0 border-neutral-200 rounded-b-xl mt-0 shadow-lg z-20 max-h-48 overflow-auto">
                {matches.map((name) => (
                  <li key={name}>
                    <button
                      className="w-full text-left px-4 py-2 hover:bg-neutral-50"
                      onClick={() => {
                        setQuery(name);
                        setSelected(name);
                      }}
                    >
                      {name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </label>

          <div className="mt-6">
            {selected ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <p className="text-sm text-neutral-500">Selected</p>
                  <p className="text-lg font-semibold text-neutral-900 wrap-anywhere">{selected}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    className="max-w-full wrap-anywhere px-5 py-2 rounded-2xl bg-linear-to-r from-[#D4AF37] to-[#f1d77a] text-neutral-900 font-bold hover:shadow-lg"
                    onClick={() => confirmRegistration(selected)}
                    disabled={status === "saving"}
                  >
                    {status === "saving" ? "Registering..." : `Register as ${selected}`}
                  </button>
                  <button
                    className="px-4 py-2 rounded-2xl border border-neutral-200 text-neutral-700"
                    onClick={() => {
                      setSelected(null);
                      setQuery("");
                      setStatus("idle");
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  className="wrap-anywhere px-5 py-2 rounded-2xl bg-linear-to-r from-[#8FC73F] to-[#b5d443] text-neutral-900 font-bold hover:shadow-lg disabled:opacity-50"
                  onClick={() => confirmRegistration(query)}
                  disabled={!query || status === "saving"}
                >
                  {status === "saving" ? "Registering..." : `Register as ${query || "______"}`}
                </button>
                <p className="text-sm text-neutral-500">Or pick your name from the list above.</p>
              </div>
            )}
          </div>

          <div className="mt-6">
            {status === "done" && selected && (
              <div className="inline-flex flex-col items-center px-4 py-2 bg-green-50 rounded-full shadow-sm">
                <span className="text-green-800 font-semibold text-sm">Registered</span>
                <span className="text-green-700 text-xs">
                  Registered on {new Date().toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            )}

            {status === "already" && selected && (
              <div className="inline-flex flex-col items-center px-4 py-2 bg-yellow-50 rounded-full shadow-sm">
                <span className="text-yellow-800 font-semibold text-sm">Already Registered</span>
                <span className="text-yellow-700 text-xs">
                  Registered on {new Date().toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}