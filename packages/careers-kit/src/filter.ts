// Filter a generated board. The same rules are written into each site.
// Copyright 2026 David Oluyale

import type { PublicJob } from "./types.ts";

export interface JobQuery {
  text?: string;
  location?: string;
  department?: string;
}

/**
 * Keep jobs whose public text matches the query. An empty query returns every job.
 *
 * :param jobs: The board.
 * :param query: Optional words, place and department.
 * :return: The matches, in the board's order.
 */
export function filterJobs(jobs: PublicJob[], query: JobQuery = {}): PublicJob[] {
  const text = (query.text ?? "").trim().toLowerCase();
  const location = (query.location ?? "").trim().toLowerCase();
  const department = (query.department ?? "").trim().toLowerCase();
  return jobs.filter((job) => {
    if (location && !job.location.toLowerCase().includes(location)) return false;
    if (department && !job.department.toLowerCase().includes(department)) return false;
    if (!text) return true;
    const haystack = `${job.title} ${job.location} ${job.department} ${job.requirements}`.toLowerCase();
    return haystack.includes(text);
  });
}
