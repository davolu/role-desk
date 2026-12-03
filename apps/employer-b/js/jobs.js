// Public roles at Fieldnote Labs. The page and the assistant both read this list.
// Copyright 2026 David Oluyale

import { BRAND } from "./brand.js";

export const JOBS = [
  {
    id: "fn-frontend-americas",
    title: "Frontend Engineer",
    level: "mid",
    location: "Remote, Americas time zones",
    remote: true,
    credential: "portfolio",
    skills: ["TypeScript", "CSS"],
    band: "Published band set by the lab for a mid-level role",
    requirements: "Ships product UI in TypeScript. A public portfolio is accepted instead of a degree. Remote work is limited to Americas time zones, so Lagos is outside this role.",
  },
  {
    id: "fn-systems-remote",
    title: "Design Systems Engineer",
    level: "mid",
    location: "Remote, worldwide, including Lagos",
    remote: true,
    credential: "portfolio",
    skills: ["CSS", "design systems", "TypeScript"],
    band: "Published band set by the lab for a mid-level role",
    requirements: "Keeps the lab's interface kit consistent. A public portfolio of interface work is accepted instead of a degree. The role is remote worldwide, including Lagos.",
  },
  {
    id: "fn-research-london",
    title: "Research Software Engineer",
    level: "senior",
    location: "London, on site",
    remote: false,
    credential: "degree",
    skills: ["research software"],
    band: "Published band set by the lab for a senior role",
    requirements: "Builds research software with the London group. A doctorate is required. The role is on site in London and is not remote.",
  },
];

/**
 * A role as the public page shows it, including its link on this site.
 *
 * :param job: A role from JOBS.
 * :return: The public role.
 */
export function publicJob(job) {
  return {
    id: job.id,
    title: job.title,
    employer: BRAND.name,
    level: job.level,
    location: job.location,
    remote: job.remote,
    credential: job.credential,
    skills: [...job.skills],
    band: job.band,
    requirements: job.requirements,
    href: `${BRAND.origin}/#${job.id}`,
  };
}

/**
 * :param id: A role id.
 * :return: The role, or null.
 */
export function jobById(id) {
  return JOBS.find((job) => job.id === id) || null;
}
