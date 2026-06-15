import Link from "next/link";
import { Footer } from "@/components/footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-green-100 bg-white">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <span className="text-lg font-semibold text-primary">
            Matura Biologia
          </span>
          <div className="flex gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm text-primary hover:underline"
            >
              Zaloguj się
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary-light transition"
            >
              Załóż konto
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-2xl text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Sprawdź odpowiedź z matury z biologii
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Wklej swoją odpowiedź, a AI oceni ją według klucza CKE. Dowiedz się,
            ile punktów zdobyłeś i co jeszcze dopisać.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-light transition"
            >
              Zacznij za darmo — 3 sprawdzenia
            </Link>
            <Link
              href="/login"
              className="px-6 py-3 border border-primary text-primary rounded-lg font-medium hover:bg-accent transition"
            >
              Mam już konto
            </Link>
          </div>
          <p className="mt-8 text-sm text-gray-500">
            3 darmowe sprawdzenia · Pakiet 10 sprawdzeń za 29 zł
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
