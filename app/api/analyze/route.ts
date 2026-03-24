import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    if (!text || text.trim().length < 10) {
      return NextResponse.json({ error: 'Текстът е твърде кратък.' }, { status: 400 });
    }

    const prompt = `Анализирай следния текст и върни JSON обект с точно тези полета (без допълнителен текст, само чист JSON):

{
  "topic": "основната тема на текста (1-2 изречения на български)",
  "keywords": ["ключова дума 1", "ключова дума 2", "ключова дума 3", "ключова дума 4", "ключова дума 5"],
  "summary": "резюме на текста (3-5 изречения на български)",
  "emotion": {
    "label": "основна емоция (една от: радост, тъга, гняв, страх, изненада, отвращение, неутрален, вдъхновение, тревожност, носталгия)",
    "score": 0.85,
    "secondary": "второстепенна емоция",
    "secondaryScore": 0.45,
    "tone": "общ тон (позитивен / неутрален / негативен)",
    "intensity": "интензивност (ниска / средна / висока)"
  }
}

Текст за анализ:
${text.substring(0, 8000)}`;

    const message = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = message.content[0].type === 'text' ? message.content[0].text : '';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Невалиден отговор от AI');
    const result = JSON.parse(jsonMatch[0]);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Неочаквана грешка';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
