import { fetch } from 'undici';
import { HEALTH_CHECK_TIMEOUT_MS } from '@necrolink/shared';

export interface HealthResult {
  status: 'alive' | 'dead';
  httpStatus?: number;
  finalUrl?: string;
}

export async function checkHealth(url: string): Promise<HealthResult> {
  try {
    // Try HEAD first
    const result = await attemptRequest(url, 'HEAD');
    return result;
  } catch {
    return { status: 'dead' };
  }
}

async function attemptRequest(
  url: string,
  method: 'HEAD' | 'GET',
  redirectCount = 0
): Promise<HealthResult> {
  if (redirectCount > 5) return { status: 'dead' };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), HEALTH_CHECK_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method,
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        'User-Agent': 'NecroLink/1.0 (dead-link-checker)',
      },
    });
    clearTimeout(timer);

    // Handle redirect
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      if (location) {
        try {
          const redirectUrl = new URL(location, url).toString();
          return attemptRequest(redirectUrl, method, redirectCount + 1);
        } catch {
          return { status: 'dead', httpStatus: res.status };
        }
      }
      return { status: 'dead', httpStatus: res.status };
    }

    // 405 — retry with GET
    if (res.status === 405 && method === 'HEAD') {
      return attemptRequest(url, 'GET', redirectCount);
    }

    if (res.status >= 200 && res.status < 400) {
      return { status: 'alive', httpStatus: res.status, finalUrl: url };
    }

    return { status: 'dead', httpStatus: res.status };
  } catch (err) {
    clearTimeout(timer);
    return { status: 'dead' };
  }
}
