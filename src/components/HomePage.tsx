type Difficulty = "easy" | "medium" | "hard";

type HomePageProps = {
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onStartNormal: () => void;
  onStartCustom: () => void;
};

export default function HomePage({
  difficulty,
  onDifficultyChange,
  onStartNormal,
  onStartCustom,
}: HomePageProps) {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100 px-4 py-10">
      <div className="mx-auto flex min-h-[80vh] max-w-3xl flex-col items-center justify-center text-center">
        <h1 className="mb-4 text-5xl font-extrabold text-gray-900">
          Stirred Exam
        </h1>

        <p className="mb-8 max-w-xl text-lg text-gray-600">
          Choose a difficulty, then start the normal quiz or create your own.
        </p>

        <div className="mb-6 w-full rounded-2xl bg-white p-5 shadow-xl">
          <h2 className="mb-3 text-xl font-bold text-gray-900">
            Select Normal Quiz Difficulty
          </h2>

          <select
            value={difficulty}
            onChange={(e) =>
              onDifficultyChange(e.target.value as Difficulty)
            }
            className="w-full rounded-xl border border-gray-300 px-4 py-3 font-semibold text-gray-800"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <div className="grid w-full gap-4 md:grid-cols-2">
          <button
            onClick={onStartNormal}
            className="rounded-2xl bg-indigo-600 p-6 text-left text-white shadow-xl transition hover:scale-105 hover:bg-indigo-700"
          >
            <h2 className="mb-2 text-2xl font-bold">Normal Quiz</h2>
            <p className="text-indigo-100">
              Start a {difficulty} quiz from the default trivia API.
            </p>
          </button>

          <button
            onClick={onStartCustom}
            className="rounded-2xl bg-purple-600 p-6 text-left text-white shadow-xl transition hover:scale-105 hover:bg-purple-700"
          >
            <h2 className="mb-2 text-2xl font-bold">Custom Quiz</h2>
            <p className="text-purple-100">
              Paste JSON questions or fetch your own API URL.
            </p>
          </button>
        </div>
      </div>
    </main>
  );
}