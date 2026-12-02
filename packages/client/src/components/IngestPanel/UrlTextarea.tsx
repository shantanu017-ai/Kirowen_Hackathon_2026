import { useState } from 'react';
import { isValidUrl } from '@necrolink/shared';

interface UrlTextareaProps {
  onSubmit: (urls: string[]) => void;
  loading: boolean;
}

export function UrlTextarea({ onSubmit, loading }: UrlTextareaProps) {
  const [text, setText] = useState('');

  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const valid = lines.filter(isValidUrl);
  const invalid = lines.filter((l) => !isValidUrl(l));

  const handleSubmit = () => {
    if (valid.length > 0) onSubmit(valid);
  };

  return (
    <div className="space-y-3">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="https://example.com&#10;https://another-dead-link.org&#10;https://forgotten-article.net"
        rows={6}
        className="w-full font-mono text-sm text-stone-700 bg-white border border-stone-200 rounded-xl p-4 resize-none
          placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent
          transition"
        aria-label="Paste URLs, one per line"
      />

      {lines.length > 0 && (
        <div className="flex gap-3 text-xs text-stone-500">
          {valid.length > 0 && (
            <span className="text-sage-500 font-medium">{valid.length} valid URL{valid.length !== 1 ? 's' : ''}</span>
          )}
          {invalid.length > 0 && (
            <span className="text-rose-600">{invalid.length} invalid (will be skipped)</span>
          )}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={valid.length === 0 || loading}
        className="w-full bg-violet-500 hover:bg-violet-600 disabled:opacity-50 disabled:cursor-not-allowed
          text-white font-semibold py-3.5 rounded-full transition-colors duration-200
          focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
      >
        {loading ? 'Checking links…' : `Check ${valid.length > 0 ? valid.length : ''} URL${valid.length !== 1 ? 's' : ''}`}
      </button>
    </div>
  );
}
