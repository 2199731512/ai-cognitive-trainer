import { getQuestionPrompt } from '@/lib/prompts';

export async function POST(request: Request) {
  try {
    const { content } = await request.json();

    if (!content || typeof content !== 'string') {
      return Response.json({ error: '请提供内容' }, { status: 400 });
    }

    const prompt = getQuestionPrompt(content);

    const mimoRes = await fetch(`${process.env.MIMO_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.MIMO_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.MIMO_MODEL,
        messages: [prompt],
        max_tokens: 4096,
        temperature: 0.7,
        stream: true,
      }),
    });

    if (!mimoRes.ok) {
      const text = await mimoRes.text();
      throw new Error(`MiMo API error: ${mimoRes.status} ${text}`);
    }

    // 直接透传 SSE 流，前端负责解析
    return new Response(mimoRes.body, {
      headers: { 'Content-Type': 'text/event-stream' },
    });
  } catch (error) {
    console.error('generate-question error:', error);
    return Response.json({ error: '生成问题失败，请稍后重试' }, { status: 500 });
  }
}
