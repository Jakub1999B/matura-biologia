import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { parseFeedback } from "@/lib/feedback";
import { redirect, notFound } from "next/navigation";

export default async function HistoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: check } = await supabase
    .from("checks")
    .select("*, tasks(title, max_points)")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!check) notFound();

  const task = check.tasks as { title: string; max_points: number } | null;
  const parsed = parseFeedback(check.feedback);

  return (
    <div className="min-h-screen">
      <header className="border-b border-green-100 bg-white">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <Link href="/history" className="text-sm text-primary hover:underline">
            ← Historia sprawdzeń
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold">
              {task?.title ?? `Zadanie #${check.task_id}`}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {new Date(check.created_at).toLocaleDateString("pl-PL", {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          <div className="text-3xl font-bold text-primary">
            {check.score ?? "?"}/{check.max_score ?? task?.max_points ?? "?"}
          </div>
        </div>

        <div className="space-y-6">
          <section className="bg-white border border-green-100 rounded-lg p-4">
            <h2 className="text-sm font-semibold text-gray-500 mb-2">
              Twoja odpowiedź
            </h2>
            <p className="text-gray-800 whitespace-pre-wrap">{check.answer}</p>
          </section>

          <section className="bg-white border border-green-100 rounded-lg p-4">
            <h2 className="text-sm font-semibold text-gray-500 mb-2">
              Ocena
            </h2>
            <p className="text-gray-800">{parsed.feedback}</p>
          </section>

          {parsed.missingPoints.length > 0 && (
            <section className="bg-white border border-red-100 rounded-lg p-4">
              <h2 className="text-sm font-semibold text-red-700 mb-2">
                Brakujące elementy
              </h2>
              <ul className="space-y-1">
                {parsed.missingPoints.map((item, i) => (
                  <li key={i} className="text-sm text-gray-700 flex gap-2">
                    <span className="text-red-400">✗</span> {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {parsed.suggestions.length > 0 && (
            <section className="bg-white border border-green-100 rounded-lg p-4">
              <h2 className="text-sm font-semibold text-primary mb-2">
                Co dopisać
              </h2>
              <ul className="space-y-1">
                {parsed.suggestions.map((item, i) => (
                  <li key={i} className="text-sm text-gray-700 flex gap-2">
                    <span className="text-primary">→</span> {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
