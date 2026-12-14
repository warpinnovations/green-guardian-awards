"use client";

import { useEffect, useState } from "react";
import { CARD } from "@/app/components/theme";
import AdminHeader from "../AdminHeader";

interface Registration {
  id: string;
  name: string;
  created_at: string;
}

export default function AdminRegistrationPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRegistrations() {
      try {
        const res = await fetch("/api/registration");
        const data = await res.json();

        if (!data.ok) throw new Error(data.error || "Failed to fetch registrations");
        setRegistrations(data.data);
      } catch (err: unknown) {
        if (err instanceof Error) {
          console.error(err);
          setError(err.message);
        } else {
          console.error("Unknown error", err);
          setError("An unknown error occurred");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchRegistrations();
  }, []);

  return (
    <>
      <AdminHeader
        section="registrations"
        title="Registrations"
        aside={
          !loading && !error ? (
            <span className="rounded-full bg-forest/70 px-4 py-1.5 text-sm font-semibold">
              Total: {registrations.length}
            </span>
          ) : null
        }
      />

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-8 sm:py-10">
        <div className={`${CARD} overflow-hidden`}>
          {loading && <p className="p-8 text-center text-ink">Loading registrations…</p>}
          {error && <p role="alert" className="p-8 text-center text-red-600">{error}</p>}

          {!loading && !error && registrations.length === 0 && (
            <p className="p-8 text-center text-ink">No registrations yet.</p>
          )}

          {!loading && registrations.length > 0 && (
            <table className="w-full border-collapse text-left">
              <thead className="bg-cream text-[11px] uppercase tracking-wider text-gold-ink">
                <tr>
                  <th className="px-4 py-4 sm:px-6">Name</th>
                  <th className="px-4 py-4 sm:px-6">Registered At</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((reg) => (
                  <tr key={reg.id} className="border-t border-forest/8 transition-colors hover:bg-cream/40">
                    <td className="px-4 py-4 font-medium wrap-anywhere sm:px-6">{reg.name}</td>
                    <td className="px-4 py-4 text-sm text-ink sm:px-6">
                      {new Date(reg.created_at).toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </>
  );
}
