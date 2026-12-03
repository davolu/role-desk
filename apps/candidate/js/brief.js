// Public brief and the only sentences that may be sent to an employer network.
// Copyright 2026 David Oluyale
//
// Contact fields never enter this module. A partner request is role and
// constraints only, and it is what website_read_brief returns for the agent to copy.

const LEVELS = ["junior", "mid", "senior"];
const CREDENTIALS = ["portfolio", "degree"];

/**
 * The brief a visitor has saved, with blanks filled in.
 *
 * :param input: A partial brief from the page.
 * :return: A brief with only public fields.
 */
export function normalizeBrief(input = {}) {
  const skills = Array.isArray(input.skills)
    ? input.skills.map((skill) => String(skill).trim()).filter(Boolean).slice(0, 8)
    : String(input.skills || "").split(",").map((skill) => skill.trim()).filter(Boolean).slice(0, 8);
  const level = LEVELS.includes(input.level) ? input.level : "mid";
  const credential = CREDENTIALS.includes(input.credential) ? input.credential : "portfolio";
  return {
    skills,
    location: String(input.location || "").trim().slice(0, 80),
    remote: Boolean(input.remote),
    level,
    family: String(input.family || "").trim().toLowerCase().slice(0, 40),
    credential,
    portfolioUrl: String(input.portfolioUrl || "").trim().slice(0, 200),
  };
}

/**
 * Whether the visitor has saved enough of a brief to search.
 *
 * :param brief: A normalized brief.
 * :return: True when a family, a place, or a skill is set.
 */
export function briefIsSaved(brief) {
  return Boolean(brief.family || brief.location || brief.skills.length);
}

/**
 * The one sentence an employer network may receive for a search.
 *
 * It is role and constraints only. Skills beyond the job family, the portfolio
 * URL, and any contact text are left out. Email-like and phone-like tokens are
 * removed in case they were typed into a place or family field.
 *
 * :param brief: A normalized brief.
 * :return: The sentence, or "" when the brief is not saved. At most 140 characters.
 */
export function partnerRequest(brief) {
  if (!briefIsSaved(brief)) {
    return "";
  }
  const place = brief.remote
    ? (brief.location ? `remote or ${brief.location}` : "remote")
    : (brief.location || "any place");
  const credential = brief.credential === "portfolio"
    ? "portfolio instead of a degree"
    : "a degree is acceptable";
  const family = brief.family || "role";
  const sentence = `Find public roles: ${brief.level} ${family}, ${place}, ${credential}.`;
  return clamp(stripContact(sentence), 140);
}

/**
 * The one sentence an employer network may receive to open its apply window.
 *
 * :param roleId: The public role id.
 * :return: The sentence, at most 140 characters.
 */
export function applyRequest(roleId) {
  const id = String(roleId || "").trim();
  return clamp(`Open the apply window for role ${id}. Do not ask for a name, email or phone.`, 140);
}

/**
 * Remove email addresses and phone-like numbers from a partner sentence.
 *
 * :param text: The sentence.
 * :return: The sentence without those tokens.
 */
export function stripContact(text) {
  return String(text)
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.])/g, "$1")
    .trim();
}

/**
 * Shorten a sentence without cutting the middle of a word when it already fits.
 *
 * :param text: The sentence.
 * :param max: The longest length.
 * :return: The sentence, with an ellipsis when it was shortened.
 */
function clamp(text, max) {
  if (text.length <= max) {
    return text;
  }
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

export const BRIEF_LEVELS = LEVELS;
export const BRIEF_CREDENTIALS = CREDENTIALS;
