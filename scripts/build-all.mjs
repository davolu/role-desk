// Rebuild every committed network and the public jobs.json files.
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { JOBS as harborJobs, publicJob as harborJob } from "../apps/employer-a/js/jobs.js";
import { JOBS as fieldJobs, publicJob as fieldJob } from "../apps/employer-b/js/jobs.js";

const check = process.argv.includes("--check");
const skill = "vendor/agentify-website/scripts/build_network.mjs";
const sites = [
  ["apps/candidate/desk.hocon", "apps/candidate/agent-manifest.json"],
  ["apps/employer-a/harborline_careers.hocon", "apps/employer-a/agent-manifest.json"],
  ["apps/employer-b/fieldnote_careers.hocon", "apps/employer-b/agent-manifest.json"],
];

writeFileSync("apps/employer-a/jobs.json", `${JSON.stringify(harborJobs.map(harborJob), null, 2)}\n`);
writeFileSync("apps/employer-b/jobs.json", `${JSON.stringify(fieldJobs.map(fieldJob), null, 2)}\n`);

let failed = 0;
for (const [hocon, manifest] of sites) {
  const args = [skill, hocon, "--manifest", manifest];
  if (check) args.push("--check");
  const result = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (result.status !== 0) failed += 1;
}
process.exit(failed === 0 ? 0 : 1);
