"use client";

import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    window.location.href = "/dashboard";
  }

  async function handleMagicLink() {
    if (!email) {
      setError("Podaj adres email");
      return;
    }
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setMagicLinkSent(true);
    setLoading(false);
  }

  return (
    <AuthLayout title="Zaloguj się">
      {magicLinkSent ? (
        <div className="p-4 bg-accent rounded-lg text-center">
          <p className="font-medium text-primary">Link wysłany!</p>
          <p className="text-sm text-gray-600 mt-1">
            Sprawdź email i kliknij link, aby się zalogować.
          </p>
        </div>
      ) : (
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-sm font-medium">Hasło</label>
              <Link
                href="/forgot-password"
                className="text-xs text-primary hover:underline"
              >
                Zapomniałeś hasła?
              </Link>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-light transition disabled:opacity-50"
          >
            {loading ? "Logowanie..." : "Zaloguj się"}
          </button>

          <button
            type="button"
            onClick={handleMagicLink}
            disabled={loading}
            className="w-full py-2 border border-primary text-primary rounded-lg font-medium hover:bg-accent transition disabled:opacity-50"
          >
            Wyślij magic link
          </button>
        </form>
      )}

      <p className="text-center text-sm text-gray-500 mt-6">
        Nie masz konta?{" "}
        <Link href="/signup" className="text-primary hover:underline">
          Załóż konto
        </Link>
      </p>
    </AuthLayout>
  );
}

function AuthLayout({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold text-primary">
            Matura Biologia
          </Link>
          <h1 className="text-xl font-semibold mt-4">{title}</h1>
        </div>
        <div className="bg-white p-6 rounded-xl border border-green-100 shadow-sm">
          {children}
        </div>
      </div>
    </div>
  );
}
