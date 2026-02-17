import Papa from 'papaparse';
import type { CSVRow } from '@/types';

/**
 * Parse CSV file and return array of question objects
 */
export function parseCSV(file: File): Promise<CSVRow[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(new Error(`CSV parsing error: ${results.errors[0].message}`));
        } else {
          resolve(results.data as CSVRow[]);
        }
      },
      error: (error) => {
        reject(error);
      }
    });
  });
}

/**
 * Validate CSV row structure
 */
export function validateCSVRow(row: CSVRow): { valid: boolean; error?: string } {
  const requiredFields = ['Question', 'Correct', 'Wrong1', 'Wrong2', 'Wrong3', 'Section', 'Subject'];
  
  for (const field of requiredFields) {
    if (!row[field as keyof CSVRow] || String(row[field as keyof CSVRow]).trim() === '') {
      return { valid: false, error: `Missing required field: ${field}` };
    }
  }
  
  return { valid: true };
}

/**
 * Convert CSV rows to submission format
 */
export function convertToSubmissions(
  rows: CSVRow[],
  contributorName: string = 'Anonymous'
): Array<{
  section: string;
  subject: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
  contributor_name: string;
  status: 'pending';
}> {
  return rows.map((row) => ({
    section: row.Section.trim(),
    subject: row.Subject.trim(),
    difficulty: (row.Difficulty?.trim() as 'Easy' | 'Medium' | 'Hard') || 'Medium',
    question: row.Question.trim(),
    correct_answer: row.Correct.trim(),
    incorrect_answers: [
      row.Wrong1.trim(),
      row.Wrong2.trim(),
      row.Wrong3.trim()
    ],
    contributor_name: contributorName,
    status: 'pending' as const
  }));
}

/**
 * Generate sample CSV content for download
 */
export function generateSampleCSV(): string {
  const headers = ['Question', 'Correct', 'Wrong1', 'Wrong2', 'Wrong3', 'Section', 'Subject', 'Difficulty'];
  const sampleRow = [
    'What is the capital of France?',
    'Paris',
    'London',
    'Berlin',
    'Madrid',
    'Geography',
    'Europe',
    'Easy'
  ];
  
  return Papa.unparse({
    fields: headers,
    data: [sampleRow]
  });
}

/**
 * Download CSV file
 */
export function downloadCSV(content: string, filename: string = 'sample.csv'): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
