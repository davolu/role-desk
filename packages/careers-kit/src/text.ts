// Plain text from public job HTML. The generated site stores this excerpt
// and links to the board for the rest.
// Copyright 2026 David Oluyale

const NAMED: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: "\"",
  apos: "'",
  nbsp: " ",
};

/**
 * Drop tags and collapse whitespace.
 *
 * :param html: Public job HTML from a board API.
 * :return: Plain text.
 */
export function plainText(html: string): string {
  const withoutCode = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  const decoded = withoutCode.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (entity, body: string) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X"
        ? Number.parseInt(body.slice(2), 16)
        : Number.parseInt(body.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : " ";
    }
    return NAMED[body.toLowerCase()] ?? " ";
  });
  return decoded.replace(/\s+/g, " ").trim();
}

/**
 * Escape text for an HTML page.
 *
 * :param value: Untrusted text, such as a company name from a job board.
 * :return: Escaped text.
 */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    if (char === "&") return "&amp;";
    if (char === "<") return "&lt;";
    if (char === ">") return "&gt;";
    if (char === "\"") return "&quot;";
    return "&#39;";
  });
}

/**
 * A network name made of letters, digits and underscores.
 *
 * :param token: A board token.
 * :return: A name that can be a file name and a network name.
 */
export function networkName(token: string): string {
  const cleaned = token.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  const named = cleaned && /^[a-z]/.test(cleaned) ? cleaned : `board_${cleaned || "jobs"}`;
  return `${named.slice(0, 40)}_careers`;
}
