import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-green-100 bg-white py-6 mt-auto">
      <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-sm text-gray-500">
        <span>Matura Biologia © {new Date().getFullYear()}</span>
        <div className="flex gap-4">
          <Link href="/polityka-prywatnosci" className="hover:text-primary">
            Polityka prywatności
          </Link>
          <a
            href="mailto:kontakt@matura-biologia.pl"
            className="hover:text-primary"
          >
            Kontakt
          </a>
        </div>
      </div>
    </footer>
  );
}
