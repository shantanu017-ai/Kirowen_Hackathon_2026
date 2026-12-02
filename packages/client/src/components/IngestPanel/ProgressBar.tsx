import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { JobState } from '@necrolink/shared';

interface ProgressBarProps {
  job: JobState;
}

function animateCount(el: HTMLSpanElement | null, to: number) {
  if (!el) return;
  const obj = { val: parseFloat(el.textContent ?? '0') || 0 };
  gsap.to(obj, {
    val: to,
    duration: 0.4,
    ease: 'power2.out',
    onUpdate() {
      el.textContent = String(Math.round(obj.val));
    },
  });
}

export function ProgressBar({ job }: ProgressBarProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const queuedRef = useRef<HTMLSpanElement>(null);
  const checkedRef = useRef<HTMLSpanElement>(null);
  const deadRef = useRef<HTMLSpanElement>(null);
  const aliveRef = useRef<HTMLSpanElement>(null);

  const pct = job.total > 0 ? Math.round((job.checked / job.total) * 100) : 0;

  useEffect(() => {
    if (barRef.current) {
      gsap.to(barRef.current, { width: `${pct}%`, duration: 0.4, ease: 'power2.out' });
    }
  }, [pct]);

  useEffect(() => { animateCount(queuedRef.current, job.total); }, [job.total]);
  useEffect(() => { animateCount(checkedRef.current, job.checked); }, [job.checked]);
  useEffect(() => { animateCount(deadRef.current, job.dead); }, [job.dead]);
  useEffect(() => { animateCount(aliveRef.current, job.alive); }, [job.alive]);

  return (
    <div
      className="bg-white rounded-2xl p-5 border border-stone-200"
      aria-live="polite"
      aria-label="Ingestion progress"
    >
      <div className="flex flex-wrap gap-x-6 gap-y-2 mb-4 text-sm">
        {[
          { label: 'Queued', ref: queuedRef, val: job.total, color: 'text-stone-700' },
          { label: 'Checked', ref: checkedRef, val: job.checked, color: 'text-stone-700' },
          { label: 'Dead', ref: deadRef, val: job.dead, color: 'text-rose-600' },
          { label: 'Alive', ref: aliveRef, val: job.alive, color: 'text-sage-500' },
        ].map(({ label, ref, val, color }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className="text-stone-400">{label}:</span>
            <span ref={ref} className={`font-semibold tabular-nums ${color}`}>{val}</span>
          </div>
        ))}
        <div className="ml-auto text-stone-500 font-medium">
          {job.status === 'complete' ? (
            <span className="text-sage-500">✓ Done</span>
          ) : (
            <span className="text-amber-600">{pct}%</span>
          )}
        </div>
      </div>

      <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
        <div
          ref={barRef}
          className="h-full bg-violet-500 rounded-full"
          style={{ width: '0%' }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}
