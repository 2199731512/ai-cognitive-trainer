'use client';

import { useState, useRef, useEffect } from 'react';

interface Message {
  role: 'user' | 'coach';
  content: string;
}

interface ChatInputProps {
  content: string;
  question: string;
  onNewSegment: () => void;
  loading: boolean;
}

type Stage = 'understand' | 'connect' | 'apply' | 'done';

function detectStage(coachReply: string, currentStage: Stage): Stage {
  if (currentStage === 'understand' && coachReply.includes('经历') && coachReply.includes('符合')) {
    return 'connect';
  }
  if (currentStage === 'connect' && coachReply.includes('打算') && coachReply.includes('用')) {
    return 'apply';
  }
  if (coachReply.includes('训练完成') || coachReply.includes('还有别的段落')) {
    return 'done';
  }
  return currentStage;
}

export default function ChatInput({ content, question, onNewSegment, loading }: ChatInputProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [stage, setStage] = useState<Stage>('understand');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || sending) return;

    const newMessages = [...messages, { role: 'user' as const, content: text }];
    setMessages(newMessages);
    setInput('');
    setSending(true);

    const history = newMessages.map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.content,
    }));

    try {
      const res = await fetch('/api/evaluate-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, question, answer: text, stage, history }),
      });
      const data = await res.json();

      if (data.feedback) {
        setMessages((prev) => [...prev, { role: 'coach', content: data.feedback }]);
        setStage((prev) => detectStage(data.feedback, prev));
      } else {
        setMessages((prev) => [...prev, { role: 'coach', content: '出了点问题，请重试' }]);
      }
    } catch {
      setMessages((prev) => [...prev, { role: 'coach', content: '网络错误，请重试' }]);
    } finally {
      setSending(false);
    }
  };

  const stageLabels: Record<Stage, string> = {
    understand: '理解检测',
    connect: '联结',
    apply: '运用',
    done: '已完成',
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      {/* 阶段指示器 */}
      <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 border-b border-gray-100">
        {(['understand', 'connect', 'apply'] as const).map((s) => (
          <div
            key={s}
            className={`text-xs px-2 py-0.5 rounded-full transition ${
              stage === s
                ? 'bg-blue-600 text-white'
                : stage === 'done' || ['understand', 'connect', 'apply'].indexOf(s) < ['understand', 'connect', 'apply'].indexOf(stage)
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-200 text-gray-400'
            }`}
          >
            {stageLabels[s]}
          </div>
        ))}
      </div>

      {messages.length > 0 && (
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-3">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-br-md'
                    : 'bg-gray-100 text-gray-800 rounded-bl-md'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex justify-start">
              <div className="px-4 py-2 rounded-2xl bg-gray-100 text-gray-400 text-sm rounded-bl-md">
                教练思考中...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      )}

      <div className="flex items-center gap-2 p-3 border-t border-gray-100">
        <button
          onClick={onNewSegment}
          disabled={loading}
          className="shrink-0 px-3 py-2 rounded-lg text-xs text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
        >
          新的一段
        </button>
        <input
          type="text"
          className="flex-1 px-4 py-2 rounded-full bg-gray-50 border border-gray-200 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          placeholder={stage === 'done' ? '训练完成，点"新的一段"继续' : '继续和教练聊聊...'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          disabled={sending || stage === 'done'}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || sending || stage === 'done'}
          className="shrink-0 w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 disabled:bg-gray-300 transition"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
