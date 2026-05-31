'use client';

import { useState } from 'react';

interface PasteInputProps {
  onSubmit: (content: string) => void;
  loading: boolean;
}

export default function PasteInput({ onSubmit, loading }: PasteInputProps) {
  const [content, setContent] = useState('');

  const handleSubmit = () => {
    if (!content.trim() || loading) return;
    onSubmit(content.trim());
  };

  return (
    <div className="space-y-3">
      <textarea
        className="w-full h-40 p-4 rounded-xl border border-gray-200 bg-white text-gray-800 placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
        placeholder="粘贴你在微信读书上的划线或段落..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        disabled={loading}
      />
      <button
        onClick={handleSubmit}
        disabled={!content.trim() || loading}
        className="w-full py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
      >
        {loading ? '思考中...' : '开始训练'}
      </button>
    </div>
  );
}
