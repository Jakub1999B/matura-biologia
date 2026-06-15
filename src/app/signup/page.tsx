"use client";

import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useState } from "react";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (password.length < 6) {
      setError("Hasło musi mieć co najmniej 6 znaków");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-white p-6 rounded-xl border border-green-100 text-center">
          <p className="font-medium text-primary text-lg mb-2">
            Konto utworzone!
          </p>
          <p className="text-gray-600 text-sm mb-4">
            Sprawdź email, aby potwierdzić rejestrację (jeśli wymagane), lub
            przejdź do panelu.
          </p>
          <Link
            href="/dashboard"
            className="inline-block px-4 py-2 bg-primary text-white rounded-lg"
          >
            Przejdź do panelu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold text-primary">
            Matura Biologia
          </Link>
          <h1 className="text-xl font-semibold mt-4">Załóż konto</h1>
          <p className="text-sm text-gray-500 mt-2">
            3 darmowe sprawdzenia po rejestracji
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-green-100 shadow-sm">
          <form onSubmit={handleSignup} className="space-y-4">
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
              <label className="block text-sm font-medium mb-1">Hasło</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 p-2 rounded">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-light transition disabled:opacity-50"
            >
              {loading ? "Tworzenie..." : "Załóż konto"}
            </button>

            <p className="text-xs text-gray-500 text-center">
              Rejestrując się, akceptujesz{" "}
              <Link href="/polityka-prywatnosci" className="text-primary hover:underline">
                politykę prywatności
              </Link>
              .
            </p>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Masz już konto?{" "}
            <Link href="/login" className="text-primary hover:underline">
              Zaloguj się
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
