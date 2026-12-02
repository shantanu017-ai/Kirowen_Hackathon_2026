import type { LinkStatus } from '@necrolink/shared';

interface BadgeProps {
  status: LinkStatus;
}

const CONFIG: Record<LinkStatus, { label: string; classes: string }> = {
  alive: { label: 'ALIVE', classes: 'bg-sage-100 text-sage-500' },
  dead: { label: 'DEAD', classes: 'bg-rose-100 text-rose-600' },
  pending: { label: 'PENDING', classes: 'bg-amber-100 text-amber-600' },
  unrecoverable: { label: 'UNRECOVERABLE', classes: 'bg-rose-100 text-rose-600' },
  resurrected: { label: 'RESURRECTED', classes: 'bg-violet-100 text-violet-500' },
  archiving: { label: 'ARCHIVING…', classes: 'bg-amber-100 text-amber-600' },
};

export function Badge({ status }: BadgeProps) {
  const cfg = CONFIG[status] ?? CONFIG.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${cfg.classes}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
      {cfg.label}
    </span>
  );
}
