import { useEffect, useState } from "react";
import type { Question, ReviewItem, QuizHistoryItem } from "../types";
import { defaultQuestions } from "../data/questions";
import QuestionCard from "./QuestionCard";

type QuizProps = {
  customQuestions: Question[] | null;
  difficulty: "easy" | "medium" | "hard";
  onBackHome: () => void;
};

type TriviaApiQuestion = {
  question: {
    text: string;
  };
  correctAnswer: string;
  incorrectAnswers: string[];
  category: string;
  difficulty: "easy" | "medium" | "hard";
};

function decodeHtml(text: string) {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = text;
  return textarea.value;
}

function getSavedHistory(): QuizHistoryItem[] {
  const savedHistory = localStorage.getItem("stirredExamHistory");
  return savedHistory ? JSON.parse(savedHistory) : [];
}

function getMultiplier(difficulty?: string) {
  if (difficulty === "hard") return 3;
  if (difficulty === "medium") return 2;
  return 1;
}

export default function Quiz({
  customQuestions,
  difficulty,
  onBackHome,
}: QuizProps) {
  const [questions, setQuestions] = useState<Question[]>(
    customQuestions ?? defaultQuestions
  );

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [showFinalScore, setShowFinalScore] = useState(false);
  const [review, setReview] = useState<ReviewItem[]>([]);
  const [history, setHistory] = useState<QuizHistoryItem[]>(getSavedHistory);
  const [timeLeft, setTimeLeft] = useState(60);
  const [loading, setLoading] = useState(!customQuestions);
  const [error, setError] = useState("");

  const [money, setMoney] = useState(500);
  const [bet, setBet] = useState(10);
  const [moneyMessage, setMoneyMessage] = useState("");

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const multiplier = getMultiplier(currentQuestion?.difficulty);

  useEffect(() => {
    if (customQuestions) return;

    async function fetchDefaultQuiz() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `https://the-trivia-api.com/v2/questions?limit=10&difficulties=${difficulty}`
        );

        if (!response.ok) {
          throw new Error("Failed to load default quiz.");
        }

        const data: TriviaApiQuestion[] = await response.json();

        const convertedQuestions: Question[] = data.map((item) => {
          const answers = [
            item.correctAnswer,
            ...item.incorrectAnswers,
          ].sort(() => Math.random() - 0.5);

          return {
            question: decodeHtml(item.question.text),
            answers: answers.map(decodeHtml),
            correctAnswer: decodeHtml(item.correctAnswer),
            category: decodeHtml(item.category ?? "General"),
            difficulty: item.difficulty ?? "easy",
          };
        });

        setQuestions(convertedQuestions);
      } catch (err) {
        console.error(err);
        setError("Could not load API quiz. Fallback questions were loaded.");
        setQuestions(defaultQuestions);
      } finally {
        setLoading(false);
      }
    }

    fetchDefaultQuiz();
 }, [customQuestions, difficulty]);

  useEffect(() => {
    if (showFinalScore || selectedAnswer || loading) return;

    const timer = window.setTimeout(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [timeLeft, selectedAnswer, showFinalScore, loading]);

  function handleAnswerClick(answer: string) {
    if (selectedAnswer !== null) return;
    if (timeLeft === 0) return;
    if (bet <= 0 || bet > money) return;

    setSelectedAnswer(answer);

    const isCorrect = answer === currentQuestion.correctAnswer;
    const category = currentQuestion.category ?? "General";
    const winnings = bet * multiplier;

    setReview((prev) => [
      ...prev,
      {
        question: currentQuestion.question,
        selectedAnswer: answer,
        correctAnswer: currentQuestion.correctAnswer,
        isCorrect,
        category,
      },
    ]);

    if (isCorrect) {
      setScore((prev) => prev + 1);
      setMoney((prev) => prev + winnings);
      setMoneyMessage(`Correct! You won $${winnings}.`);

      setStreak((prev) => {
        const newStreak = prev + 1;
        setBestStreak((best) => Math.max(best, newStreak));
        return newStreak;
      });
    } else {
      setMoney((prev) => Math.max(0, prev - bet));
      setMoneyMessage(`Wrong! You lost $${bet}.`);
      setStreak(0);
    }
  }

  function saveHistory(finalScore: number) {
    const newItem: QuizHistoryItem = {
      date: new Date().toLocaleString(),
      score: finalScore,
      total: questions.length,
      bestStreak,
      money,
    };

    const updatedHistory = [newItem, ...history].slice(0, 5);

    setHistory(updatedHistory);
    localStorage.setItem("stirredExamHistory", JSON.stringify(updatedHistory));
  }

  function handleNextQuestion() {
    const nextIndex = currentQuestionIndex + 1;

    if (nextIndex < questions.length) {
      setCurrentQuestionIndex(nextIndex);
      setSelectedAnswer(null);
      setTimeLeft(60);
      setMoneyMessage("");
      setBet(Math.min(10, money));
    } else {
      saveHistory(score);
      setShowFinalScore(true);
    }
  }

  function restartQuiz() {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setShowFinalScore(false);
    setReview([]);
    setTimeLeft(60);
    setMoney(500);
    setBet(10);
    setMoneyMessage("");
  }

  function getWeaknessReport() {
    const wrongAnswers = review.filter((item) => !item.isCorrect);

    if (wrongAnswers.length === 0) {
      return "Excellent work! You did not show a weak area in this quiz.";
    }

    const categoryCount: Record<string, number> = {};

    wrongAnswers.forEach((item) => {
      categoryCount[item.category] = (categoryCount[item.category] || 0) + 1;
    });

    const weakestCategory = Object.entries(categoryCount).sort(
      (a, b) => b[1] - a[1]
    )[0][0];

    return `Your weakest area was ${weakestCategory}. You should review more questions from this topic.`;
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-indigo-100">
        <h1 className="text-3xl font-bold text-indigo-700">
          Loading Stirred Exam...
        </h1>
      </main>
    );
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

        <h1 className="mb-2 text-center text-4xl font-extrabold text-gray-900">
          Stirred Exam
        </h1>

        {error && (
          <p className="mb-4 rounded-xl bg-yellow-100 p-3 text-center font-semibold text-yellow-700">
            {error}
          </p>
        )}

        {!showFinalScore ? (
          <>
            <div className="mb-4 rounded-2xl bg-indigo-600 p-4 text-center text-white shadow-lg">
              <p className="text-lg font-bold">Score: {score}</p>
              <p className="text-sm">Current Streak: 🔥 {streak}</p>
              <p className="text-sm">Best Streak: ⭐ {bestStreak}</p>
              <p className="mt-2 text-xl font-bold">Time Left: {timeLeft}s</p>
            </div>

            <div className="mb-4 rounded-2xl bg-yellow-100 p-5 shadow">
              <h2 className="mb-2 text-xl font-bold text-yellow-800">
                Quiz Casino
              </h2>

              <p className="font-semibold text-yellow-900">
                Money: ${money}
              </p>

              <p className="text-sm text-yellow-800">
                Difficulty: {currentQuestion.difficulty ?? "easy"} | Reward
                Multiplier: x{multiplier}
              </p>

              <label className="mt-3 block text-sm font-semibold text-yellow-900">
                Your Bet
              </label>

              <input
                type="number"
                min="1"
                max={money}
                value={bet}
                disabled={selectedAnswer !== null || money <= 0}
                onChange={(e) => setBet(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-yellow-300 px-3 py-2 text-gray-900"
              />

              {bet > money && (
                <p className="mt-2 text-sm font-semibold text-red-600">
                  You cannot bet more money than you have.
                </p>
              )}

              {moneyMessage && (
                <p className="mt-3 font-bold text-yellow-900">
                  {moneyMessage}
                </p>
              )}
            </div>

            <div className="mb-4 h-3 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full bg-indigo-600 transition-all"
                style={{ width: `${progress}%` }}
              ></div>
            </div>

            {timeLeft === 0 && !selectedAnswer && (
              <div className="mb-4 rounded-xl bg-red-100 p-4 text-center font-bold text-red-700">
                Time is up! Press Next Question.
                <div>
                  <button
                    onClick={handleNextQuestion}
                    className="mt-3 rounded-xl bg-red-600 px-5 py-2 text-white"
                  >
                    Next Question
                  </button>
                </div>
              </div>
            )}

            <QuestionCard
              question={currentQuestion}
              questionNumber={currentQuestionIndex + 1}
              totalQuestions={questions.length}
              selectedAnswer={selectedAnswer}
              onAnswerClick={handleAnswerClick}
            />

            {selectedAnswer && (
              <div className="mt-4 rounded-xl bg-white p-4 text-center shadow">
                {selectedAnswer === currentQuestion.correctAnswer ? (
                  <p className="font-bold text-green-600">Correct answer!</p>
                ) : (
                  <p className="font-bold text-red-600">
                    Wrong answer. Correct answer:{" "}
                    {currentQuestion.correctAnswer}
                  </p>
                )}

                <button
                  onClick={handleNextQuestion}
                  className="mt-4 rounded-xl bg-gray-900 px-6 py-2 font-semibold text-white hover:bg-gray-700"
                >
                  Next Question
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-6">
            <div className="rounded-2xl bg-white p-8 text-center shadow-xl">
              <h2 className="mb-3 text-3xl font-bold text-gray-900">
                Quiz Complete!
              </h2>

              <p className="mb-2 text-xl text-gray-700">
                Final Score: {score} / {questions.length}
              </p>

              <p className="mb-2 text-xl font-bold text-yellow-600">
                Final Money: ${money}
              </p>

              <p className="mb-4 text-lg font-semibold text-indigo-600">
                Best Streak: ⭐ {bestStreak}
              </p>

              <p className="rounded-xl bg-indigo-100 p-4 font-semibold text-indigo-700">
                {getWeaknessReport()}
              </p>

              <button
                onClick={restartQuiz}
                className="mt-5 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
              >
                Restart Quiz
              </button>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-xl">
              <h3 className="mb-4 text-2xl font-bold text-gray-900">
                Review Your Answers
              </h3>

              <div className="space-y-3">
                {review.map((item, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-gray-200 p-4"
                  >
                    <p className="font-bold text-gray-900">
                      {index + 1}. {item.question}
                    </p>

                    <p
                      className={
                        item.isCorrect ? "text-green-600" : "text-red-600"
                      }
                    >
                      Your answer: {item.selectedAnswer}
                    </p>

                    <p className="text-gray-700">
                      Correct answer: {item.correctAnswer}
                    </p>

                    <p className="text-sm text-gray-500">
                      Category: {item.category}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-xl">
              <h3 className="mb-4 text-2xl font-bold text-gray-900">
                Recent Quiz History
              </h3>

              {history.length === 0 ? (
                <p className="text-gray-500">No history yet.</p>
              ) : (
                <div className="space-y-2">
                  {history.map((item, index) => (
                    <div
                      key={index}
                      className="rounded-xl bg-gray-100 p-3 text-gray-700"
                    >
                      <p className="font-semibold">{item.date}</p>
                      <p>
                        Score: {item.score}/{item.total} | Money: ${item.money}{" "}
                        | Best Streak: {item.bestStreak}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}