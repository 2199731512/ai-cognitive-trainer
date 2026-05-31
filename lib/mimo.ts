export async function callMimo(messages: { role: string; content: string }[]) {
  const res = await fetch(`${process.env.MIMO_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.MIMO_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.MIMO_MODEL,
      messages,
      max_tokens: 4096,
      temperature: 0.7,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`MiMo API error: ${res.status} ${text}`);
  }

  const data = await res.json();
  const msg = data.choices[0].message;
  console.log('MiMo raw:', JSON.stringify({ content: msg.content?.substring(0, 50), reasoning: msg.reasoning_content?.substring(0, 50) }));
  return (msg.content || msg.reasoning_content || '') as string;
}
