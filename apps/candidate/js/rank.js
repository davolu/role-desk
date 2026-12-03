// Ranks public roles against a saved brief. Facts come from the role objects
// the caller passes in, which the desk got from an employer network or from a
// board file. This module does not invent roles.
// Copyright 2026 David Oluyale

import { normalizeBrief } from "./brief.js";

/**
 * Keep only the public fields of a role.
 *
 * :param role: A role object from a tool or a board file.
 * :return: The public role, or null when it has no id and title.
 */
export function publicRole(role) {
  if (!role || typeof role !== "object") {
    return null;
  }
  const id = String(role.id || "").trim();
  const title = String(role.title || "").trim();
  if (!id || !title) {
    return null;
  }
  const skills = Array.isArray(role.skills)
    ? role.skills.map((skill) => String(skill).trim()).filter(Boolean).slice(0, 8)
    : [];
  return {
    id: id.slice(0, 40),
    title: title.slice(0, 120),
    employer: String(role.employer || "").trim().slice(0, 80),
    level: ["junior", "mid", "senior"].includes(role.level) ? role.level : "mid",
    location: String(role.location || "").trim().slice(0, 120),
    remote: Boolean(role.remote),
    credential: role.credential === "degree" ? "degree" : "portfolio",
    skills,
    band: String(role.band || "").trim().slice(0, 80),
    requirements: String(role.requirements || "").trim().slice(0, 400),
    href: String(role.href || role.url || "").trim().slice(0, 200),
  };
}

/**
 * Rank roles against a brief. Higher scores are a closer match.
 *
 * :param roles: Public role objects.
 * :param briefInput: The saved brief.
 * :return: The roles with score and reasons, highest first.
 */
export function rankRoles(roles, briefInput) {
  const brief = normalizeBrief(briefInput);
  const family = brief.family;
  const place = brief.location.toLowerCase();
  const wanted = brief.skills.map((skill) => skill.toLowerCase());
  const ranked = [];
  for (const raw of roles || []) {
    const role = publicRole(raw);
    if (!role) {
      continue;
    }
    const reasons = [];
    let score = 0;
    const haystack = `${role.title} ${role.skills.join(" ")}`.toLowerCase();
    if (role.level === brief.level) {
      score += 30;
      reasons.push(`Level matches ${brief.level}.`);
    } else {
      reasons.push(`Level is ${role.level}; the brief asks for ${brief.level}.`);
    }
    if (family && haystack.includes(family)) {
      score += 25;
      reasons.push(`The title or skills include ${family}.`);
    }
    const location = role.location.toLowerCase();
    const remoteMatch = brief.remote && role.remote;
    const placeMatch = Boolean(place) && location.includes(place);
    if (remoteMatch || placeMatch) {
      score += 25;
      reasons.push(remoteMatch ? "Remote matches the brief." : `Location includes ${brief.location}.`);
      if (placeMatch && brief.remote) {
        reasons.push(`Location includes ${brief.location}.`);
      }
    } else {
      score -= 20;
      reasons.push("Not remote for this brief, and the location does not include the brief's place.");
    }
    if (brief.credential === "portfolio" && role.credential === "portfolio") {
      score += 20;
      reasons.push("A portfolio is accepted instead of a degree.");
    } else if (brief.credential === "portfolio" && role.credential === "degree") {
      score -= 40;
      reasons.push("This role requires a degree.");
    } else if (role.credential === brief.credential) {
      score += 10;
      reasons.push("The credential line matches the brief.");
    }
    for (const skill of wanted) {
      if (role.skills.some((item) => item.toLowerCase().includes(skill) || skill.includes(item.toLowerCase()))) {
        score += 8;
        reasons.push(`Skill overlap: ${skill}.`);
      }
    }
    ranked.push({...role, score, reasons});
  }
  ranked.sort((left, right) => right.score - left.score || left.title.localeCompare(right.title));
  return ranked;
}
