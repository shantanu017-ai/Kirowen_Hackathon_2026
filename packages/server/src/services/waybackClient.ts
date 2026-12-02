import { fetch } from 'undici';
import {
  WAYBACK_AVAILABILITY,
  WAYBACK_CDX,
  WAYBACK_FETCH_BASE,
  WAYBACK_MIN_DELAY_MS,
  EXTERNAL_REQUEST_TIMEOUT_MS,
  MAX_SNAPSHOT_TEXT_CHARS,
} from '@necrolink/shared';
import type { SnapshotResult } from '@necrolink/shared';
import { waybackTimestampToIso } from '@necrolink/shared';

let lastCallTime = 0;

async function throttle(): Promise<void> {
  const now = Date.now();
  const elapsed = now - lastCallTime;
  if (elapsed < WAYBACK_MIN_DELAY_MS) {
    await new Promise<void>((r) => setTimeout(r, WAYBACK_MIN_DELAY_MS - elapsed));
  }
  lastCallTime = Date.now();
}

export async function checkAvailability(url: string): Promise<SnapshotResult> {
  await throttle();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), EXTERNAL_REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(
      `${WAYBACK_AVAILABILITY}?url=${encodeURIComponent(url)}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    if (!res.ok) return { available: false };

    const data = (await res.json()) as {
      archived_snapshots?: { closest?: { available?: boolean; url?: string; timestamp?: string; status?: string } };
    };
    const closest = data?.archived_snapshots?.closest;

    if (closest?.available && closest.url) {
      return {
        available: true,
        url: closest.url,
        timestamp: closest.timestamp,
        status: closest.status,
      };
    }
    return { available: false };
  } catch {
    clearTimeout(timer);
    return { available: false };
  }
}

export async function getLastGoodCapture(url: string): Promise<string | null> {
  await throttle();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), EXTERNAL_REQUEST_TIMEOUT_MS);

  try {
    const params = new URLSearchParams({
      url,
      output: 'json',
      limit: '1',
      fl: 'timestamp,statuscode',
      filter: 'statuscode:200',
      collapse: 'digest',
    });
    const res = await fetch(`${WAYBACK_CDX}?${params.toString()}`, {
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) return null;

    const rows = (await res.json()) as string[][];
    // rows[0] is the header row ["timestamp","statuscode"]
    const dataRow = rows[1];
    if (!dataRow) return null;

    return waybackTimestampToIso(dataRow[0]);
  } catch {
    clearTimeout(timer);
    return null;
  }
}

export async function fetchSnapshotText(
  snapshotUrl: string
): Promise<{ text: string; title: string }> {
  // Use if_ flag to get raw HTML without Wayback toolbar
  const rawUrl = snapshotUrl.replace('/web/', '/web/').replace(
    /web\.archive\.org\/web\/(\d+)\//,
    'web.archive.org/web/$1if_/'
  );

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), EXTERNAL_REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(rawUrl, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      return { text: '', title: '' };
    }

    const html = await res.text();
    return extractTextFromHtml(html);
  } catch {
    clearTimeout(timer);
    return { text: '', title: '' };
  }
}

function extractTextFromHtml(html: string): { text: string; title: string } {
  // Extract title
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';

  // Strip unwanted tags and their content
  let cleaned = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '')
    .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, '')
    .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (cleaned.length > MAX_SNAPSHOT_TEXT_CHARS) {
    cleaned = cleaned.slice(0, MAX_SNAPSHOT_TEXT_CHARS);
  }

  return { text: cleaned, title };
}
