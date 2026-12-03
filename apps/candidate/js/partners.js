// The two demo employer sites this desk can ask.
// Local origins are for the checked-in demo. scripts/wire-partners.mjs replaces
// them before a public deploy. The page link is what the assistant gives a visitor.
// Copyright 2026 David Oluyale

export const PARTNERS = [
  {
    name: "Harborline Studio",
    href: "https://harborline-careers.vercel.app/",
    jobs: "https://harborline-careers.vercel.app/jobs.json",
  },
  {
    name: "Fieldnote Labs",
    href: "https://fieldnote-careers.vercel.app/",
    jobs: "https://fieldnote-careers.vercel.app/jobs.json",
  },
];

/**
 * The sample brief for the demo question. It has no name, email or phone.
 *
 * :return: The brief the Load sample brief button saves.
 */
export function sampleBrief() {
  return {
    skills: ["TypeScript", "CSS", "accessible interfaces"],
    location: "Lagos",
    remote: true,
    level: "mid",
    family: "frontend",
    credential: "portfolio",
    portfolioUrl: "https://example.com/portfolio",
  };
}
