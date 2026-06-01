import type { Question } from "../types";

export const defaultQuestions: Question[] = [
  {
    question: "What does HTML stand for?",
    answers: [
      "Hyper Trainer Marking Language",
      "Hyper Text Markup Language",
      "Hyper Text Marketing Language",
      "High Text Markup Language",
    ],
    correctAnswer: "Hyper Text Markup Language",
    category: "HTML",
    difficulty: "easy",
  },
  {
    question: "Which language is used for styling web pages?",
    answers: ["HTML", "CSS", "Python", "SQL"],
    correctAnswer: "CSS",
    category: "CSS",
    difficulty: "easy",
  },
  {
    question: "Which React hook is used for state?",
    answers: ["useEffect", "useState", "useRouter", "useClass"],
    correctAnswer: "useState",
    category: "React",
    difficulty: "medium",
  },
];