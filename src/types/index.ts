// Database types for Supabase

export interface Question {
  id: number;
  section: string;
  subject: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
  created_at: string;
}

export interface Submission extends Question {
  contributor_name: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface CSVRow {
  Question: string;
  Correct: string;
  Wrong1: string;
  Wrong2: string;
  Wrong3: string;
  Section: string;
  Subject: string;
  Difficulty?: string;
}

export interface TelegramUploadResponse {
  ok: boolean;
  result?: {
    message_id: number;
    photo?: Array<{
      file_id: string;
      file_unique_id: string;
      file_size: number;
      width: number;
      height: number;
    }>;
  };
  error?: string;
}

export type FilterOptions = {
  section: string;
  subject: string;
  difficulty: string;
  search: string;
};

export type ViewMode = 'cards' | 'table';
