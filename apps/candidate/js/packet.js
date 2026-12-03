// Builds an application packet from a saved brief and a role already on the
// shortlist. The note never includes a name, an email or a phone number.
// Copyright 2026 David Oluyale

import { normalizeBrief } from "./brief.js";

/**
 * Write the packet note from public fields only.
 *
 * :param briefInput: The saved brief.
 * :param role: A public role from the shortlist.
 * :return: The note shown on the desk.
 */
export function packetNote(briefInput, role) {
  const brief = normalizeBrief(briefInput);
  const skills = brief.skills.length ? brief.skills.join(", ") : "not listed";
  const place = brief.remote
    ? `remote or ${brief.location || "an unspecified place"}`
    : (brief.location || "an unspecified place");
  const credential = brief.credential === "portfolio"
    ? "A public portfolio is offered instead of a degree."
    : "A degree is acceptable for this search.";
  const band = role.band ? ` Published band: ${role.band}.` : "";
  const portfolio = brief.portfolioUrl ? ` Portfolio: ${brief.portfolioUrl}.` : "";
  return [
    `Application note for ${role.title} at ${role.employer || "the employer"}.`,
    `Job family: ${brief.family || "unspecified"}. Level: ${brief.level}. Place: ${place}.`,
    `Skills offered: ${skills}.`,
    credential + portfolio + band,
    role.requirements ? `What the role asks for, from the employer: ${role.requirements}` : "",
  ].filter(Boolean).join(" ");
}
