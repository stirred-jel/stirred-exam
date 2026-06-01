import { useState } from "react";
import type { Question } from "../types";

type QuestionLoaderProps = {
  onLoadQuestions: (questions: Question[]) => void;
  onBackHome: () => void;
};

function decodeHtml(text: string) {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = text;
  return textarea.value;
}

export default function QuestionLoader({
  onLoadQuestions,
  onBackHome,
}: QuestionLoaderProps) {
  const [jsonText, setJsonText] = useState("");
  const [apiUrl, setApiUrl] = useState("");
  const [error, setError] = useState("");

  function validateQuestions(data: unknown): Question[] {
    if (!Array.isArray(data)) {
      throw new Error("JSON must be an array of questions.");
    }

    data.forEach((item) => {
      if (
        typeof item.question !== "string" ||
        !Array.isArray(item.answers) ||
        typeof item.correctAnswer !== "string"
      ) {
        throw new Error(
          "Each question needs: question, answers, and correctAnswer."
        );
      }
    });

    return data as Question[];
  }

  async function loadFromJson() {
    try {
      setError("");
      const parsed = JSON.parse(jsonText);
      const validQuestions = validateQuestions(parsed);
      onLoadQuestions(validQuestions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON.");
    }
  }

 async function loadFromApi() {
  try {
    setError("");

    const response = await fetch(apiUrl);

    if (!response.ok) {
      throw new Error("Could not fetch questions from API.");
    }

    const data = await response.json();

    // The Trivia API format
    if (Array.isArray(data) && data[0]?.question?.text) {
      const convertedQuestions: Question[] = data.map(
        (item: {
          question: { text: string };
          correctAnswer: string;
          incorrectAnswers: string[];
          category?: string;
          difficulty?: "easy" | "medium" | "hard";
        }) => {
          const answers = [
            item.correctAnswer,
            ...item.incorrectAnswers,
          ].sort(() => Math.random() - 0.5);

          return {
            question: decodeHtml(item.question.text),
            answers: answers.map(decodeHtml),
            correctAnswer: decodeHtml(item.correctAnswer),
            category: item.category ?? "General",
            difficulty: item.difficulty ?? "easy",
          };
        }
      );

      onLoadQuestions(convertedQuestions);
      return;
    }

    // Custom JSON format
    const validQuestions = validateQuestions(data);

    onLoadQuestions(validQuestions);
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "API loading failed."
    );
  }
}

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <button
          onClick={onBackHome}
          className="mb-4 rounded-xl bg-white px-4 py-2 font-semibold text-gray-700 shadow hover:bg-gray-100"
        >
          ← Back Home
        </button>

        <div className="rounded-2xl bg-white p-6 shadow-xl">
          <h1 className="mb-3 text-3xl font-extrabold text-gray-900">
            Create Your Own Quiz
          </h1>

          <p className="mb-5 text-gray-600">
            Paste your own quiz JSON or enter an API URL that returns questions.
          </p>

          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            placeholder={`[
  {
    "question": "What is React?",
    "answers": ["Library", "Database", "OS", "Browser"],
    "correctAnswer": "Library"
  }
]`}
            className="h-48 w-full rounded-xl border border-gray-300 p-3 text-sm"
          />

          <button
            onClick={loadFromJson}
            className="mt-3 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700"
          >
            Start Quiz from JSON
          </button>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-300"></div>
            <span className="text-sm font-semibold text-gray-500">OR</span>
            <div className="h-px flex-1 bg-gray-300"></div>
          </div>

          <input
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            placeholder="Enter your API URL"
            className="w-full rounded-xl border border-gray-300 px-3 py-3 text-sm"
          />

          <button
            onClick={loadFromApi}
            className="mt-3 w-full rounded-xl bg-purple-600 px-4 py-3 font-semibold text-white hover:bg-purple-700"
          >
            Start Quiz from API
          </button>

          {error && (
            <p className="mt-4 rounded-xl bg-red-100 p-3 text-sm font-semibold text-red-600">
              {error}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}