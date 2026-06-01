import { useState } from "react";
import HomePage from "./components/HomePage";
import Quiz from "./components/Quiz";
import QuestionLoader from "./components/QuestionLoader";
import type { Question } from "./types";

type Page = "home" | "quiz" | "custom";
type Difficulty = "easy" | "medium" | "hard";

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [customQuestions, setCustomQuestions] = useState<Question[] | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");

  function startCustomQuiz(questions: Question[]) {
    setCustomQuestions(questions);
    setPage("quiz");
  }

  return (
    <>
      {page === "home" && (
        <HomePage
          difficulty={difficulty}
          onDifficultyChange={setDifficulty}
          onStartNormal={() => {
            setCustomQuestions(null);
            setPage("quiz");
          }}
          onStartCustom={() => setPage("custom")}
        />
      )}

      {page === "quiz" && (
        <Quiz
          customQuestions={customQuestions}
          difficulty={difficulty}
          onBackHome={() => setPage("home")}
        />
      )}

      {page === "custom" && (
        <QuestionLoader
          onLoadQuestions={startCustomQuiz}
          onBackHome={() => setPage("home")}
        />
      )}
    </>
  );
}