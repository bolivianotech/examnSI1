
export type QuestionType = 'multiple-choice' | 'development' | 'matching';

export interface Choice {
  id: string;
  text: string;
}

export interface MatchingPair {
  id: string;
  concept: string;
  definition: string;
}

export interface Question {
  id: number;
  type: QuestionType;
  section: string;
  text: string;
  points: number;
  choices?: Choice[];
  correctAnswer?: string;
  matchingPairs?: MatchingPair[];
  placeholder?: string;
}

export interface StudentInfo {
  nombre: string;
  email: string;
  ci: string;
}

export interface ExamResult {
  student: StudentInfo;
  score: number;
  answers: Record<number, any>;
  timestamp: string;
}
