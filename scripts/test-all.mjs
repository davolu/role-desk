// Run the site action tests and the careers kit tests.
import { spawnSync } from "node:child_process";

const steps = [
  [process.execPath, ["--test", "apps/candidate/tests/agentified.test.mjs", "apps/employer-a/tests/agentified.test.mjs", "apps/employer-b/tests/agentified.test.mjs"]],
  [process.execPath, ["--experimental-strip-types", "--test", "packages/careers-kit/test/kit.test.ts"]],
];
for (const [command, args] of steps) {
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
