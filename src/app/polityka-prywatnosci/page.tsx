import Link from "next/link";
import { Footer } from "@/components/footer";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-green-100 bg-white">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <Link href="/" className="text-lg font-semibold text-primary">
            Matura Biologia
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto px-4 py-8 prose prose-green">
        <h1 className="text-2xl font-bold mb-6">Polityka prywatności</h1>

        <section className="space-y-4 text-gray-700 text-sm leading-relaxed">
          <p>
            Niniejsza polityka opisuje, jak aplikacja Matura Biologia przetwarza
            dane osobowe użytkowników (uczniów).
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            1. Administrator danych
          </h2>
          <p>
            Administratorem danych jest właściciel serwisu Matura Biologia.
            Kontakt: kontakt@matura-biologia.pl
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            2. Jakie dane zbieramy
          </h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Adres email (rejestracja i logowanie)</li>
            <li>Treść odpowiedzi ucznia wklejonych do sprawdzenia</li>
            <li>Wyniki ocen AI (punktacja, feedback)</li>
            <li>Dane płatności — przetwarzane przez Stripe (nie przechowujemy numerów kart)</li>
          </ul>

          <h2 className="text-lg font-semibold text-foreground">
            3. Cel przetwarzania
          </h2>
          <p>
            Dane są używane wyłącznie do: utworzenia konta, sprawdzenia odpowiedzi
            przez AI, historii sprawdzeń, obsługi płatności i licznika kredytów.
          </p>

          <h2 className="text-lg font-semibold text-foreground">
            4. Podmioty przetwarzające
          </h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Supabase (hosting bazy danych, region EU)</li>
            <li>Vercel (hosting aplikacji)</li>
            <li>Anthropic (ocena odpowiedzi przez Claude API)</li>
            <li>Stripe (płatności)</li>
          </ul>

          <h2 className="text-lg font-semibold text-foreground">
            5. Prawa użytkownika
          </h2>
          <p>
            Masz prawo do dostępu, sprostowania, usunięcia danych i wycofania
            zgody. Skontaktuj się: kontakt@matura-biologia.pl
          </p>

          <p className="text-xs text-gray-500 pt-4">
            Ostatnia aktualizacja: {new Date().toLocaleDateString("pl-PL")}
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
