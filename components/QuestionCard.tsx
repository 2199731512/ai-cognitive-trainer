'use client';

interface QuestionCardProps {
  question: string;
  onNewQuestion: () => void;
  loading: boolean;
}

export default function QuestionCard({ question, onNewQuestion, loading }: QuestionCardProps) {
  return (
    <div className="p-5 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
      <p className="text-sm text-amber-600 font-medium">教练问你：</p>
      <p className="text-gray-800 text-lg leading-relaxed">{question}</p>
      <button
        onClick={onNewQuestion}
        disabled={loading}
        className="text-sm text-amber-600 hover:text-amber-800 underline underline-offset-2 disabled:text-gray-400 disabled:no-underline transition"
      >
        {loading ? '生成中...' : '换一个问题'}
      </button>
    </div>
  );
}
