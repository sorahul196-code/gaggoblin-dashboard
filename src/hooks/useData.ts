import { useState, useEffect, useCallback } from 'react';
import { questionsApi, submissionsApi } from '@/lib/supabase';
import type { Question, Submission } from '@/types';
import { useAppStore } from '@/store/appStore';

// Hook for fetching questions with pagination and filters
export function useQuestions(options: {
  page?: number;
  limit?: number;
  section?: string;
  subject?: string;
  difficulty?: string;
  search?: string;
} = {}) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const { showToast } = useAppStore();

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const result = await questionsApi.fetchQuestions(options);
      setQuestions(result.data);
      setCount(result.count || 0);
    } catch (error) {
      console.error('Error fetching questions:', error);
      showToast('Failed to load questions', 'error');
    } finally {
      setLoading(false);
    }
  }, [options.page, options.limit, options.section, options.subject, options.difficulty, options.search]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  return { questions, count, loading, refetch: fetchQuestions };
}

// Hook for fetching submissions
export function useSubmissions(status?: string) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useAppStore();

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    try {
      const data = await submissionsApi.fetchSubmissions(status);
      setSubmissions(data);
    } catch (error) {
      console.error('Error fetching submissions:', error);
      showToast('Failed to load submissions', 'error');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  return { submissions, loading, refetch: fetchSubmissions };
}

// Hook for filter options
export function useFilterOptions() {
  const [sections, setSections] = useState<string[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSections = useCallback(async () => {
    try {
      const data = await questionsApi.getSections();
      setSections(data);
    } catch (error) {
      console.error('Error fetching sections:', error);
    }
  }, []);

  const fetchSubjects = useCallback(async (section?: string) => {
    try {
      const data = await questionsApi.getSubjects(section);
      setSubjects(data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchSections();
      await fetchSubjects();
      setLoading(false);
    };
    init();
  }, [fetchSections, fetchSubjects]);

  return { sections, subjects, loading, refetchSubjects: fetchSubjects };
}

// Hook for submission actions
export function useSubmissionActions() {
  const [processing, setProcessing] = useState<number | null>(null);
  const { showToast } = useAppStore();

  const approveSubmission = async (submission: Submission) => {
    setProcessing(submission.id);
    try {
      await submissionsApi.approveSubmission(submission);
      showToast('Question approved and published!', 'success');
      return true;
    } catch (error) {
      console.error('Error approving submission:', error);
      showToast('Failed to approve submission', 'error');
      return false;
    } finally {
      setProcessing(null);
    }
  };

  const rejectSubmission = async (id: number) => {
    setProcessing(id);
    try {
      await submissionsApi.rejectSubmission(id);
      showToast('Submission rejected', 'info');
      return true;
    } catch (error) {
      console.error('Error rejecting submission:', error);
      showToast('Failed to reject submission', 'error');
      return false;
    } finally {
      setProcessing(null);
    }
  };

  const updateSubmission = async (id: number, updates: Partial<Submission>) => {
    setProcessing(id);
    try {
      await submissionsApi.updateSubmission(id, updates);
      showToast('Submission updated', 'success');
      return true;
    } catch (error) {
      console.error('Error updating submission:', error);
      showToast('Failed to update submission', 'error');
      return false;
    } finally {
      setProcessing(null);
    }
  };

  return { approveSubmission, rejectSubmission, updateSubmission, processing };
}

// Hook for question actions
export function useQuestionActions() {
  const [processing, setProcessing] = useState<number | null>(null);
  const { showToast } = useAppStore();

  const updateQuestion = async (id: number, updates: Partial<Question>) => {
    setProcessing(id);
    try {
      await questionsApi.updateQuestion(id, updates);
      showToast('Question updated', 'success');
      return true;
    } catch (error) {
      console.error('Error updating question:', error);
      showToast('Failed to update question', 'error');
      return false;
    } finally {
      setProcessing(null);
    }
  };

  const deleteQuestion = async (id: number) => {
    setProcessing(id);
    try {
      await questionsApi.deleteQuestion(id);
      showToast('Question deleted', 'info');
      return true;
    } catch (error) {
      console.error('Error deleting question:', error);
      showToast('Failed to delete question', 'error');
      return false;
    } finally {
      setProcessing(null);
    }
  };

  return { updateQuestion, deleteQuestion, processing };
}
