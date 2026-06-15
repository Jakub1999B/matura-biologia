export interface ParsedFeedback {
  feedback: string;
  missingPoints: string[];
  suggestions: string[];
}

export function parseFeedback(raw: string): ParsedFeedback {
  try {
    const parsed = JSON.parse(raw) as Partial<ParsedFeedback>;
    return {
      feedback: parsed.feedback ?? raw,
      missingPoints: parsed.missingPoints ?? [],
      suggestions: parsed.suggestions ?? [],
    };
  } catch {
    return { feedback: raw, missingPoints: [], suggestions: [] };
  }
}
