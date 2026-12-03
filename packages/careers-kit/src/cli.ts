// Command line for the careers kit.
// Copyright 2026 David Oluyale
//
//   node --experimental-strip-types src/cli.ts --board <url> --out <folder> [--limit N] [--details N] [--force]

import { loadBoard, parseBoardUrl } from "./boards.ts";
import { generateSite } from "./generate.ts";

function arg(name: string, argv: string[]): string | undefined {
  const index = argv.indexOf(name);
  if (index < 0) return undefined;
  return argv[index + 1];
}

const argv = process.argv.slice(2);
const board = arg("--board", argv);
const out = arg("--out", argv);
if (!board || !out || argv.includes("--help")) {
  console.log("Usage: careers-kit --board <greenhouse-or-workable-url> --out <folder> [--limit N] [--details N] [--force]");
  process.exit(board && out ? 0 : 2);
}

const ref = parseBoardUrl(board);
const limit = arg("--limit", argv);
const details = arg("--details", argv);
const snapshot = await loadBoard(ref, {
  limit: limit ? Number(limit) : undefined,
  details: details ? Number(details) : undefined,
});
if (!snapshot.jobs.length) {
  console.error(`No public jobs were returned for ${ref.source} board "${ref.token}".`);
  process.exit(1);
}
const built = await generateSite(snapshot, { out, force: argv.includes("--force") });
console.log(`Wrote ${snapshot.jobs.length} roles for ${snapshot.company} to ${built.out}`);
console.log(`Network name: ${built.network}`);
