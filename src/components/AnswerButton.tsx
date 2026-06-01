type AnswerButtonProps = {
  answer: string;
  selectedAnswer: string | null;
  correctAnswer: string;
  onClick: (answer: string) => void;
};

export default function AnswerButton({
  answer,
  selectedAnswer,
  correctAnswer,
  onClick,
}: AnswerButtonProps) {
  const isSelected = selectedAnswer === answer;
  const isCorrect = answer === correctAnswer;

  let buttonStyle =
    "bg-white text-gray-800 hover:bg-indigo-100 border-gray-300";

  if (selectedAnswer) {
    if (isCorrect) {
      buttonStyle = "bg-green-500 text-white border-green-600";
    } else if (isSelected && !isCorrect) {
      buttonStyle = "bg-red-500 text-white border-red-600";
    }
  }

  return (
    <button
      onClick={() => onClick(answer)}
      disabled={selectedAnswer !== null}
      className={`w-full rounded-xl border px-4 py-3 text-left font-medium transition ${buttonStyle}`}
    >
      {answer}
    </button>
  );
}