import { useState, forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Link, FileUp } from 'lucide-react';
import { UrlTextarea } from './UrlTextarea';
import { BookmarkDropzone } from './BookmarkDropzone';
import { ProgressBar } from './ProgressBar';
import { useHealthCheck } from '../../hooks/useHealthCheck';

type Tab = 'paste' | 'upload';

export const IngestPanel = forwardRef<HTMLDivElement>((_, ref) => {
  const [tab, setTab] = useState<Tab>('paste');
  const { jobState, error, submit, submitBookmark } = useHealthCheck();
  const isLoading = jobState?.status === 'running';

  return (
    <section ref={ref} id="ingest" className="max-w-2xl mx-auto px-6 py-16">
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="bg-white rounded-3xl shadow-xl border border-stone-200 overflow-hidden"
      >
        {/* Tabs */}
        <div className="flex border-b border-stone-200">
          {([
            { key: 'paste' as Tab, label: 'Paste URLs', Icon: Link },
            { key: 'upload' as Tab, label: 'Upload Bookmarks', Icon: FileUp },
          ] as const).map(({ key, label, Icon }) => (
            <button
              key={key}
              data-tab={key}
              onClick={() => setTab(key)}
              className={[
                'flex-1 flex items-center justify-center gap-2 py-4 text-sm font-medium transition-colors',
                tab === key
                  ? 'text-violet-600 border-b-2 border-violet-500 bg-stone-50'
                  : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50',
              ].join(' ')}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6">
          {tab === 'paste' ? (
            <UrlTextarea onSubmit={submit} loading={isLoading} />
          ) : (
            <BookmarkDropzone onFile={submitBookmark} loading={isLoading} />
          )}

          {error && (
            <p className="mt-3 text-sm text-rose-600" role="alert">{error}</p>
          )}
        </div>

        {jobState && (
          <div className="px-6 pb-6">
            <ProgressBar job={jobState} />
          </div>
        )}
      </motion.div>

      {/* How-it-works hints */}
      <div className="mt-8 grid sm:grid-cols-3 gap-4 text-center text-sm text-stone-500">
        {[
          { emoji: '🔍', title: 'Detect', desc: 'Health-checks every URL in seconds' },
          { emoji: '🏛️', title: 'Retrieve', desc: 'Fetches the last archived snapshot' },
          { emoji: '✦', title: 'Resurrect', desc: 'AI reconstructs lost content' },
        ].map(({ emoji, title, desc }) => (
          <div key={title} className="p-4 rounded-xl bg-stone-100 border border-stone-200">
            <div className="text-2xl mb-2">{emoji}</div>
            <div className="font-semibold text-stone-700">{title}</div>
            <div className="text-xs mt-1 text-stone-500">{desc}</div>
          </div>
        ))}
      </div>
    </section>
  );
});

IngestPanel.displayName = 'IngestPanel';
