import type { Question } from "../types";
import AnswerButton from "./AnswerButton";

type QuestionCardProps = {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  selectedAnswer: string | null;
  onAnswerClick: (answer: string) => void;
};

export default function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  onAnswerClick,
}: QuestionCardProps) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-xl">
      <p className="mb-2 text-sm font-semibold text-indigo-600">
        Question {questionNumber} of {totalQuestions}
      </p>

      <h2 className="mb-6 text-2xl font-bold text-gray-900">
        {question.question}
      </h2>

      <div className="space-y-3">
        {question.answers.map((answer) => (
          <AnswerButton
            key={answer}
            answer={answer}
            selectedAnswer={selectedAnswer}
            correctAnswer={question.correctAnswer}
            onClick={onAnswerClick}
          />
        ))}
      </div>
    </div>
  );
}