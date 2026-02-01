
export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  category: 'HTML' | 'CSS' | 'JS';
}

export type AppState = 'LANDING' | 'QUIZ' | 'RESULT' | 'CERTIFICATE' | 'VERIFY' | 'VERIFY_PORTAL';

export interface WrongAnswer {
  question: string;
  userAnswer: string;
  correctAnswer: string;
}

export interface QuizResults {
  score: number;
  totalQuestions: number;
  passed: boolean;
  userName: string;
  date: string;
  certId?: string; // Optional field for shared certificates
  wrongAnswers?: WrongAnswer[];
}

export interface UserApproval {
  id: string;
  name: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: number;
}
