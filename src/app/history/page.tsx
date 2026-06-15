import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { parseFeedback } from "@/lib/feedback";
import { redirect } from "next/navigation";

export default async function HistoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: checks } = await supabase
    .from("checks")
    .select("*, tasks(title)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen">
      <header className="border-b border-green-100 bg-white">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-lg font-semibold text-primary">
            Matura Biologia
          </Link>
          <Link href="/dashboard" className="text-sm text-primary hover:underline">
            ← Panel
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Historia sprawdzeń</h1>

        {!checks || checks.length === 0 ? (
          <p className="text-gray-500">Nie masz jeszcze żadnych sprawdzeń.</p>
        ) : (
          <div className="space-y-4">
            {checks.map((check) => {
              const parsed = parseFeedback(check.feedback);
              return (
                <Link
                  key={check.id}
                  href={`/history/${check.id}`}
                  className="block bg-white border border-green-100 rounded-lg p-4 hover:border-primary hover:shadow-sm transition"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h2 className="font-medium">
                      {(check.tasks as { title: string } | null)?.title ??
                        `Zadanie #${check.task_id}`}
                    </h2>
                    <div className="text-right">
                      <span className="font-bold text-primary">
                        {check.score ?? "?"}/{check.max_score ?? "?"}
                      </span>
                      <p className="text-xs text-gray-400">
                        {new Date(check.created_at).toLocaleDateString("pl-PL", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                    {check.answer}
                  </p>
                  <p className="text-sm text-gray-800 line-clamp-2">
                    {parsed.feedback}
                  </p>
                  {(parsed.missingPoints.length > 0 ||
                    parsed.suggestions.length > 0) && (
                    <p className="text-xs text-primary mt-2">
                      Zobacz szczegóły →
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
