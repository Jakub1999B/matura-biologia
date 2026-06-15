import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY!,
});

export interface EvaluationResult {
  score: number;
  maxScore: number;
  feedback: string;
  missingPoints: string[];
  suggestions: string[];
}

export async function evaluateAnswer(
  taskContent: string,
  answerKey: string,
  maxPoints: number,
  studentAnswer: string
): Promise<EvaluationResult> {
  const systemPrompt = `Jesteś egzaminatorem matury z biologii. Oceniasz odpowiedzi uczniów według klucza CKE.
Bądź sprawiedliwy ale wymagający. Przyznaj punkty tylko za poprawne elementy odpowiedzi.
Odpowiedz TYLKO w formacie JSON:
{
  "score": <liczba punktów>,
  "maxScore": <max punktów>,
  "feedback": "<krótkie podsumowanie oceny po polsku>",
  "missingPoints": ["<brakujący element 1>", "<brakujący element 2>"],
  "suggestions": ["<co dopisać 1>", "<co dopisać 2>"]
}`;

  const userPrompt = `ZADANIE:
${taskContent}

KLUCZ CKE (max ${maxPoints} pkt):
${answerKey}

ODPOWIEDŹ UCZNIA:
${studentAnswer}

Oceń odpowiedź według klucza CKE.`;

  const response = await anthropic.messages.create({
    model: process.env.CLAUDE_MODEL || "claude-sonnet-4-20250514",
    max_tokens: 1000,
    system: systemPrompt,
    messages: [
      {
        role: "user",
        content: userPrompt,
      },
    ],
  });

  const text = response.content
    .filter(block => block.type === "text")
    .map(block => block.text)
    .join("");

  const jsonMatch = text.match(/\{[\s\S]*\}/);

  if (!jsonMatch) {
    throw new Error("Claude nie zwrócił poprawnego JSON");
  }

  const parsed = JSON.parse(jsonMatch[0]) as EvaluationResult;
  parsed.maxScore = maxPoints;

  return parsed;
}