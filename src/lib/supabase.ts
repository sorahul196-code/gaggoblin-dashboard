import { createClient } from '@supabase/supabase-js';
import type { Question, Submission } from '@/types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Questions table operations
export const questionsApi = {
  // Fetch questions with pagination and filters
  async fetchQuestions(options: {
    page?: number;
    limit?: number;
    section?: string;
    subject?: string;
    difficulty?: string;
    search?: string;
  } = {}) {
    const { page = 1, limit = 20, section, subject, difficulty, search } = options;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from('questions')
      .select('*', { count: 'exact' });

    if (section && section !== 'all') {
      query = query.eq('section', section);
    }
    if (subject && subject !== 'all') {
      query = query.eq('subject', subject);
    }
    if (difficulty && difficulty !== 'all') {
      query = query.eq('difficulty', difficulty);
    }
    if (search) {
      query = query.ilike('question', `%${search}%`);
    }

    const { data, error, count } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw error;
    return { data: data as Question[], count };
  },

  // Update a question
  async updateQuestion(id: number, updates: Partial<Question>) {
    const { data, error } = await supabase
      .from('questions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Question;
  },

  // Delete a question
  async deleteQuestion(id: number) {
    const { error } = await supabase
      .from('questions')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Get unique sections
  async getSections() {
    const { data, error } = await supabase
      .from('questions')
      .select('section')
      .not('section', 'is', null);

    if (error) throw error;
    const sections = [...new Set(data?.map(d => d.section))].filter(Boolean);
    return sections as string[];
  },

  // Get unique subjects for a section
  async getSubjects(section?: string) {
    let query = supabase.from('questions').select('subject');
    
    if (section && section !== 'all') {
      query = query.eq('section', section);
    }

    const { data, error } = await query.not('subject', 'is', null);
    if (error) throw error;
    const subjects = [...new Set(data?.map(d => d.subject))].filter(Boolean);
    return subjects as string[];
  }
};

// Submissions table operations
export const submissionsApi = {
  // Fetch all submissions with status filter
  async fetchSubmissions(status?: string) {
    let query = supabase.from('submissions').select('*');
    
    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data as Submission[];
  },

  // Create new submission
  async createSubmission(submission: Omit<Submission, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('submissions')
      .insert(submission)
      .select()
      .single();

    if (error) throw error;
    return data as Submission;
  },

  // Create multiple submissions (bulk import)
  async createBulkSubmissions(submissions: Omit<Submission, 'id' | 'created_at'>[]) {
    const { data, error } = await supabase
      .from('submissions')
      .insert(submissions)
      .select();

    if (error) throw error;
    return data as Submission[];
  },

  // Update submission
  async updateSubmission(id: number, updates: Partial<Submission>) {
    const { data, error } = await supabase
      .from('submissions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Submission;
  },

  // Approve submission - move to questions and delete from submissions
  async approveSubmission(submission: Submission) {
    const { id, contributor_name, status, ...questionData } = submission;
    
    // Insert into questions
    const { data: question, error: insertError } = await supabase
      .from('questions')
      .insert(questionData)
      .select()
      .single();

    if (insertError) throw insertError;

    // Delete from submissions
    const { error: deleteError } = await supabase
      .from('submissions')
      .delete()
      .eq('id', id);

    if (deleteError) throw deleteError;

    return question as Question;
  },

  // Reject submission - delete from submissions
  async rejectSubmission(id: number) {
    const { error } = await supabase
      .from('submissions')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
};
