import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { loadBoard, parseBoardUrl } from "../src/boards.ts";
import { filterJobs } from "../src/filter.ts";
import { generateSite } from "../src/generate.ts";
import { plainText } from "../src/text.ts";
import type { PublicJob } from "../src/types.ts";

const fixture: { jobs: Array<Record<string, unknown>> } = JSON.parse(
  await readFile(new URL("./fixtures/greenhouse.json", import.meta.url), "utf8"),
);
const skill = fileURLToPath(new URL("../../../vendor/agentify-website/", import.meta.url));

test("plain text drops tags", () => {
  assert.equal(plainText("<p>Hello &amp; welcome</p>"), "Hello & welcome");
});

test("board URLs identify Greenhouse and Workable", () => {
  assert.deepEqual(parseBoardUrl("https://boards-api.greenhouse.io/v1/boards/example/jobs"), {
    source: "greenhouse",
    token: "example",
    pageUrl: "https://job-boards.greenhouse.io/example",
  });
  assert.equal(parseBoardUrl("https://job-boards.greenhouse.io/example").token, "example");
  assert.deepEqual(parseBoardUrl("https://apply.workable.com/example"), {
    source: "workable",
    token: "example",
    pageUrl: "https://apply.workable.com/example",
  });
  assert.equal(parseBoardUrl("https://apply.workable.com/api/v1/widget/accounts/example").token, "example");
  assert.throws(() => parseBoardUrl("https://example.com/jobs"), /Greenhouse/);
});

test("filter keeps only matching public jobs", () => {
  const jobs: PublicJob[] = [
    { id: "1", title: "Interface Engineer", location: "Remote", department: "Product", url: "https://example.com/1", applyUrl: "https://example.com/1", requirements: "accessible interfaces" },
    { id: "2", title: "Research Writer", location: "Lagos", department: "Research", url: "https://example.com/2", applyUrl: "https://example.com/2", requirements: "field notes" },
  ];
  assert.deepEqual(filterJobs(jobs, { text: "interface", location: "remote" }).map((job) => job.id), ["1"]);
  assert.deepEqual(filterJobs(jobs, {}).map((job) => job.id), ["1", "2"]);
});

test("a Greenhouse fixture becomes a site that passes the network check", async () => {
  const snapshot = await loadBoard(
    { source: "greenhouse", token: "paperlantern", pageUrl: "https://example.com/paper-lantern" },
    { fetchImpl: async () => new Response(JSON.stringify(fixture), { status: 200 }) },
  );
  assert.equal(snapshot.company, "Paper Lantern");
  assert.equal(snapshot.jobs[0]?.requirements, "Build accessible interfaces. A portfolio is welcome.");
  const dir = await mkdtemp(path.join(tmpdir(), "role-desk-kit-"));
  try {
    const built = await generateSite(snapshot, { out: dir, skillDir: skill });
    assert.equal(built.network, "paperlantern_careers");
    const manifest = JSON.parse(await readFile(path.join(dir, "agent-manifest.json"), "utf8"));
    assert.deepEqual(manifest.actions.agentTools, ["list_jobs", "search_jobs", "get_job", "apply_link"]);
    const vercel = await readFile(path.join(dir, "vercel.json"), "utf8");
    assert.match(vercel, /Access-Control-Allow-Origin/);
    const hocon = await readFile(path.join(dir, "paperlantern_careers.hocon"), "utf8");
    assert.equal(hocon.includes("TODO"), false);
    const check = spawnSync(process.execPath, [
      path.join(skill, "scripts", "build_network.mjs"),
      path.join(dir, "paperlantern_careers.hocon"),
      "--manifest",
      path.join(dir, "agent-manifest.json"),
      "--check",
    ], { encoding: "utf8" });
    assert.equal(check.status, 0, check.stdout + check.stderr);
    const board = await import(pathToFile(path.join(dir, "js", "board.js")));
    const found = board.searchJobs({ text: "interface" });
    assert.equal(found.length, 1);
    assert.equal(found[0].title, "Interface Engineer");
    const link = board.Board.page.applyLink("101");
    assert.equal(link.applyUrl, "https://example.com/paper-lantern/jobs/101");
    assert.match(link.note, /does not submit/);
    assert.equal(board.Board.page.applyLink("missing").ok, false);
    const leaked = JSON.stringify(link);
    assert.equal(leaked.includes("@"), false);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("a live Greenhouse board generates a site", async () => {
  const ref = parseBoardUrl("https://boards-api.greenhouse.io/v1/boards/gitlab/jobs");
  const snapshot = await loadBoard(ref, { limit: 2 });
  assert.ok(snapshot.jobs.length >= 1);
  assert.ok(snapshot.jobs[0]?.title);
  assert.ok(snapshot.jobs[0]?.applyUrl.startsWith("https://"));
  const dir = await mkdtemp(path.join(tmpdir(), "role-desk-gh-"));
  try {
    const built = await generateSite(snapshot, { out: dir, skillDir: skill });
    const jobs = await readFile(path.join(dir, "js", "jobs.js"), "utf8");
    assert.ok(jobs.includes(snapshot.jobs[0]?.title ?? ""));
    const check = spawnSync(process.execPath, [
      path.join(skill, "scripts", "build_network.mjs"),
      path.join(dir, `${built.network}.hocon`),
      "--manifest",
      path.join(dir, "agent-manifest.json"),
      "--check",
    ], { encoding: "utf8" });
    assert.equal(check.status, 0, check.stdout + check.stderr);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("a live Workable board generates a site", async () => {
  const ref = parseBoardUrl("https://apply.workable.com/huggingface");
  const snapshot = await loadBoard(ref, { limit: 2, details: 1 });
  assert.ok(snapshot.jobs.length >= 1);
  assert.equal(snapshot.company.length > 0, true);
  assert.ok(snapshot.jobs[0]?.applyUrl.startsWith("https://"));
  const dir = await mkdtemp(path.join(tmpdir(), "role-desk-wk-"));
  try {
    const built = await generateSite(snapshot, { out: dir, skillDir: skill });
    assert.equal(built.network, "huggingface_careers");
    const board = await import(pathToFile(path.join(dir, "js", "board.js")));
    const link = board.Board.page.applyLink(snapshot.jobs[0]?.id);
    assert.equal(link.ok, true);
    assert.ok(String(link.applyUrl).startsWith("https://"));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

function pathToFile(file: string): string {
  return `file://${file}`;
}
