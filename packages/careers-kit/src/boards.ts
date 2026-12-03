// Read a public Greenhouse or Workable board. No API key is required.
// Copyright 2026 David Oluyale

import type { BoardRef, BoardSnapshot, PublicJob } from "./types.ts";
import { plainText } from "./text.ts";

const USER_AGENT = "role-desk-careers-kit";

export interface FetchOptions {
  limit?: number;
  details?: number;
  fetchImpl?: typeof fetch;
}

/**
 * Tell which public board a URL points at.
 *
 * :param input: A board page URL or the public API URL.
 * :return: The source and token.
 * :throws Error: When the URL is not a Greenhouse or Workable board.
 */
export function parseBoardUrl(input: string): BoardRef {
  const url = new URL(input);
  const host = url.hostname.toLowerCase();
  const parts = url.pathname.split("/").filter(Boolean);
  if (host === "boards-api.greenhouse.io") {
    const index = parts.indexOf("boards");
    const token = index >= 0 ? parts[index + 1] : "";
    if (!token) throw new Error("Greenhouse API URL has no board token.");
    return { source: "greenhouse", token, pageUrl: `https://job-boards.greenhouse.io/${token}` };
  }
  if (host === "boards.greenhouse.io" || host === "job-boards.greenhouse.io") {
    const token = parts[0] || "";
    if (!token) throw new Error("Greenhouse board URL has no board token.");
    return { source: "greenhouse", token, pageUrl: `https://job-boards.greenhouse.io/${token}` };
  }
  if (host === "apply.workable.com") {
    const widget = parts[0] === "api" ? parts.at(-1) : parts[0];
    const token = widget && widget !== "jobs" ? widget : "";
    if (!token) throw new Error("Workable URL has no account name.");
    return { source: "workable", token, pageUrl: `https://apply.workable.com/${token}` };
  }
  throw new Error("Use a public Greenhouse board URL or a Workable account URL.");
}

/**
 * Download the public jobs for a board.
 *
 * :param ref: The board from parseBoardUrl.
 * :param options: A limit, how many Workable descriptions to fetch, and fetch.
 * :return: The company name and the jobs.
 */
export async function loadBoard(ref: BoardRef, options: FetchOptions = {}): Promise<BoardSnapshot> {
  const fetchImpl = options.fetchImpl ?? fetch;
  if (ref.source === "greenhouse") return loadGreenhouse(ref, options.limit, fetchImpl);
  return loadWorkable(ref, options.limit, options.details ?? 25, fetchImpl);
}

async function loadGreenhouse(ref: BoardRef, limit: number | undefined, fetchImpl: typeof fetch): Promise<BoardSnapshot> {
  const endpoint = `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(ref.token)}/jobs?content=true`;
  const body = await getJson(endpoint, fetchImpl);
  const jobs = asArray(body.jobs).slice(0, limit);
  const company = String(jobs[0]?.company_name || ref.token);
  return {
    ref,
    company,
    jobs: jobs.map((job) => ({
      id: String(job.id ?? ""),
      title: String(job.title ?? "Untitled role"),
      location: String(job.location?.name ?? ""),
      department: asArray(job.departments).map((item) => String(item.name ?? "")).filter(Boolean).join(", "),
      url: String(job.absolute_url ?? ""),
      applyUrl: String(job.absolute_url ?? ""),
      requirements: plainText(String(job.content ?? "")).slice(0, 1200),
    })).filter((job) => job.id && job.url),
  };
}

async function loadWorkable(
  ref: BoardRef,
  limit: number | undefined,
  details: number,
  fetchImpl: typeof fetch,
): Promise<BoardSnapshot> {
  const widgetUrl = `https://apply.workable.com/api/v1/widget/accounts/${encodeURIComponent(ref.token)}`;
  const widget = await getJson(widgetUrl, fetchImpl);
  const listed = asArray(widget.jobs).slice(0, limit);
  const jobs: PublicJob[] = [];
  for (const [index, job] of listed.entries()) {
    const id = String(job.shortcode ?? "");
    if (!id) continue;
    let requirements = "";
    if (index < details) {
      const detailUrl = `https://apply.workable.com/api/v1/accounts/${encodeURIComponent(ref.token)}/jobs/${encodeURIComponent(id)}`;
      try {
        const detail = await getJson(detailUrl, fetchImpl);
        requirements = plainText(`${detail.description ?? ""} ${detail.requirements ?? ""}`).slice(0, 1200);
      } catch {
        requirements = "";
      }
    }
    const city = String(job.city ?? "");
    const country = String(job.country ?? "");
    jobs.push({
      id,
      title: String(job.title ?? "Untitled role"),
      location: [city, country].filter(Boolean).join(", "),
      department: String(job.department ?? ""),
      url: String(job.url ?? job.shortlink ?? ""),
      applyUrl: String(job.application_url ?? job.url ?? ""),
      requirements,
    });
  }
  return {
    ref,
    company: String(widget.name || ref.token),
    jobs: jobs.filter((job) => job.url),
  };
}

async function getJson(url: string, fetchImpl: typeof fetch): Promise<Record<string, any>> {
  const response = await fetchImpl(url, { headers: { accept: "application/json", "user-agent": USER_AGENT } });
  if (!response.ok) {
    throw new Error(`${url} answered ${response.status}.`);
  }
  return response.json() as Promise<Record<string, any>>;
}

function asArray(value: unknown): Array<Record<string, any>> {
  return Array.isArray(value) ? value as Array<Record<string, any>> : [];
}
