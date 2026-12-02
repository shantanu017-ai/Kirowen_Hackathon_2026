import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText } from 'lucide-react';

interface BookmarkDropzoneProps {
  onFile: (file: File) => void;
  loading: boolean;
}

export function BookmarkDropzone({ onFile, loading }: BookmarkDropzoneProps) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted[0]) onFile(accepted[0]);
    },
    [onFile]
  );

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    onDrop,
    accept: { 'text/html': ['.html', '.htm'] },
    maxFiles: 1,
    disabled: loading,
  });

  return (
    <div className="space-y-3">
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors
          ${isDragActive
            ? 'border-violet-500 bg-violet-50'
            : 'border-stone-300 hover:border-violet-400 hover:bg-stone-50'}
          ${loading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        aria-label="Drop bookmark HTML file here or click to browse"
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-3">
          {acceptedFiles.length > 0 ? (
            <>
              <FileText size={36} className="text-violet-500" />
              <p className="font-medium text-stone-700">{acceptedFiles[0].name}</p>
              <p className="text-sm text-stone-500">Ready to process</p>
            </>
          ) : (
            <>
              <Upload size={36} className={isDragActive ? 'text-violet-500' : 'text-stone-400'} />
              <div>
                <p className="font-medium text-stone-700">
                  {isDragActive ? 'Drop it here' : 'Drop your bookmarks.html'}
                </p>
                <p className="text-sm text-stone-500 mt-1">
                  Export from Chrome, Firefox, or Safari — Netscape Bookmark File format
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {acceptedFiles.length > 0 && (
        <button
          onClick={() => onFile(acceptedFiles[0])}
          disabled={loading}
          className="w-full bg-violet-500 hover:bg-violet-600 disabled:opacity-50 disabled:cursor-not-allowed
            text-white font-semibold py-3.5 rounded-full transition-colors duration-200"
        >
          {loading ? 'Processing…' : 'Process Bookmarks'}
        </button>
      )}
    </div>
  );
}
