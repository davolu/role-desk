// Filters the public role list. No role is added here.
// Copyright 2026 David Oluyale

import { publicJob } from "./jobs.js";

/**
 * Filter roles with the visitor's constraints.
 *
 * :param jobs: The board's roles.
 * :param query: text, level, remote, location and credential. Omitted fields are not filters.
 * :return: The public roles that match.
 */
export function searchJobs(jobs, query = {}) {
  const text = String(query.text || "").trim().toLowerCase();
  const location = String(query.location || "").trim().toLowerCase();
  const found = [];
  for (const job of jobs) {
    if (query.level && job.level !== query.level) {
      continue;
    }
    if (query.remote === true && !job.remote) {
      continue;
    }
    if (query.remote === false && job.remote) {
      continue;
    }
    if (location && !job.location.toLowerCase().includes(location)) {
      continue;
    }
    if (query.credential && job.credential !== query.credential) {
      continue;
    }
    if (text) {
      const haystack = `${job.title} ${job.location} ${job.skills.join(" ")} ${job.requirements}`.toLowerCase();
      if (!haystack.includes(text)) {
        continue;
      }
    }
    found.push(publicJob(job));
  }
  return found;
}
