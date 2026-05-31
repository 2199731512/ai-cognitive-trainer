import { callMimo } from '@/lib/mimo';
import { getEvaluatePrompt } from '@/lib/prompts';

export async function POST(request: Request) {
  try {
    const { content, question, answer, stage, history } = await request.json();

    if (!content || !question || !answer) {
      return Response.json({ error: '缺少必要参数' }, { status: 400 });
    }

    const prompt = getEvaluatePrompt(
      content,
      question,
      answer,
      stage || 'understand',
      history || []
    );
    console.log('evaluate-answer:', { stage, historyLen: history?.length || 0 });
    const feedback = await callMimo([prompt]);
    console.log('evaluate-feedback:', feedback?.substring(0, 100));

    return Response.json({ feedback: (feedback || '').trim() });
  } catch (error) {
    console.error('evaluate-answer error:', error);
    return Response.json({ error: '评估失败，请稍后重试' }, { status: 500 });
  }
}
