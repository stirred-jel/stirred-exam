export type Question = {
  question: string;
  answers: string[];
  correctAnswer: string;
  category?: string;
  difficulty?: "easy" | "medium" | "hard";
};

export type ReviewItem = {
  question: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  category: string;
};

export type QuizHistoryItem = {
  date: string;
  score: number;
  total: number;
  bestStreak: number;
  money: number;
};