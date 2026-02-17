import { useState, useRef } from 'react';
import { 
  Send, 
  Upload, 
  Download, 
  FileSpreadsheet, 
  History,
  Check,
  Clock,
  User,
  BookOpen,
  BarChart3,
  HelpCircle,
  AlertCircle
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
import { ScrollArea } from '@/components/ui/scroll-area';
import { ImageUploader } from '@/components/ImageUploader';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { parseCSV, validateCSVRow, convertToSubmissions, generateSampleCSV, downloadCSV } from '@/utils/csvHandler';
import { formatImageQuestion } from '@/utils/telegramUpload';
import { submissionsApi } from '@/lib/supabase';
import { useAppStore } from '@/store/appStore';
import type { CSVRow } from '@/types';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export function ContributorPage() {
  const { showToast, addLocalSubmission, localSubmissions } = useAppStore();
  const [activeTab, setActiveTab] = useState('manual');
  
  // Form state
  const [contributorName, setContributorName] = useState('');
  const [section, setSection] = useState('');
  const [subject, setSubject] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [question, setQuestion] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [wrongAnswers, setWrongAnswers] = useState(['', '', '']);
  const [imageFileId, setImageFileId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // CSV state
  const [csvData, setCsvData] = useState<CSVRow[]>([]);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const handleWrongAnswerChange = (index: number, value: string) => {
    const newWrongAnswers = [...wrongAnswers];
    newWrongAnswers[index] = value;
    setWrongAnswers(newWrongAnswers);
  };

  const handleImageUploaded = (fileId: string) => {
    setImageFileId(fileId);
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!section || !subject || !question || !correctAnswer || wrongAnswers.some(w => !w)) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      // Format question with image if uploaded
      const finalQuestion = imageFileId 
        ? formatImageQuestion(imageFileId, question)
        : question;

      const submission = await submissionsApi.createSubmission({
        section,
        subject,
        difficulty: difficulty as 'Easy' | 'Medium' | 'Hard',
        question: finalQuestion,
        correct_answer: correctAnswer,
        incorrect_answers: wrongAnswers,
        contributor_name: contributorName || 'Anonymous',
        status: 'pending'
      });

      addLocalSubmission(submission);
      showToast('Question submitted for review!', 'success');
      
      // Reset form
      setSection('');
      setSubject('');
      setDifficulty('Medium');
      setQuestion('');
      setCorrectAnswer('');
      setWrongAnswers(['', '', '']);
      setImageFileId(null);
    } catch (error) {
      showToast('Failed to submit question', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCSVUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    setCsvErrors([]);

    try {
      const data = await parseCSV(file);
      
      // Validate each row
      const errors: string[] = [];
      data.forEach((row, index) => {
        const validation = validateCSVRow(row);
        if (!validation.valid) {
          errors.push(`Row ${index + 1}: ${validation.error}`);
        }
      });

      if (errors.length > 0) {
        setCsvErrors(errors);
        showToast('CSV has validation errors', 'error');
      } else {
        setCsvData(data);
        showToast(`Loaded ${data.length} questions from CSV`, 'success');
      }
    } catch (error) {
      showToast('Failed to parse CSV file', 'error');
    } finally {
      setIsParsing(false);
    }
  };

  const handleCSVSubmit = async () => {
    if (csvData.length === 0) {
      showToast('No CSV data to submit', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const submissions = convertToSubmissions(csvData, contributorName || 'Anonymous');
      const result = await submissionsApi.createBulkSubmissions(submissions);
      
      result.forEach(sub => addLocalSubmission(sub));
      showToast(`${result.length} questions submitted for review!`, 'success');
      
      // Reset CSV
      setCsvData([]);
      if (csvInputRef.current) {
        csvInputRef.current.value = '';
      }
    } catch (error) {
      showToast('Failed to submit CSV questions', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const downloadSample = () => {
    const csv = generateSampleCSV();
    downloadCSV(csv, 'sample_questions.csv');
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg">
                <HelpCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-100">GagGoblin Control Hub</h1>
                <p className="text-xs text-slate-400">Contributor Portal</p>
              </div>
            </div>
            <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
              <User className="w-3 h-3 mr-1" />
              Contributor
            </Badge>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-slate-900/50 border border-slate-800">
            <TabsTrigger value="manual" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
              <Send className="w-4 h-4 mr-2" />
              Manual Entry
            </TabsTrigger>
            <TabsTrigger value="csv" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              CSV Import
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
              <History className="w-4 h-4 mr-2" />
              My Submissions
            </TabsTrigger>
          </TabsList>

          {/* Manual Entry Tab */}
          <TabsContent value="manual">
            <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-slate-100 flex items-center gap-2">
                  <Send className="w-5 h-5 text-emerald-500" />
                  Submit New Question
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleManualSubmit} className="space-y-6">
                  {/* Contributor Name */}
                  <div className="space-y-2">
                    <Label className="text-slate-300">Your Name (Optional)</Label>
                    <Input
                      value={contributorName}
                      onChange={(e) => setContributorName(e.target.value)}
                      placeholder="Anonymous"
                      className="bg-slate-950 border-slate-700 text-slate-200 placeholder:text-slate-600"
                    />
                  </div>

                  {/* Section, Subject, Difficulty */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-slate-300">Section *</Label>
                      <Input
                        value={section}
                        onChange={(e) => setSection(e.target.value)}
                        placeholder="e.g., History"
                        className="bg-slate-950 border-slate-700 text-slate-200 placeholder:text-slate-600"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-slate-300">Subject *</Label>
                      <Input
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="e.g., Modern India"
                        className="bg-slate-950 border-slate-700 text-slate-200 placeholder:text-slate-600"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-slate-300">Difficulty *</Label>
                      <Select value={difficulty} onValueChange={setDifficulty}>
                        <SelectTrigger className="bg-slate-950 border-slate-700 text-slate-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-slate-700">
                          {DIFFICULTIES.map((d) => (
                            <SelectItem key={d} value={d} className="text-slate-200">
                              {d}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Image Upload */}
                  <div className="space-y-2">
                    <Label className="text-slate-300">Question Image (Optional)</Label>
                    <ImageUploader 
                      onImageUploaded={handleImageUploaded}
                      caption={question}
                    />
                    <p className="text-xs text-slate-500">
                      Upload an image to include with your question. The image will be sent to Telegram and formatted automatically.
                    </p>
                  </div>

                  {/* Question */}
                  <div className="space-y-2">
                    <Label className="text-slate-300">Question *</Label>
                    <Textarea
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Enter your question here..."
                      className="bg-slate-950 border-slate-700 text-slate-200 placeholder:text-slate-600 min-h-[100px]"
                      required
                    />
                  </div>

                  {/* Correct Answer */}
                  <div className="space-y-2">
                    <Label className="text-slate-300">Correct Answer *</Label>
                    <Input
                      value={correctAnswer}
                      onChange={(e) => setCorrectAnswer(e.target.value)}
                      placeholder="Enter the correct answer"
                      className="bg-slate-950 border-slate-700 text-slate-200 placeholder:text-slate-600"
                      required
                    />
                  </div>

                  {/* Wrong Answers */}
                  <div className="space-y-2">
                    <Label className="text-slate-300">Wrong Options *</Label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {wrongAnswers.map((answer, index) => (
                        <Input
                          key={index}
                          value={answer}
                          onChange={(e) => handleWrongAnswerChange(index, e.target.value)}
                          placeholder={`Wrong option ${index + 1}`}
                          className="bg-slate-950 border-slate-700 text-slate-200 placeholder:text-slate-600"
                          required
                        />
                      ))}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Submit for Review
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* CSV Import Tab */}
          <TabsContent value="csv">
            <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-slate-100 flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-500" />
                  Bulk CSV Import
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Download Sample */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="flex items-center gap-3">
                    <Download className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="text-sm font-medium text-slate-300">Need a template?</p>
                      <p className="text-xs text-slate-500">Download a sample CSV file</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={downloadSample}
                    className="border-slate-700 text-slate-300 hover:bg-slate-800"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Sample CSV
                  </Button>
                </div>

                {/* CSV Upload */}
                <div className="space-y-2">
                  <Label className="text-slate-300">Upload CSV File</Label>
                  <div className="flex gap-3">
                    <Input
                      ref={csvInputRef}
                      type="file"
                      accept=".csv"
                      onChange={handleCSVUpload}
                      className="bg-slate-950 border-slate-700 text-slate-200 file:text-slate-400"
                    />
                  </div>
                  <p className="text-xs text-slate-500">
                    CSV format: Question, Correct, Wrong1, Wrong2, Wrong3, Section, Subject, Difficulty
                  </p>
                </div>

                {/* Errors */}
                {csvErrors.length > 0 && (
                  <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="w-5 h-5 text-rose-400" />
                      <p className="text-sm font-medium text-rose-400">Validation Errors</p>
                    </div>
                    <ul className="space-y-1">
                      {csvErrors.map((error, index) => (
                        <li key={index} className="text-xs text-rose-300">{error}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Preview */}
                {csvData.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-300">
                        Preview ({csvData.length} questions)
                      </p>
                      <Button
                        onClick={handleCSVSubmit}
                        disabled={isSubmitting}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 mr-2" />
                            Submit All
                          </>
                        )}
                      </Button>
                    </div>
                    
                    <ScrollArea className="h-64 rounded-lg border border-slate-800">
                      <div className="p-4 space-y-2">
                        {csvData.map((row, index) => (
                          <div
                            key={index}
                            className="p-3 rounded bg-slate-950 border border-slate-800"
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline" className="text-xs border-slate-700 text-slate-400">
                                {row.Section}
                              </Badge>
                              <Badge variant="outline" className="text-xs border-slate-700 text-slate-400">
                                {row.Subject}
                              </Badge>
                            </div>
                            <p className="text-sm text-slate-300 line-clamp-2">{row.Question}</p>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                )}

                {isParsing && <LoadingSkeleton type="row" count={3} />}
              </CardContent>
            </Card>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-slate-100 flex items-center gap-2">
                  <History className="w-5 h-5 text-emerald-500" />
                  Your Submission History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {localSubmissions.length === 0 ? (
                  <div className="text-center py-12">
                    <Clock className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-400">No submissions yet</p>
                    <p className="text-sm text-slate-500 mt-1">
                      Your submitted questions will appear here
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {localSubmissions.map((sub) => (
                      <div
                        key={sub.id}
                        className="p-4 rounded-lg bg-slate-950 border border-slate-800"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline" className="border-slate-700 text-slate-400">
                                <BookOpen className="w-3 h-3 mr-1" />
                                {sub.section}
                              </Badge>
                              <Badge variant="outline" className="border-slate-700 text-slate-400">
                                {sub.subject}
                              </Badge>
                              <Badge 
                                variant="outline" 
                                className={`
                                  ${sub.difficulty === 'Easy' && 'border-emerald-500/30 text-emerald-400'}
                                  ${sub.difficulty === 'Medium' && 'border-yellow-500/30 text-yellow-400'}
                                  ${sub.difficulty === 'Hard' && 'border-rose-500/30 text-rose-400'}
                                `}
                              >
                                <BarChart3 className="w-3 h-3 mr-1" />
                                {sub.difficulty}
                              </Badge>
                            </div>
                            <p className="text-sm text-slate-300 line-clamp-2">{sub.question}</p>
                          </div>
                          {/* <Badge 
                            className={`
                              ${sub.status === 'pending' && 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'}
                              ${sub.status === 'approved' && 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'}
                              ${sub.status === 'rejected' && 'bg-rose-500/20 text-rose-400 border-rose-500/30'}
                            `}
                          >
                            {sub.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                            {sub.status === 'approved' && <Check className="w-3 h-3 mr-1" />}
                            {sub.status === 'rejected' && <AlertCircle className="w-3 h-3 mr-1" />}
                            {sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}
                          </Badge> */}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
