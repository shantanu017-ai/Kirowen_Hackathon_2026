import type { JobState, LinkRecord } from '@necrolink/shared';
import { v4 as uuidv4 } from 'uuid';

const jobs = new Map<string, JobState>();

export function createJob(total: number): JobState {
  const job: JobState = {
    jobId: uuidv4(),
    total,
    checked: 0,
    dead: 0,
    alive: 0,
    pending: total,
    status: 'running',
    results: [],
  };
  jobs.set(job.jobId, job);
  return job;
}

export function updateJob(jobId: string, update: Partial<JobState>): void {
  const job = jobs.get(jobId);
  if (!job) return;
  Object.assign(job, update);
}

export function addResult(jobId: string, link: LinkRecord): void {
  const job = jobs.get(jobId);
  if (!job) return;
  const idx = job.results.findIndex((r) => r.id === link.id);
  if (idx >= 0) {
    job.results[idx] = link;
  } else {
    job.results.push(link);
  }
}

export function incrementChecked(jobId: string, isDead: boolean): void {
  const job = jobs.get(jobId);
  if (!job) return;
  job.checked += 1;
  job.pending = Math.max(0, job.pending - 1);
  if (isDead) job.dead += 1;
  else job.alive += 1;
  if (job.checked >= job.total) job.status = 'complete';
}

export function getJob(jobId: string): JobState | null {
  return jobs.get(jobId) ?? null;
}
