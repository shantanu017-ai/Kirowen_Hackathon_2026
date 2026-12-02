export function normaliseUrl(raw: string): string {
  try {
    const u = new URL(raw.trim());
    u.protocol = u.protocol.toLowerCase();
    u.hostname = u.hostname.toLowerCase();
    // strip trailing slash from pathname when it's the root
    if (u.pathname === '/') u.pathname = '';
    return u.toString();
  } catch {
    return raw.trim().toLowerCase();
  }
}

export function parseDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function truncateUrl(url: string, maxLength = 60): string {
  if (url.length <= maxLength) return url;
  return url.slice(0, maxLength - 3) + '…';
}

export function isValidUrl(url: string): boolean {
  try {
    const u = new URL(url.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function formatDate(iso: string | undefined): string {
  if (!iso) return 'Unknown';
  try {
    return new Date(iso).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Unknown';
  }
}

export function waybackTimestampToIso(ts: string): string {
  // yyyyMMddHHmmss → ISO 8601
  if (ts.length < 8) return ts;
  const y = ts.slice(0, 4);
  const mo = ts.slice(4, 6);
  const d = ts.slice(6, 8);
  const h = ts.slice(8, 10) || '00';
  const mi = ts.slice(10, 12) || '00';
  const s = ts.slice(12, 14) || '00';
  return `${y}-${mo}-${d}T${h}:${mi}:${s}.000Z`;
}
