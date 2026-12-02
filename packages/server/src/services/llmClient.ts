import { fetch } from 'undici';
import type { RestoredContent } from '@necrolink/shared';

interface LLMRaw {
  title: string;
  summary: string;
  keyPoints: string[];
  category: string;
}

function isLLMRaw(obj: unknown): obj is LLMRaw {
  if (!obj || typeof obj !== 'object') return false;
  const o = obj as Record<string, unknown>;
  return (
    typeof o.title === 'string' &&
    typeof o.summary === 'string' &&
    Array.isArray(o.keyPoints) &&
    typeof o.category === 'string'
  );
}

const SYSTEM_PROMPT = `You are a web-page archivist. The user will provide text extracted from an archived web page.
Return ONLY a valid JSON object (no markdown, no code fences) with these exact fields:
{
  "title": "<the original page title or a sensible title>",
  "summary": "<one sentence describing what this page was about>",
  "keyPoints": ["<point 1>", "<point 2>", "<point 3>"],
  "category": "<one of: Technology, Science, Law, News, Politics, Culture, Health, Business, Reference, Other>"
}
keyPoints must have 3 to 5 items. Be factual and concise.`;

export async function reconstruct(
  text: string,
  sourceSnapshotUrl: string
): Promise<RestoredContent | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.warn('[llm] OPENAI_API_KEY not set — returning mock content');
    return mockContent(sourceSnapshotUrl);
  }

  const body = {
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: `Page text:\n\n${text.slice(0, 15000)}` },
    ],
    temperature: 0.3,
    max_tokens: 600,
    response_format: { type: 'json_object' },
  };

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.text();
        console.error('[llm] OpenAI error:', err);
        continue;
      }

      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data?.choices?.[0]?.message?.content;
      if (!content) continue;

      const parsed: unknown = JSON.parse(content);
      if (isLLMRaw(parsed)) {
        return {
          title: parsed.title,
          summary: parsed.summary,
          keyPoints: parsed.keyPoints.slice(0, 5),
          category: parsed.category,
          restoredAt: new Date().toISOString(),
          sourceSnapshotUrl,
        };
      }
    } catch (e) {
      console.error('[llm] attempt', attempt + 1, 'failed:', e);
    }
  }

  return null;
}

function mockContent(sourceSnapshotUrl: string): RestoredContent {
  return {
    title: 'Archived Page (Demo Mode)',
    summary: 'This content was reconstructed in demo mode because no OpenAI API key is configured.',
    keyPoints: [
      'Configure OPENAI_API_KEY in packages/server/.env to enable real reconstruction',
      'The Wayback Machine snapshot was successfully retrieved',
      'All other NecroLink features are fully functional',
    ],
    category: 'Reference',
    restoredAt: new Date().toISOString(),
    sourceSnapshotUrl,
  };
}
