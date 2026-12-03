// Public roles at Harborline Studio. The page and the assistant both read this list.
// Copyright 2026 David Oluyale

import { BRAND } from "./brand.js";

export const JOBS = [
  {
    id: "hl-frontend-mid",
    title: "Mid-level Frontend Engineer",
    level: "mid",
    location: "Remote, worldwide, including Lagos",
    remote: true,
    credential: "portfolio",
    skills: ["TypeScript", "CSS", "accessible interfaces"],
    band: "Published band set by the studio for a mid-level role",
    requirements: "Three or more years shipping interfaces in TypeScript. A public portfolio of interface work is accepted instead of a degree. The role is remote worldwide, including Lagos. Accessible HTML and CSS are part of the work.",
  },
  {
    id: "hl-visual-senior",
    title: "Senior Visual Systems Designer",
    level: "senior",
    location: "Lisbon, on site",
    remote: false,
    credential: "degree",
    skills: ["visual systems", "brand"],
    band: "Published band set by the studio for a senior role",
    requirements: "Leads visual systems for product surfaces. The studio prefers a degree in design. The role is on site in Lisbon and is not remote.",
  },
  {
    id: "hl-product-lagos",
    title: "Product Engineer",
    level: "mid",
    location: "Lagos, hybrid",
    remote: false,
    credential: "degree",
    skills: ["TypeScript", "product"],
    band: "Published band set by the studio for a mid-level role",
    requirements: "Builds product flows with the Lagos team, three days on site. A computer science degree is required. A portfolio alone is not enough for this role.",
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
 * @param id: A role id.
 * :return: The role, or null.
 */
export function jobById(id) {
  return JOBS.find((job) => job.id === id) || null;
}
