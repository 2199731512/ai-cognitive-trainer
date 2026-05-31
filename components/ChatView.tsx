'use client';

import { useState, useRef, useEffect, useCallback, memo } from 'react';
import { saveRecord } from '@/lib/storage';

interface Message {
  role: 'user' | 'coach';
  content: string;
}

interface ChatViewProps {
  content: string;
  firstQuestion: string;
  onNewSegment: () => void;
}

type Stage = 'understand' | 'connect' | 'apply' | 'done';

const stageLabels: Record<Stage, string> = {
  understand: '理解检测',
  connect: '联结',
  apply: '运用',
  done: '已完成',
};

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

interface InputBarProps {
  onSend: (text: string) => void;
  onNewSegment: () => void;
  sending: boolean;
  stage: Stage;
}

const InputBar = memo(function InputBar({ onSend, onNewSegment, sending, stage }: InputBarProps) {
  const [input, setInput] = useState('');

  const handleSend = () => {
    const text = input.trim();
    if (!text || sending) return;
    setInput('');
    onSend(text);
  };

  return (
    <div className="shrink-0 flex items-center gap-2 px-4 py-3 bg-white border-t border-gray-100">
      <button
        onClick={onNewSegment}
        className="shrink-0 px-3 py-2 rounded-lg text-xs text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
      >
        新的一段
      </button>
      <input
        type="text"
        className="flex-1 px-4 py-2.5 rounded-full bg-gray-50 border border-gray-200 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
        placeholder={stage === 'done' ? '训练完成，点"新的一段"继续' : '输入你的回答...'}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        disabled={sending || stage === 'done'}
      />
      <button
        onClick={handleSend}
        disabled={!input.trim() || sending || stage === 'done'}
        className="shrink-0 w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 disabled:bg-gray-300 transition"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
});

export default function ChatView({ content, firstQuestion, onNewSegment }: ChatViewProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'coach', content: firstQuestion },
  ]);
  const [sending, setSending] = useState(false);
  const [stage, setStage] = useState<Stage>('understand');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(async (text: string) => {
    const newMessages = [...messages, { role: 'user' as const, content: text }];
    setMessages(newMessages);
    setSending(true);

    const history = newMessages.map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.content,
    }));

    const lastCoachMsg = newMessages.filter((m) => m.role === 'coach').pop()?.content || firstQuestion;

    try {
      const res = await fetch('/api/evaluate-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, question: lastCoachMsg, answer: text, stage, history }),
      });
      const data = await res.json();

      if (data.feedback) {
        const nextStage = detectStage(data.feedback, stage);
        setMessages((prev) => [...prev, { role: 'coach', content: data.feedback }]);
        setStage(nextStage);

        saveRecord({
          timestamp: Date.now(),
          content,
          question: lastCoachMsg,
          answer: text,
          feedback: data.feedback,
        });
      } else {
        setMessages((prev) => [...prev, { role: 'coach', content: data.error || '出了点问题，请重试' }]);
      }
    } catch (e) {
      console.error('Chat error:', e);
      setMessages((prev) => [...prev, { role: 'coach', content: '网络错误，请重试' }]);
    } finally {
      setSending(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, stage, content, firstQuestion]);

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] sm:h-[calc(100vh-9rem)] w-full">
      {/* 阶段指示器 */}
      <div className="flex items-center justify-center gap-2 py-3 shrink-0">
        {(['understand', 'connect', 'apply'] as const).map((s) => (
          <div key={s} className="flex items-center gap-1">
            <div
              className={`text-xs px-2.5 py-1 rounded-full transition-all duration-300 ${
                stage === s
                  ? 'bg-blue-600 text-white shadow-sm'
                  : stage === 'done' || ['understand', 'connect', 'apply'].indexOf(s) < ['understand', 'connect', 'apply'].indexOf(stage)
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {stageLabels[s]}
            </div>
            {s !== 'apply' && (
              <div
                className={`w-4 h-px transition-colors ${
                  ['understand', 'connect', 'apply'].indexOf(s) < ['understand', 'connect', 'apply'].indexOf(stage) || stage === 'done'
                    ? 'bg-green-300'
                    : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* 消息区域 */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-3">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] px-4 py-2.5 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-2xl rounded-br-md'
                  : 'bg-gray-100 text-gray-800 rounded-2xl rounded-bl-md'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="px-4 py-2.5 rounded-2xl rounded-bl-md bg-gray-100 text-gray-400 text-sm">
              教练思考中...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <InputBar onSend={handleSend} onNewSegment={onNewSegment} sending={sending} stage={stage} />
    </div>
  );
}
