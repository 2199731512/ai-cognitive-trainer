'use client';

import { useState, useCallback } from 'react';
import PasteInput from '@/components/PasteInput';
import ChatView from '@/components/ChatView';
import ReviewReminder from '@/components/ReviewReminder';

export default function Home() {
  const [content, setContent] = useState('');
  const [question, setQuestion] = useState('');
  const [view, setView] = useState<'paste' | 'chat'>('paste');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [transitioning, setTransitioning] = useState(false);

  const handleSubmit = useCallback(async (text: string) => {
    setContent(text);
    setError('');
    setLoading(true);
    setQuestion('');

    try {
      const res = await fetch('/api/generate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || '请求失败');
        return;
      }

      // 流式接收 SSE 并解析 delta.content
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6);
          if (data === '[DONE]') continue;

          try {
            const json = JSON.parse(data);
            const delta = json.choices?.[0]?.delta;
            // 只取 content（最终回答），reasoning_content 是思考过程不需要
            const token = delta?.content;
            if (token) {
              fullText += token;
              setQuestion(fullText);
            }
          } catch {
            // 忽略解析错误
          }
        }
      }

      // 流式完成，检查结果再切换
      if (!fullText.trim()) {
        setError('生成问题失败，请重试');
        return;
      }

      setTransitioning(true);
      setTimeout(() => {
        setView('chat');
        setTransitioning(false);
      }, 300);
    } catch {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleNewSegment = useCallback(() => {
    setTransitioning(true);
    setTimeout(() => {
      setContent('');
      setQuestion('');
      setView('paste');
      setError('');
      setTransitioning(false);
    }, 300);
  }, []);

  return (
    <div className="flex flex-col min-h-screen max-w-lg mx-auto overflow-hidden w-full">
      {/* 粘贴屏 */}
      <div
        className={`transition-all duration-300 ease-in-out ${
          view === 'paste' && !transitioning
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 -translate-y-4 absolute inset-0 pointer-events-none'
        }`}
      >
        <div className="px-4 py-4 sm:py-8 space-y-4 sm:space-y-6">
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-bold text-gray-800">AI认知训练</h1>
            <p className="text-sm text-gray-500">粘贴你的阅读内容，开始真正的学习</p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm">
              {error}
            </div>
          )}

          <PasteInput onSubmit={handleSubmit} loading={loading} />

          <ReviewReminder onReview={handleSubmit} visible={view === 'paste' && !transitioning} />
        </div>
      </div>

      {/* 聊天屏 */}
      {view === 'chat' && question && (
        <div
          className={`transition-all duration-300 ease-in-out ${
            transitioning
              ? 'opacity-0 translate-y-4'
              : 'opacity-100 translate-y-0'
          }`}
        >
          <ChatView
            content={content}
            firstQuestion={question}
            onNewSegment={handleNewSegment}
          />
        </div>
      )}
    </div>
  );
}
