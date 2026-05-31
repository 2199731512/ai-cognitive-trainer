'use client';

import { useEffect, useState } from 'react';
import { getLastRecord } from '@/lib/storage';

interface ReviewReminderProps {
  onReview: (content: string) => void;
  visible: boolean;
}

export default function ReviewReminder({ onReview, visible }: ReviewReminderProps) {
  const [record, setRecord] = useState<ReturnType<typeof getLastRecord>>(null);

  useEffect(() => {
    setRecord(getLastRecord());
  }, [visible]);

  if (!record || !visible) return null;

  return (
    <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
      <p className="text-sm text-gray-600 font-medium">学习之前的内容
        
      </p>
      <p className="text-gray-700 text-sm">{record.content.length > 80 ? record.content.slice(0, 80) + '...' : record.content}</p>
      <button
        onClick={() => onReview(record.content)}
        className="w-full py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition"
      >
        复习
      </button>
    </div>
  );
}
