"use client";

import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

interface Task {
  id: number;
  title: string;
  content: string;
  max_points: number;
}

interface CheckResult {
  score: number;
  maxScore: number;
  feedback: string;
  missingPoints: string[];
  suggestions: string[];
}

export default function CheckPage() {
  const params = useParams();
  const taskId = params.id as string;

  const [task, setTask] = useState<Task | null>(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [noCredits, setNoCredits] = useState(false);

  useEffect(() => {
    async function loadTask() {
      const supabase = createClient();
      const { data } = await supabase
        .from("tasks")
        .select("id, title, content, max_points")
        .eq("id", taskId)
        .single();
      if (data) setTask(data);
    }
    loadTask();
  }, [taskId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!answer.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setNoCredits(false);

    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId: Number(taskId), answer: answer.trim() }),
      });

      const data = await res.json();

      if (res.status === 402) {
        setNoCredits(true);
        return;
      }

      if (!res.ok) {
        setError(data.error || "Wystąpił błąd");
        return;
      }

      setResult(data.result);
    } catch {
      setError("Nie można połączyć z serwerem");
    } finally {
      setLoading(false);
    }
  }

  if (!task) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Ładowanie zadania...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-green-100 bg-white">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <Link
            href="/dashboard"
            className="text-sm text-primary hover:underline"
          >
            ← Wróć do listy zadań
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-2">{task.title}</h1>
        <p className="text-sm text-gray-500 mb-6">
          Max {task.max_points} punktów
        </p>

        <div className="bg-white border border-green-100 rounded-lg p-4 mb-6">
          <h2 className="text-sm font-semibold text-gray-500 mb-2">
            Treść zadania
          </h2>
          <p className="text-gray-800 whitespace-pre-wrap">{task.content}</p>
        </div>

        {noCredits && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-amber-800 font-medium mb-2">
              Brak dostępnych sprawdzeń
            </p>
            <form action="/api/checkout" method="POST">
              <button
                type="submit"
                className="px-4 py-2 bg-primary text-white rounded-lg text-sm"
              >
                Kup 10 sprawdzeń — 29 zł
              </button>
            </form>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Twoja odpowiedź
            </label>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={8}
              maxLength={5000}
              placeholder="Wklej lub wpisz swoją odpowiedź..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 resize-y"
              disabled={loading}
            />
            <p className="text-xs text-gray-400 mt-1">
              {answer.length}/5000 znaków
            </p>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-2 rounded">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !answer.trim()}
            className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-light transition disabled:opacity-50"
          >
            {loading ? "Sprawdzam odpowiedź..." : "Sprawdź odpowiedź"}
          </button>
        </form>

        {result && (
          <div className="mt-8 bg-white border border-green-100 rounded-lg p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="text-3xl font-bold text-primary">
                {result.score}/{result.maxScore}
              </div>
              <div className="text-sm text-gray-500">punktów</div>
            </div>

            <p className="text-gray-800 mb-4">{result.feedback}</p>

            {result.missingPoints.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-red-700 mb-2">
                  Brakujące elementy
                </h3>
                <ul className="space-y-1">
                  {result.missingPoints.map((item, i) => (
                    <li key={i} className="text-sm text-gray-700 flex gap-2">
                      <span className="text-red-400">✗</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.suggestions.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-primary mb-2">
                  Co dopisać
                </h3>
                <ul className="space-y-1">
                  {result.suggestions.map((item, i) => (
                    <li key={i} className="text-sm text-gray-700 flex gap-2">
                      <span className="text-primary">→</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
