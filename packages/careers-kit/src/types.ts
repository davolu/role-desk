// Public job shape used by a generated career site.
// Copyright 2026 David Oluyale

export type BoardSource = "greenhouse" | "workable";

export interface BoardRef {
  source: BoardSource;
  token: string;
  pageUrl: string;
}

export interface PublicJob {
  id: string;
  title: string;
  location: string;
  department: string;
  url: string;
  applyUrl: string;
  requirements: string;
}

export interface BoardSnapshot {
  ref: BoardRef;
  company: string;
  jobs: PublicJob[];
}
