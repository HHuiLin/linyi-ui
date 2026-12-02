import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { highlightCodeHtml } from "../src/lib/highlight-code.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const previewDir = path.join(root, "src/components/previews");

const importPattern =
  /import\("(@\/registry\/(ui|motion|oriental|agents|blocks)\/([^"/]+)\/demo)"\)[\s\S]*?default:\s*(?:m|mod)\.(\w+)/g;

async function writeDetailDemos() {
  const names = (await readdir(previewDir)).filter((name) => name.endsWith("-previews.tsx"));
  const entries = new Map();
  for (const name of names) {
    const text = await readFile(path.join(previewDir, name), "utf8");
    for (const match of text.matchAll(importPattern)) {
      const specifier = match[1];
      const key = `${match[2]}/${match[3]}`;
      const exportName = match[4];
      if (entries.has(key) && entries.get(key).exportName !== exportName) {
        throw new Error(`演示入口冲突：${key}`);
      }
      entries.set(key, { specifier, exportName });
    }
  }

  const lines = [...entries.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(
      ([key, item]) =>
        `  "${key}": () => import("${item.specifier}").then((mod) => mod.${item.exportName}),`,
    );

  const file = `import type { ComponentType } from "react";

type AnyDemo = ComponentType<Record<string, unknown>>;

/**
 * 详情页只取当前这一个演示，构建时写进页面。
 * 由 scripts/prepare-detail-assets.mjs 根据预览注册表生成。
 */
const loaders: Record<string, () => Promise<AnyDemo>> = {
${lines.join("\n")}
};

export async function loadDetailDemo(section: string, slug: string): Promise<AnyDemo | null> {
  const load = loaders[\`\${section}/\${slug}\`];
  if (!load) return null;
  return load();
}
`;
  await writeFile(path.join(root, "src/components/previews/detail-demo.ts"), file);
  console.log(`[detail] ${entries.size} demos`);
}

async function readRegistrySources() {
  const text = await readFile(path.join(root, "src/generated/registry-sources.ts"), "utf8");
  const start = text.indexOf("export const REGISTRY_SOURCES");
  const brace = text.indexOf("{", start);
  const end = text.lastIndexOf("};");
  return JSON.parse(text.slice(brace, end + 1));
}

async function writeDemoSources() {
  const sources = await readRegistrySources();
  let count = 0;
  for (const source of Object.values(sources)) {
    if (!source.demoCode) continue;
    const dir = path.join(root, "public/sources", source.section, source.slug);
    await mkdir(dir, { recursive: true });
    await writeFile(
      path.join(dir, "demo.json"),
      JSON.stringify({ text: source.demoCode, html: highlightCodeHtml(source.demoCode) }),
    );
    count += 1;
  }
  console.log(`[sources] ${count} demo files`);
}

await writeDetailDemos();
await writeDemoSources();
