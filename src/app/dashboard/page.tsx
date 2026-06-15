import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PaymentBanner } from "./payment-banner";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string }>;
}) {
  const { payment } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: tasks } = await supabase
    .from("tasks")
    .select("id, title, max_points")
    .order("id");

  const { count: checksCount } = await supabase
    .from("checks")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  return (
    <div className="min-h-screen">
      <Header email={user.email} credits={profile?.credits ?? 0} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        {payment === "success" && (
          <PaymentBanner type="success" credits={profile?.credits ?? 0} />
        )}
        {payment === "cancelled" && <PaymentBanner type="cancelled" />}

        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-2">Panel ucznia</h1>
          <p className="text-gray-600">
            Pozostałe sprawdzenia:{" "}
            <span className="font-semibold text-primary">
              {profile?.credits ?? 0}
            </span>
            · Wykonane: {checksCount ?? 0}
          </p>
        </div>

        {(profile?.credits ?? 0) === 0 && (
          <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-amber-800 font-medium mb-2">
              Wykorzystałeś wszystkie sprawdzenia
            </p>
            <p className="text-amber-700 text-sm mb-3">
              Kup pakiet 10 sprawdzeń za 29 zł, aby kontynuować.
            </p>
            <BuyCreditsButton />
          </div>
        )}

        <div className="grid gap-4">
          <h2 className="text-lg font-semibold">Zadania maturalne</h2>
          {tasks?.map((task) => (
            <Link
              key={task.id}
              href={`/check/${task.id}`}
              className="block p-4 bg-white border border-green-100 rounded-lg hover:border-primary hover:shadow-sm transition"
            >
              <div className="flex justify-between items-center">
                <span className="font-medium">{task.title}</span>
                <span className="text-sm text-gray-500">
                  max {task.max_points} pkt
                </span>
              </div>
            </Link>
          ))}
          {(!tasks || tasks.length === 0) && (
            <p className="text-gray-500">
              Brak zadań w bazie. Uruchom seed w Supabase.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

function Header({ email, credits }: { email?: string; credits: number }) {
  return (
    <header className="border-b border-green-100 bg-white">
      <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/dashboard" className="text-lg font-semibold text-primary">
          Matura Biologia
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-500 hidden sm:inline">{email}</span>
          <span className="px-2 py-1 bg-accent text-primary rounded font-medium">
            {credits} sprawdzeń
          </span>
          <Link href="/history" className="text-primary hover:underline">
            Historia
          </Link>
          <form action="/auth/signout" method="post">
            <button type="submit" className="text-gray-500 hover:underline">
              Wyloguj
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}

function BuyCreditsButton() {
  return (
    <form action="/api/checkout" method="POST">
      <button
        type="submit"
        className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-light transition"
      >
        Kup 10 sprawdzeń — 29 zł
      </button>
    </form>
  );
}
