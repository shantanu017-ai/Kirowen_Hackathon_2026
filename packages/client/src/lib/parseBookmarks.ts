export function parseNetscapeBookmarksClient(html: string): string[] {
  const urls: string[] = [];
  const regex = /<A\s+[^>]*HREF="([^"]+)"[^>]*/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const href = match[1];
    if (href && (href.startsWith('http://') || href.startsWith('https://'))) {
      urls.push(href);
    }
  }
  return urls;
}
