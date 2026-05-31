'use client';

import { useState } from 'react';

interface AnswerInputProps {
  onSubmit: (answer: string) => void;
  loading: boolean;
}

export default function AnswerInput({ onSubmit, loading }: AnswerInputProps) {
  const [answer, setAnswer] = useState('');

  const handleSubmit = () => {
    if (!answer.trim() || loading) return;
    onSubmit(answer.trim());
  };

  return (
    <div className="space-y-3">
      <textarea
        className="w-full h-32 p-4 rounded-xl border border-gray-200 bg-white text-gray-800 placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
        placeholder="用你自己的话回答..."
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        disabled={loading}
      />
      <button
        onClick={handleSubmit}
        disabled={!answer.trim() || loading}
        className="w-full py-3 rounded-xl bg-green-600 text-white font-medium hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
      >
        {loading ? '分析中...' : '提交回答'}
      </button>
    </div>
  );
}
