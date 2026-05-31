'use client';

interface FeedbackCardProps {
  feedback: string;
  visible: boolean;
}

export default function FeedbackCard({ feedback, visible }: FeedbackCardProps) {
  if (!visible) return null;

  return (
    <div className="p-5 rounded-xl bg-blue-50 border border-blue-200 space-y-2">
      <p className="text-sm text-blue-600 font-medium">教练反馈：</p>
      <p className="text-gray-800 leading-relaxed whitespace-pre-line">{feedback}</p>
    </div>
  );
}
