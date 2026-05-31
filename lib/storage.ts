interface TrainingRecord {
  timestamp: number;
  content: string;
  question: string;
  answer: string;
  feedback: string;
}

const STORAGE_KEY = 'ai-cognitive-trainer';

export function saveRecord(record: TrainingRecord) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
}

export function getLastRecord(): TrainingRecord | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function shouldShowReview(): boolean {
  const record = getLastRecord();
  if (!record) return false;
  const hoursSince = (Date.now() - record.timestamp) / (1000 * 60 * 60);
  return hoursSince >= 24;
}

export function clearRecord() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}
