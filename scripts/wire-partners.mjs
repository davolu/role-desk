// Point the three sites at their public HTTPS origins, then rebuild.
//
//   node scripts/wire-partners.mjs \
//     --desk https://role-desk.example \
//     --harborline https://harborline.example \
//     --fieldnote https://fieldnote.example
//
// Local defaults are http://127.0.0.1:8080, http://localhost:8081 and http://[::1]:8082.

import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

function arg(name) {
  const index = process.argv.indexOf(name);
  if (index < 0 || !process.argv[index + 1]) {
    console.error("Need --desk, --harborline and --fieldnote, each an https origin with no path.");
    process.exit(2);
  }
  const origin = process.argv[index + 1].replace(/\/$/, "");
  const url = new URL(origin);
  if (url.protocol !== "https:" || url.pathname !== "/") {
    console.error(`${name} must be an https origin, such as https://desk.example`);
    process.exit(2);
  }
  return url.origin;
}

const desk = arg("--desk");
const harborline = arg("--harborline");
const fieldnote = arg("--fieldnote");
const files = [
  "apps/candidate/desk.hocon",
  "apps/candidate/agent-manifest.json",
  "apps/candidate/js/partners.js",
  "apps/employer-a/js/brand.js",
  "apps/employer-b/js/brand.js",
];
const replacements = [
  ["http://127.0.0.1:8080", desk],
  ["http://localhost:8081", harborline],
  ["http://[::1]:8082", fieldnote],
];
for (const file of files) {
  let text = readFileSync(file, "utf8");
  for (const [from, to] of replacements) text = text.split(from).join(to);
  writeFileSync(file, text);
}
const build = spawnSync(process.execPath, ["scripts/build-all.mjs"], { stdio: "inherit" });
process.exit(build.status ?? 1);
