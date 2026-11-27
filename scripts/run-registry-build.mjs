import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

// 用法：node scripts/run-registry-build.mjs [build-registry.ts | verify-registry.ts] [...参数]
const [scriptName = "build-registry.ts", ...scriptArgs] = process.argv.slice(2);
const [major, minor] = process.versions.node.split(".").map(Number);
const supportsStripTypes = major > 22 || (major === 22 && minor >= 6);

if (supportsStripTypes) {
  const res = spawnSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--no-warnings=MODULE_TYPELESS_PACKAGE_JSON",
      path.join(process.cwd(), "scripts", scriptName),
      ...scriptArgs,
    ],
    { stdio: "inherit" }
  );
  process.exit(res.status ?? 1);
}

if (scriptName === "verify-registry.ts") {
  console.log(
    `[verify] Node ${process.versions.node} 不支持 --experimental-strip-types，跳过源码清单校验（本地 Node >=22.6 构建时会执行）。`
  );
  process.exit(0);
}

const hasGenerated =
  existsSync(path.join(process.cwd(), "src", "generated", "registry-sources.ts")) &&
  existsSync(path.join(process.cwd(), "src", "generated", "registry-items.ts")) &&
  existsSync(path.join(process.cwd(), "src", "generated", "registry-api.ts")) &&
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
