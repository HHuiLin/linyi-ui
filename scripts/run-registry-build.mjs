import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const [major, minor] = process.versions.node.split(".").map(Number);
const supportsStripTypes = major > 22 || (major === 22 && minor >= 6);

if (supportsStripTypes) {
  const res = spawnSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--no-warnings=MODULE_TYPELESS_PACKAGE_JSON",
      path.join(process.cwd(), "scripts", "build-registry.ts"),
    ],
    { stdio: "inherit" }
  );
  process.exit(res.status ?? 1);
}

const hasGenerated =
  existsSync(path.join(process.cwd(), "src", "generated", "registry-sources.ts")) &&
  existsSync(path.join(process.cwd(), "src", "generated", "registry-items.ts")) &&
  existsSync(path.join(process.cwd(), "public", "r", "registry.json"));

if (hasGenerated) {
  console.log(
    `[registry] Node ${process.versions.node} does not support --experimental-strip-types; using prebuilt registry artifacts.`
  );
  process.exit(0);
}

console.error(
  `[registry] Node >=22.6 is required to rebuild registry from TypeScript (current: ${process.versions.node}).`
);
process.exit(1);
