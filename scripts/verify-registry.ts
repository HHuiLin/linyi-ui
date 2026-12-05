/**
 * 源码清单完整性校验：在 registry:build 之前执行，任一规则不满足即以非零状态退出。
 * 校验项：三件套文件、元数据字段与目录一致、编号前缀与唯一性、注册名与中文名唯一、
 * 演示导出、预览注册、npm 依赖声明完整、组件源码无裸 #hex 色值（仅允许作为 var() 回退值）。
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { RegistryMeta, RegistrySection } from "../src/registry/types.ts";

const ROOT = process.cwd();
const REGISTRY_DIR = path.join(ROOT, "src", "registry");
const SECTIONS: RegistrySection[] = ["ui", "motion", "oriental", "agents", "blocks"];
const CODE_PREFIX: Record<RegistrySection, string> = {
  ui: "U",
  motion: "M",
  oriental: "E",
  agents: "A",
  blocks: "B",
};
const PREVIEW_FILE: Record<RegistrySection, string> = {
  ui: "ui-previews.tsx",
  motion: "motion-previews.tsx",
  oriental: "oriental-previews.tsx",
  agents: "agent-previews.tsx",
  blocks: "block-previews.tsx",
};
const REQUIRED_FILES = ["meta.ts", "component.tsx", "demo.tsx"];
const BLOCK_CATEGORIES = new Set(["marketing", "saas", "ai", "oriental"]);
const STAGE_WIDTHS = new Set(["narrow", "card", "wide"]);
// 运行时由宿主项目提供、无需写入 dependencies 的模块
const IMPLICIT_PACKAGES = new Set(["react", "react-dom"]);
// 存量器物材质算法常量基线：只允许减少、不允许新增；新组件一律为 0
const HEX_BASELINE_FILE = path.join(ROOT, "scripts", "hex-baseline.json");
const UPDATE_BASELINE = process.argv.includes("--update-hex-baseline");

interface Problem {
  item: string;
  rule: string;
  detail: string;
}

function packageNameOf(specifier: string): string | null {
  if (specifier.startsWith(".") || specifier.startsWith("@/") || specifier.startsWith("node:")) return null;
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

/**
 * 查找不在 var(--x, #hex) 回退位置的裸色值。注释中的色值忽略；
 * 带「verify-registry: allow-hex」标记的行，以及 allow-hex-start / allow-hex-end 之间的区块视为已说明理由的豁免。
 */
function findBareHex(source: string): string[] {
  // 块注释替换为等量换行，保留行号
  const withoutBlockComments = source.replace(/\/\*[\s\S]*?\*\//g, (m) =>
    m.includes("verify-registry: allow-hex") ? m.replace(/[^\n]/g, " ") + " verify-registry: allow-hex" : m.replace(/[^\n]/g, "")
  );
  const rawLines = source.split("\n");
  const lines = withoutBlockComments.split("\n");
  const hits: string[] = [];
  let inAllowBlock = false;
  lines.forEach((line, index) => {
    const raw = rawLines[index] ?? "";
    if (raw.includes("verify-registry: allow-hex-start")) {
      inAllowBlock = true;
      return;
    }
    if (raw.includes("verify-registry: allow-hex-end")) {
      inAllowBlock = false;
      return;
    }
    if (inAllowBlock || raw.includes("verify-registry: allow-hex") || line.includes("verify-registry: allow-hex")) return;
    const code = line.replace(/(^|[^:"'`])\/\/.*$/, "$1");
    for (const match of code.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
      const before = code.slice(Math.max(0, (match.index ?? 0) - 60), match.index);
      if (!/var\(\s*--[\w-]+\s*,\s*$/.test(before)) hits.push(`${match[0]}（第 ${index + 1} 行）`);
    }
  });
  return hits;
}

async function exists(file: string): Promise<boolean> {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const problems: Problem[] = [];
  const seenRegistryNames = new Map<string, string>();
  const seenNames = new Map<string, string>();
  const seenCodes = new Map<string, string>();
  const previewSources = new Map<RegistrySection, string>();
  for (const section of SECTIONS) {
    previewSources.set(
      section,
      await fs.readFile(path.join(ROOT, "src", "components", "previews", PREVIEW_FILE[section]), "utf8")
    );
  }

  const hexBaseline: Record<string, number> = (await exists(HEX_BASELINE_FILE))
    ? JSON.parse(await fs.readFile(HEX_BASELINE_FILE, "utf8")).items ?? {}
    : {};
  const nextBaseline: Record<string, number> = {};

  const proBlockSlugs = new Set<string>();
  let count = 0;
  for (const section of SECTIONS) {
    const sectionDir = path.join(REGISTRY_DIR, section);
    const entries = (await fs.readdir(sectionDir, { withFileTypes: true })).filter((e) => e.isDirectory());
    for (const entry of entries) {
      const slug = entry.name;
      const key = `${section}/${slug}`;
      const dir = path.join(sectionDir, slug);
      count += 1;

      const missing: string[] = [];
      for (const file of REQUIRED_FILES) {
        if (!(await exists(path.join(dir, file)))) missing.push(file);
      }
      if (missing.length) {
        problems.push({ item: key, rule: "三件套文件", detail: `缺少 ${missing.join("、")}` });
        continue;
      }

      const mod = (await import(pathToFileURL(path.join(dir, "meta.ts")).href)) as { meta?: RegistryMeta };
      const meta = mod.meta;
      if (!meta) {
        problems.push({ item: key, rule: "元数据导出", detail: "meta.ts 未导出 meta" });
        continue;
      }
      if (meta.slug !== slug) problems.push({ item: key, rule: "元数据一致", detail: `slug 为 ${meta.slug}，与目录名不一致` });
      if (meta.section !== section) problems.push({ item: key, rule: "元数据一致", detail: `section 为 ${meta.section}，与所在目录不一致` });
      for (const field of ["name", "summary", "code"] as const) {
        if (!meta[field]?.trim()) problems.push({ item: key, rule: "元数据字段", detail: `${field} 为空` });
      }
      if (!/^[A-Z]\.\d{2,}$/.test(meta.code) || !meta.code.startsWith(`${CODE_PREFIX[section]}.`)) {
        problems.push({ item: key, rule: "编号格式", detail: `编号 ${meta.code} 应为 ${CODE_PREFIX[section]}.NN` });
      }
      if (section === "blocks") {
        if (meta.tier === "pro") proBlockSlugs.add(slug);
        if (!meta.blockCategory || !BLOCK_CATEGORIES.has(meta.blockCategory)) {
          problems.push({
            item: key,
            rule: "区块分类",
            detail: `blockCategory 必须为 marketing、saas、ai、oriental 之一，当前为 ${meta.blockCategory ?? "空"}`,
          });
        }
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.since ?? "") || Number.isNaN(Date.parse(meta.since))) {
        problems.push({ item: key, rule: "上线日期", detail: `since 应为 YYYY-MM-DD，当前为 ${meta.since ?? "空"}` });
      }
      if (meta.stageWidth && !STAGE_WIDTHS.has(meta.stageWidth)) {
        problems.push({ item: key, rule: "预览宽度", detail: `stageWidth「${meta.stageWidth}」不在 narrow、card、wide 中` });
      }

      const registryName = meta.registryName ?? meta.slug;
      for (const [map, value, rule] of [
        [seenRegistryNames, registryName, "注册名唯一"],
        [seenNames, meta.name, "中文名唯一"],
        [seenCodes, meta.code, "编号唯一"],
      ] as const) {
        const prev = map.get(value);
        if (prev) problems.push({ item: key, rule, detail: `「${value}」已被 ${prev} 使用` });
        else map.set(value, key);
      }

      const demoSource = await fs.readFile(path.join(dir, "demo.tsx"), "utf8");
      if (!/export function \w+Demo\b/.test(demoSource)) {
        problems.push({ item: key, rule: "演示导出", detail: "demo.tsx 未导出以 Demo 结尾的组件" });
      }

      const previewSource = previewSources.get(section)!;
      if (!previewSource.includes(`@/registry/${section}/${slug}/demo`)) {
        problems.push({ item: key, rule: "预览注册", detail: `未在 ${PREVIEW_FILE[section]} 中注册演示` });
      }

      const componentSource = await fs.readFile(path.join(dir, "component.tsx"), "utf8");
      const imported = new Set<string>();
      for (const m of componentSource.matchAll(/(?:import|export)[^"']*?from\s+["']([^"']+)["']|import\s+["']([^"']+)["']/g)) {
        const pkg = packageNameOf(m[1] ?? m[2]);
        if (pkg && !IMPLICIT_PACKAGES.has(pkg)) imported.add(pkg);
      }
      const undeclared = [...imported].filter((pkg) => !meta.dependencies.includes(pkg));
      if (undeclared.length) {
        problems.push({ item: key, rule: "依赖声明", detail: `组件源码引用了未声明的依赖：${undeclared.join("、")}` });
      }

      const bareHex = findBareHex(componentSource);
      const allowed = hexBaseline[key] ?? 0;
      if (bareHex.length > 0 && (UPDATE_BASELINE || bareHex.length <= allowed)) {
        nextBaseline[key] = bareHex.length;
      } else if (bareHex.length) {
        problems.push({
          item: key,
          rule: "裸色值回归",
          detail: `组件源码出现 ${bareHex.length} 处裸 #hex 色值（基线允许 ${allowed} 处）：${bareHex.slice(0, 5).join("、")}，请改用语义变量或 var(--x, #hex) 回退写法`,
        });
      }
    }
  }

  // `/pro` 的区块索引与卡片墙按用途分组：每个 Pro 区块恰好归一组，分组里只放 Pro 区块
  const proIndex = (await import(pathToFileURL(path.join(ROOT, "src", "data", "pro-index.ts")).href)) as {
    PRO_GROUPS: readonly { id: string; slugs: readonly string[] }[];
  };
  const grouped = new Map<string, number>();
  for (const group of proIndex.PRO_GROUPS) {
    for (const slug of group.slugs) grouped.set(slug, (grouped.get(slug) ?? 0) + 1);
  }
  for (const slug of proBlockSlugs) {
    if (!grouped.has(slug)) {
      problems.push({ item: `blocks/${slug}`, rule: "Pro 用途分组", detail: "没有写进 src/data/pro-index.ts" });
    }
  }
  for (const [slug, times] of grouped) {
    if (!proBlockSlugs.has(slug)) {
      problems.push({ item: `blocks/${slug}`, rule: "Pro 用途分组", detail: "分组里的条目不是 Pro 区块" });
    } else if (times > 1) {
      problems.push({ item: `blocks/${slug}`, rule: "Pro 用途分组", detail: `在 src/data/pro-index.ts 里出现了 ${times} 次` });
    }
  }

  // 基线随清理自动收紧：数量减少后写回，保证后续不再回升
  const baselineChanged = JSON.stringify(nextBaseline) !== JSON.stringify(hexBaseline);
  if (problems.length === 0 && baselineChanged) {
    await fs.writeFile(
      HEX_BASELINE_FILE,
      JSON.stringify(
        {
          description: "存量器物材质算法常量中的裸色值数量基线，由 scripts/verify-registry.ts 维护，只允许减少。",
          items: nextBaseline,
        },
        null,
        2
      ) + "\n",
      "utf8"
    );
    console.log(`[verify] 已更新裸色值基线：${Object.keys(nextBaseline).length} 个存量组件`);
  }

  if (problems.length) {
    console.error(`[verify] 源码清单校验未通过，共 ${problems.length} 项问题：`);
    for (const p of problems) console.error(`  - ${p.item} ［${p.rule}］${p.detail}`);
    process.exit(1);
  }
  console.log(`[verify] 源码清单校验通过：${count} 个组件，三件套、元数据、编号、命名、预览注册、依赖声明与裸色值检查全部满足。`);
}

main().catch((err) => {
  console.error("[verify] 校验脚本执行失败：", err);
  process.exit(1);
});
