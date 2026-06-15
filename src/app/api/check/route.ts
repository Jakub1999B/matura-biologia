import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { evaluateAnswer } from "@/lib/claude";
import { createServiceClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { taskId, answer } = body as { taskId: number; answer: string };

  if (!taskId || !answer?.trim()) {
    return NextResponse.json(
      { error: "Brak zadania lub odpowiedzi" },
      { status: 400 }
    );
  }

  if (answer.length > 5000) {
    return NextResponse.json(
      { error: "Odpowiedź za długa (max 5000 znaków)" },
      { status: 400 }
    );
  }

  const admin = createServiceClient();

  const { data: hasCredit } = await admin.rpc("use_credit", {
    user_uuid: user.id,
  });

  if (!hasCredit) {
    return NextResponse.json(
      { error: "Brak dostępnych sprawdzeń" },
      { status: 402 }
    );
  }

  const { data: task, error: taskError } = await admin
    .from("tasks")
    .select("*")
    .eq("id", taskId)
    .single();

  if (taskError || !task) {
    await admin.rpc("add_credits", { user_uuid: user.id, amount: 1 });
    return NextResponse.json({ error: "Zadanie nie istnieje" }, { status: 404 });
  }

  try {
    const result = await evaluateAnswer(
      task.content,
      task.answer_key,
      task.max_points,
      answer
    );

    const feedbackText = JSON.stringify({
      feedback: result.feedback,
      missingPoints: result.missingPoints,
      suggestions: result.suggestions,
    });

    await admin.from("checks").insert({
      user_id: user.id,
      task_id: taskId,
      answer: answer,
      score: result.score,
      max_score: result.maxScore,
      feedback: feedbackText,
    });

    return NextResponse.json({ result });
  } catch (err) {
    await admin.rpc("add_credits", { user_uuid: user.id, amount: 1 });
    console.error("Claude API error:", err);
    return NextResponse.json(
      { error: "Błąd oceny odpowiedzi. Sprawdzenie nie zostało pobrane." },
      { status: 500 }
    );
  }
}
