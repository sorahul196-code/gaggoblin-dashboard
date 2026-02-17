import { useState, useEffect } from 'react';
import { 
  Shield, 
  LogOut, 
  Check, 
  X, 
  Edit2, 
  Trash2, 
  Search, 
  Filter,
  ChevronLeft,
  ChevronRight,
  Database,
  Inbox,
  BarChart3,
  BookOpen,
  Save,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { useAppStore } from '@/store/appStore';
import { useQuestions, useSubmissions, useFilterOptions, useSubmissionActions, useQuestionActions } from '@/hooks/useData';
import type { Question, Submission } from '@/types';
import { hasImageInQuestion, extractCaptionFromQuestion } from '@/utils/telegramUpload';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const ITEMS_PER_PAGE = 20;

// Login Component
function AdminLogin({ onLogin }: { onLogin: (password: string) => void }) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Please enter password');
      return;
    }
    onLogin(password);
    if (password !== import.meta.env.VITE_ADMIN_PASSWORD) {
      setError('Invalid password');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl text-slate-100">Admin Access</CardTitle>
          <p className="text-slate-400">Enter your password to continue</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-slate-300">Password</Label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter admin password"
                  className="bg-slate-950 border-slate-700 text-slate-200 placeholder:text-slate-600 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-400"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {error && (
                <p className="text-sm text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </p>
              )}
            </div>
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white"
            >
              <Shield className="w-4 h-4 mr-2" />
              Access Dashboard
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// Edit Question Dialog
function EditQuestionDialog({
  question,
  isOpen,
  onClose,
  onSave
}: {
  question: Question | Submission | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updates: Partial<Question>) => void;
}) {
  const [edited, setEdited] = useState<Partial<Question>>({});

  useEffect(() => {
    if (question) {
      setEdited({ ...question });
    }
  }, [question]);

  if (!question) return null;

  const handleSave = () => {
    onSave(edited);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-slate-900 border-slate-800 text-slate-100">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit2 className="w-5 h-5 text-emerald-500" />
            Edit Question
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">Section</Label>
              <Input
                value={edited.section || ''}
                onChange={(e) => setEdited({ ...edited, section: e.target.value })}
                className="bg-slate-950 border-slate-700 text-slate-200"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Subject</Label>
              <Input
                value={edited.subject || ''}
                onChange={(e) => setEdited({ ...edited, subject: e.target.value })}
                className="bg-slate-950 border-slate-700 text-slate-200"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Difficulty</Label>
              <Select
                value={edited.difficulty || 'Medium'}
                onValueChange={(v) => setEdited({ ...edited, difficulty: v as 'Easy' | 'Medium' | 'Hard' })}
              >
                <SelectTrigger className="bg-slate-950 border-slate-700 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  {DIFFICULTIES.map((d) => (
                    <SelectItem key={d} value={d} className="text-slate-200">{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300">Question</Label>
            <Textarea
              value={edited.question || ''}
              onChange={(e) => setEdited({ ...edited, question: e.target.value })}
              className="bg-slate-950 border-slate-700 text-slate-200 min-h-[100px]"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300">Correct Answer</Label>
            <Input
              value={edited.correct_answer || ''}
              onChange={(e) => setEdited({ ...edited, correct_answer: e.target.value })}
              className="bg-slate-950 border-slate-700 text-slate-200"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300">Wrong Answers (comma-separated)</Label>
            <Input
              value={edited.incorrect_answers?.join(', ') || ''}
              onChange={(e) => setEdited({ 
                ...edited, 
                incorrect_answers: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
              })}
              className="bg-slate-950 border-slate-700 text-slate-200"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="border-slate-700 text-slate-300">
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700 text-white">
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Review Queue Component
function ReviewQueue() {
  const { submissions, loading, refetch } = useSubmissions('pending');
  const { approveSubmission, rejectSubmission, updateSubmission, processing } = useSubmissionActions();
  const [editingSubmission, setEditingSubmission] = useState<Submission | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const handleApprove = async (submission: Submission) => {
    const success = await approveSubmission(submission);
    if (success) refetch();
  };

  const handleReject = async (id: number) => {
    const success = await rejectSubmission(id);
    if (success) refetch();
  };

  const handleEdit = (submission: Submission) => {
    setEditingSubmission(submission);
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = async (updates: Partial<Submission>) => {
    if (editingSubmission) {
      await updateSubmission(editingSubmission.id, updates);
      refetch();
    }
  };

  if (loading) return <LoadingSkeleton type="card" count={3} />;

  if (submissions.length === 0) {
    return (
      <div className="text-center py-12">
        <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
        <p className="text-slate-300">All caught up!</p>
        <p className="text-sm text-slate-500 mt-1">No pending submissions to review</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {submissions.map((submission) => (
        <Card key={submission.id} className="border-slate-800 bg-slate-950">
          <CardContent className="p-4">
            <div className="flex flex-col gap-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="border-slate-700 text-slate-400">
                    <BookOpen className="w-3 h-3 mr-1" />
                    {submission.section}
                  </Badge>
                  <Badge variant="outline" className="border-slate-700 text-slate-400">
                    {submission.subject}
                  </Badge>
                  <Badge 
                    variant="outline" 
                    className={`
                      ${submission.difficulty === 'Easy' && 'border-emerald-500/30 text-emerald-400'}
                      ${submission.difficulty === 'Medium' && 'border-yellow-500/30 text-yellow-400'}
                      ${submission.difficulty === 'Hard' && 'border-rose-500/30 text-rose-400'}
                    `}
                  >
                    <BarChart3 className="w-3 h-3 mr-1" />
                    {submission.difficulty}
                  </Badge>
                  <Badge variant="outline" className="border-slate-700 text-slate-400">
                    <User className="w-3 h-3 mr-1" />
                    {submission.contributor_name}
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(submission)}
                    disabled={processing === submission.id}
                    className="border-slate-700 text-slate-300 hover:bg-slate-800"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleApprove(submission)}
                    disabled={processing === submission.id}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    {processing === submission.id ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleReject(submission.id)}
                    disabled={processing === submission.id}
                    className="bg-rose-600 hover:bg-rose-700"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Question */}
              <div>
                {hasImageInQuestion(submission.question) && (
                  <Badge variant="outline" className="mb-2 border-purple-500/30 text-purple-400">
                    <Eye className="w-3 h-3 mr-1" />
                    Contains Image
                  </Badge>
                )}
                <p className="text-slate-200">
                  {hasImageInQuestion(submission.question) 
                    ? extractCaptionFromQuestion(submission.question) || '[Image Question]'
                    : submission.question
                  }
                </p>
              </div>

              {/* Answers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/30">
                  <p className="text-xs text-emerald-400 mb-1">Correct</p>
                  <p className="text-sm text-slate-200">{submission.correct_answer}</p>
                </div>
                {submission.incorrect_answers.map((answer, idx) => (
                  <div key={idx} className="p-2 rounded bg-rose-500/10 border border-rose-500/30">
                    <p className="text-xs text-rose-400 mb-1">Wrong {idx + 1}</p>
                    <p className="text-sm text-slate-200">{answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      <EditQuestionDialog
        question={editingSubmission}
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onSave={handleSaveEdit}
      />
    </div>
  );
}

// Database Manager Component
function DatabaseManager() {
  const [page, setPage] = useState(1);
  const [section, setSection] = useState('all');
  const [subject, setSubject] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [search, setSearch] = useState('');
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  const { sections, subjects, refetchSubjects } = useFilterOptions();
  const { questions, count, loading, refetch } = useQuestions({
    page,
    limit: ITEMS_PER_PAGE,
    section: section === 'all' ? undefined : section,
    subject: subject === 'all' ? undefined : subject,
    difficulty: difficulty === 'all' ? undefined : difficulty,
    search: search || undefined
  });
  const { updateQuestion, deleteQuestion, processing } = useQuestionActions();

  const totalPages = Math.ceil((count || 0) / ITEMS_PER_PAGE);

  // Refetch subjects when section changes
  useEffect(() => {
    refetchSubjects(section === 'all' ? undefined : section);
    setSubject('all');
    setPage(1);
  }, [section]);

  useEffect(() => {
    setPage(1);
  }, [subject, difficulty, search]);

  const handleEdit = (question: Question) => {
    setEditingQuestion(question);
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = async (updates: Partial<Question>) => {
    if (editingQuestion) {
      await updateQuestion(editingQuestion.id, updates);
      refetch();
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this question?')) {
      await deleteQuestion(id);
      refetch();
    }
  };

  const clearFilters = () => {
    setSection('all');
    setSubject('all');
    setDifficulty('all');
    setSearch('');
    setPage(1);
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card className="border-slate-800 bg-slate-950">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search questions..."
                  className="pl-10 bg-slate-900 border-slate-700 text-slate-200 placeholder:text-slate-600"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={section} onValueChange={setSection}>
                <SelectTrigger className="w-32 bg-slate-900 border-slate-700 text-slate-200">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Section" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="all" className="text-slate-200">All Sections</SelectItem>
                  {sections.map((s) => (
                    <SelectItem key={s} value={s} className="text-slate-200">{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger className="w-32 bg-slate-900 border-slate-700 text-slate-200">
                  <BookOpen className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Subject" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="all" className="text-slate-200">All Subjects</SelectItem>
                  {subjects.map((s) => (
                    <SelectItem key={s} value={s} className="text-slate-200">{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={difficulty} onValueChange={setDifficulty}>
                <SelectTrigger className="w-32 bg-slate-900 border-slate-700 text-slate-200">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Difficulty" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="all" className="text-slate-200">All Levels</SelectItem>
                  {DIFFICULTIES.map((d) => (
                    <SelectItem key={d} value={d} className="text-slate-200">{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                onClick={clearFilters}
                className="border-slate-700 text-slate-400 hover:text-slate-300"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          Showing {questions.length} of {count || 0} questions
        </p>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={viewMode === 'table' ? 'default' : 'outline'}
            onClick={() => setViewMode('table')}
            className={viewMode === 'table' ? 'bg-emerald-600' : 'border-slate-700'}
          >
            <Database className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'cards' ? 'default' : 'outline'}
            onClick={() => setViewMode('cards')}
            className={viewMode === 'cards' ? 'bg-emerald-600' : 'border-slate-700'}
          >
            <BookOpen className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Questions List */}
      {loading ? (
        <LoadingSkeleton type={viewMode} count={5} />
      ) : questions.length === 0 ? (
        <div className="text-center py-12">
          <Database className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No questions found</p>
          <p className="text-sm text-slate-500 mt-1">Try adjusting your filters</p>
        </div>
      ) : viewMode === 'table' ? (
        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full">
            <thead className="bg-slate-950">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400">ID</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400">Section</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400">Subject</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400">Question</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400">Difficulty</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {questions.map((q) => (
                <tr key={q.id} className="bg-slate-900/50 hover:bg-slate-900">
                  <td className="px-4 py-3 text-sm text-slate-500">#{q.id}</td>
                  <td className="px-4 py-3 text-sm text-slate-300">{q.section}</td>
                  <td className="px-4 py-3 text-sm text-slate-300">{q.subject}</td>
                  <td className="px-4 py-3 text-sm text-slate-300 max-w-xs truncate">
                    {hasImageInQuestion(q.question) 
                      ? extractCaptionFromQuestion(q.question) || '[Image]'
                      : q.question
                    }
                  </td>
                  <td className="px-4 py-3">
                    <Badge 
                      variant="outline" 
                      className={`
                        ${q.difficulty === 'Easy' && 'border-emerald-500/30 text-emerald-400'}
                        ${q.difficulty === 'Medium' && 'border-yellow-500/30 text-yellow-400'}
                        ${q.difficulty === 'Hard' && 'border-rose-500/30 text-rose-400'}
                      `}
                    >
                      {q.difficulty}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(q)}
                        disabled={processing === q.id}
                        className="border-slate-700 text-slate-300 hover:bg-slate-800"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(q.id)}
                        disabled={processing === q.id}
                        className="bg-rose-600 hover:bg-rose-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {questions.map((q) => (
            <Card key={q.id} className="border-slate-800 bg-slate-950">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex flex-wrap gap-1">
                    <Badge variant="outline" className="text-xs border-slate-700 text-slate-400">{q.section}</Badge>
                    <Badge variant="outline" className="text-xs border-slate-700 text-slate-400">{q.subject}</Badge>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`
                      text-xs
                      ${q.difficulty === 'Easy' && 'border-emerald-500/30 text-emerald-400'}
                      ${q.difficulty === 'Medium' && 'border-yellow-500/30 text-yellow-400'}
                      ${q.difficulty === 'Hard' && 'border-rose-500/30 text-rose-400'}
                    `}
                  >
                    {q.difficulty}
                  </Badge>
                </div>
                <p className="text-sm text-slate-300 mb-3 line-clamp-2">
                  {hasImageInQuestion(q.question) 
                    ? extractCaptionFromQuestion(q.question) || '[Image Question]'
                    : q.question
                  }
                </p>
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(q)}
                    disabled={processing === q.id}
                    className="border-slate-700 text-slate-300"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(q.id)}
                    disabled={processing === q.id}
                    className="bg-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="border-slate-700 text-slate-300"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-slate-400">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="border-slate-700 text-slate-300"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      <EditQuestionDialog
        question={editingQuestion}
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onSave={handleSaveEdit}
      />
    </div>
  );
}

// Main Admin Dashboard
export function AdminDashboard() {
  const { isAdmin, adminLogin, adminLogout } = useAppStore();
  const [activeTab, setActiveTab] = useState('review');

  if (!isAdmin) {
    return <AdminLogin onLogin={adminLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-100">GagGoblin Control Hub</h1>
                <p className="text-xs text-slate-400">Admin Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                <Shield className="w-3 h-3 mr-1" />
                Admin
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={adminLogout}
                className="border-slate-700 text-slate-300 hover:bg-slate-800"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-slate-900/50 border border-slate-800 max-w-md">
            <TabsTrigger 
              value="review" 
              className="data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400"
            >
              <Inbox className="w-4 h-4 mr-2" />
              Review Queue
            </TabsTrigger>
            <TabsTrigger 
              value="database" 
              className="data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400"
            >
              <Database className="w-4 h-4 mr-2" />
              Database
            </TabsTrigger>
          </TabsList>

          <TabsContent value="review">
            <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-slate-100 flex items-center gap-2">
                  <Inbox className="w-5 h-5 text-purple-500" />
                  Pending Submissions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ReviewQueue />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="database">
            <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-slate-100 flex items-center gap-2">
                  <Database className="w-5 h-5 text-purple-500" />
                  Live Database
                </CardTitle>
              </CardHeader>
              <CardContent>
                <DatabaseManager />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
