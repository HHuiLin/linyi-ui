import { promises as fs } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { extractRegistryApi, type ComponentApi } from "./extract-api.ts";
import { writeAgentManifests } from "./agent-manifests.ts";

interface RegistryParamDef {
  key: string;
  label: string;
  type: "range" | "select" | "toggle";
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: { value: string; label: string }[];
  defaultValue: number | string | boolean;
}

interface RegistrySpecCard {
  label: string;
  content: string;
}

interface RegistryMeta {
  slug: string;
  registryName?: string;
  section: "ui" | "motion" | "oriental" | "agents" | "blocks";
  code: string;
  name: string;
  summary: string;
  tier: "free" | "pro";
  blockCategory?: "marketing" | "saas" | "ai" | "oriental";
  stageWidth?: "narrow" | "card" | "wide";
  since: string;
  featuredHome?: boolean;
  dependencies: string[];
  registryDependencies: string[];
  params?: RegistryParamDef[];
  specs?: [RegistrySpecCard, RegistrySpecCard, RegistrySpecCard];
}

const SECTION_ORDER: Record<RegistryMeta["section"], number> = {
  ui: 0,
  motion: 1,
  oriental: 2,
  agents: 3,
  blocks: 4,
};

function parseCodeNumber(code: string): number {
  const match = code.match(/(\d+)/);
  return match ? Number(match[1]) : 999;
}

/**
 * Pro 组件写入前端包时只保留文件头的导入与类型签名，最多 12 行，不含函数体。
 * 过长的导入或接口整段跳过，避免截断在半行上。
 */
function previewSnippet(source: string): string {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  type Stmt = { kind: "import" | "type"; lines: string[] };
  const statements: Stmt[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith("/*")) {
      while (i < lines.length && !lines[i].includes("*/")) i += 1;
      i += 1;
      continue;
    }
    if (!trimmed || trimmed.startsWith("//")) {
      i += 1;
      continue;
    }
    const directive =
      trimmed === '"use client";' ||
      trimmed === "'use client';" ||
      trimmed === '"use server";' ||
      trimmed === "'use server';";
    const isImport = trimmed.startsWith("import ");
    const isType = /^(export\s+)?(type|interface)\b/.test(trimmed);
    if (!directive && !isImport && !isType) break;

    const buf = [lines[i]];
    let braces = (lines[i].match(/\{/g) ?? []).length - (lines[i].match(/\}/g) ?? []).length;
    let parens = (lines[i].match(/\(/g) ?? []).length - (lines[i].match(/\)/g) ?? []).length;
    i += 1;
    const complete = () =>
      braces <= 0 &&
      parens <= 0 &&
      (directive || buf[buf.length - 1].includes(";") || buf[buf.length - 1].trim().endsWith("}"));
    while (i < lines.length && !complete()) {
      buf.push(lines[i]);
      braces += (lines[i].match(/\{/g) ?? []).length - (lines[i].match(/\}/g) ?? []).length;
      parens += (lines[i].match(/\(/g) ?? []).length - (lines[i].match(/\)/g) ?? []).length;
      i += 1;
    }
    statements.push({ kind: isType ? "type" : "import", lines: buf });
  }

  const take = (items: Stmt[], limit: number) => {
    const out: string[] = [];
    for (const item of items) {
      if (out.length + item.lines.length > limit) continue;
      out.push(...item.lines);
    }
    return out;
  };

  const typeLines = take(
    statements.filter((s) => s.kind === "type"),
    12
  );
  const importLines = take(
    statements.filter((s) => s.kind === "import"),
    12 - typeLines.length
  );
  return [...importLines, ...typeLines].join("\n");
}

const ROOT = process.cwd();
const REGISTRY_DIR = path.join(ROOT, "src", "registry");
const PUBLIC_R_DIR = path.join(ROOT, "public", "r");
const PRO_REGISTRY_DIR = path.join(ROOT, ".pro-registry");
const GENERATED_DIR = path.join(ROOT, "src", "generated");
const SITE_URL = "https://linyiui.cn";

// Lightweight zero-filter inline SVG mulberry paper grain fallback for consumer apps (no /paper-grain.png 404)
const PORTABLE_PAPER_GRAIN_DATA_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%235B5349' stroke-opacity='0.28' stroke-width='0.6' stroke-linecap='round'%3E%3Cpath d='M4 11c5-2 9 1 14-1M28 6c4 2 8-1 13 1M49 14c4-1 7 1 11 0M9 28c6 1 11-2 16 0M34 25c5-2 10 1 15-1M5 45c5-1 10 2 15 0M26 42c6 1 11-1 17 1M47 48c4-2 9 1 13-1M14 58c5 1 10-1 16 0M41 59c5-1 9 1 14 0'/%3E%3C/g%3E%3Cg fill='%235B5349' fill-opacity='0.22'%3E%3Ccircle cx='12' cy='18' r='0.6'/%3E%3Ccircle cx='39' cy='14' r='0.5'/%3E%3Ccircle cx='55' cy='31' r='0.6'/%3E%3Ccircle cx='21' cy='36' r='0.5'/%3E%3Ccircle cx='44' cy='52' r='0.6'/%3E%3Ccircle cx='8' cy='54' r='0.5'/%3E%3C/g%3E%3C/svg%3E";

const LINYI_THEME_PATTERNS: RegExp[] = [
  // Component primitive classes defined in linyi-theme
  /\b(?:ui-btn|ui-button-group|ui-input-group|ui-item|ui-native-select|ui-focus-ring|ui-focus-within|ui-invalid-ring|ui-disabled|ui-menu-list|ui-menu-highlight|ui-overlay-grow|ui-select-grow|ui-spinner-dot|ui-spinner-bar|ui-spinner-pulse|lg-btn|lg-clear|lg-dark|lg-accent|lg-ivory|lg-ink|lg-gold|lg-bar|lg-switch|btn-beam|tactile|tactile-accent|tactile-ghost|tactile-track|lacquer-panel|lacquer-thumb|inset-well|spec-slider|metal-scene|metal-card-inner|linyi-diag-stripes|linyi-text-shimmer|linyi-marquee-track|linyi-border-beam|no-scrollbar)\b/,
  // Semantic Tailwind color utilities mapped in @theme inline
  /\b(?:bg|text|border|ring|fill|stroke|from|via|to|divide|outline|shadow)-(?:canvas|surface|surface-2|surface-hover|surface-active|well|inverse|fg|fg-secondary|fg-muted|fg-inverse|line|line-strong|line-well|ink-[1-5]|ink-paper|seal|accent|accent-hover|accent-active|accent-soft|accent-border|accent-fg|success|success-soft|success-border|warning|warning-soft|warning-border|danger|danger-soft|danger-border|info|info-soft|info-border|chart-[1-8])\b/,
  // Semantic radius, control height, shadow, font & z-index utilities
  /\b(?:rounded-(?:panel|well|control|badge|pill)|(?:h|min-h|max-h|w|min-w|size)-control-(?:sm|md|lg)|(?:p|px|py|gap|h)-density-(?:card|cell-x|cell-y|gap|row)|shadow-(?:panel|popover|dialog)|font-(?:serif-ed|kai|mono-num)|z-(?:sticky|header|popover|modal|toast))\b/,
  // Direct CSS custom property references
  /var\(--(?:bg-|surface-|fg-|line-|ink-|seal-|accent|status-|chart-|density-|type-|elevation-|scrim-|og-|beam-|ui-|tactile-|lacquer-|well-surface-|code-surface-|thumb-|metal-|oriental-|groove-|track-|gilt-|radius-|control-h-|panel-shadow|well-shadow|font-|paper-grain-image)/,
];

const THEME_BUNDLE_FILES = [
  "src/styles/tokens.css",
  "src/styles/presets/xuan-paper.css",
  "src/styles/presets/inkstone-obsidian.css",
  "src/styles/primitives.css",
] as const;

function usesLinyiTheme(source: string): boolean {
  return LINYI_THEME_PATTERNS.some((pattern) => pattern.test(source));
}

function makePortableThemeCss(source: string): string {
  return source.replaceAll(
    `url("/paper-grain.png")`,
    `url("${PORTABLE_PAPER_GRAIN_DATA_URI}")`
  );
}

function rewriteImportsForConsumer(source: string, consumerName: string): string {
  return source
    .replaceAll(`from "./component"`, `from "@/components/linyi/${consumerName}"`)
    .replaceAll(`from './component'`, `from "@/components/linyi/${consumerName}"`)
    .replace(
      /from ["']@\/registry\/(?:ui|motion|oriental|agents|blocks)\/([a-z0-9-]+)\/component["']/g,
      `from "@/components/linyi/$1"`
    );
}

async function discoverMetaFiles(dir: string): Promise<string[]> {
  const results: string[] = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await discoverMetaFiles(full)));
    } else if (entry.isFile() && entry.name === "meta.ts") {
      results.push(full);
    }
  }
  return results.sort();
}

async function main() {
  const metaFiles = await discoverMetaFiles(REGISTRY_DIR);
  await fs.mkdir(PUBLIC_R_DIR, { recursive: true });
  await fs.mkdir(GENERATED_DIR, { recursive: true });

  const cnPath = path.join(ROOT, "src", "lib", "cn.ts");
  const cnSource = await fs.readFile(cnPath, "utf8");

  const motionPath = path.join(ROOT, "src", "lib", "motion.ts");
  const motionSource = await fs.readFile(motionPath, "utf8");

  const touchPath = path.join(ROOT, "src", "lib", "touch.ts");
  const touchSource = await fs.readFile(touchPath, "utf8");

  const soundPath = path.join(ROOT, "src", "lib", "sound.ts");
  const soundSource = await fs.readFile(soundPath, "utf8");

  const themeParts = await Promise.all(
    THEME_BUNDLE_FILES.map((relPath) => fs.readFile(path.join(ROOT, relPath), "utf8"))
  );
  const portableThemeSource = makePortableThemeCss(
    `/* Linyi UI Portable Theme Bundle (tokens + presets + primitives) */\n\n${themeParts.join("\n\n")}`
  );

  // Emit shared cn utility item for shadcn registry resolution
  const cnRegistryItem = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "cn",
    type: "registry:lib",
    title: "cn",
    description: "Tailwind CSS class merging helper built on clsx and tailwind-merge.",
    dependencies: ["clsx", "tailwind-merge"],
    files: [
      {
        path: "src/lib/cn.ts",
        target: "lib/cn.ts",
        type: "registry:lib",
        content: cnSource,
      },
    ],
  };
  await fs.writeFile(
    path.join(PUBLIC_R_DIR, "cn.json"),
    JSON.stringify(cnRegistryItem, null, 2) + "\n",
    "utf8"
  );

  // Emit shared motion physics tokens for shadcn registry resolution
  const motionRegistryItem = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "motion",
    type: "registry:lib",
    title: "motion",
    description: "Linyi UI calibrated spring and easing motion presets for Motion React.",
    dependencies: ["motion"],
    files: [
      {
        path: "src/lib/motion.ts",
        target: "lib/motion.ts",
        type: "registry:lib",
        content: motionSource,
      },
    ],
  };
  await fs.writeFile(
    path.join(PUBLIC_R_DIR, "motion.json"),
    JSON.stringify(motionRegistryItem, null, 2) + "\n",
    "utf8"
  );

  // 触控工具：手势起手、方向锁定、点按判定和悬停能力
  const touchRegistryItem = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "touch",
    type: "registry:lib",
    title: "touch",
    description: "Linyi UI gesture helpers: drag slop, axis lock, tap guard, velocity tracking and hover capability.",
    dependencies: [],
    files: [
      {
        path: "src/lib/touch.ts",
        target: "lib/touch.ts",
        type: "registry:lib",
        content: touchSource,
      },
    ],
  };
  await fs.writeFile(
    path.join(PUBLIC_R_DIR, "touch.json"),
    JSON.stringify(touchRegistryItem, null, 2) + "\n",
    "utf8"
  );

  // Emit Web Audio procedural sound engine for shadcn registry resolution
  const soundRegistryItem = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "sound",
    type: "registry:lib",
    title: "sound",
    description: "Zero-asset Web Audio API procedural sound synthesis engine for tactile micro-interactions.",
    dependencies: [],
    files: [
      {
        path: "src/lib/sound.ts",
        target: "lib/sound.ts",
        type: "registry:lib",
        content: soundSource,
      },
    ],
  };
  await fs.writeFile(
    path.join(PUBLIC_R_DIR, "sound.json"),
    JSON.stringify(soundRegistryItem, null, 2) + "\n",
    "utf8"
  );

  // Emit Linyi UI dual-theme tokens, flat hairline controls & thin optical Liquid Glass CSS package
  const themeRegistryItem = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "linyi-theme",
    type: "registry:style",
    title: "Linyi UI 主题样式包",
    description:
      "东方素宣 (#EFECE4) 与端砚黑漆 (#12110F) 双主题变量、Tailwind v4 @theme 映射、同心圆角容器、无材质平面按钮与薄液态玻璃边框流光样式表。",
    dependencies: [],
    cssVars: {
      light: {
        "bg-canvas": "#EFECE4",
        "bg-surface": "#F9F7F1",
        "bg-surface-2": "#F2EEE4",
        "bg-well": "#E5E0D4",
        "fg-primary": "#1F1C18",
        "fg-secondary": "#524B42",
        "fg-muted": "#6B6257",
        accent: "#C23B26",
        "status-success": "#2C6B5E",
      },
      dark: {
        "bg-canvas": "#12110F",
        "bg-surface": "#1A1815",
        "bg-surface-2": "#221F1B",
        "bg-well": "#0D0C0A",
        "fg-primary": "#F3EFE6",
        "fg-secondary": "#B3ACA0",
        "fg-muted": "#948D80",
        accent: "#DA523B",
        "status-success": "#4AA38E",
      },
    },
    files: [
      {
        path: "src/styles/primitives.css",
        target: "styles/linyi-theme.css",
        type: "registry:file",
        content: portableThemeSource,
      },
    ],
  };
  await fs.writeFile(
    path.join(PUBLIC_R_DIR, "linyi-theme.json"),
    JSON.stringify(themeRegistryItem, null, 2) + "\n",
    "utf8"
  );

  const seenRegistryNames = new Set<string>(["cn", "motion", "touch", "sound", "linyi-theme"]);
  const collected: Array<{
    meta: RegistryMeta;
    registryName: string;
    targetPath: string;
    componentFile: string;
    componentCode: string;
    demoCode: string;
    registryUrl: string;
    resolvedRegistryDeps: string[];
  }> = [];

  for (const metaFile of metaFiles) {
    const dir = path.dirname(metaFile);
    const mod = (await import(pathToFileURL(metaFile).href)) as { meta?: RegistryMeta };
    if (!mod.meta) {
      throw new Error(`Missing exported "meta" in ${metaFile}`);
    }
    const meta = mod.meta;
    const registryName = meta.registryName ?? meta.slug;
    if (seenRegistryNames.has(registryName)) {
      throw new Error(
        `Duplicate registryName "${registryName}" found in ${metaFile}. Set a unique meta.registryName.`
      );
    }
    seenRegistryNames.add(registryName);

    const componentFile = path.join(dir, "component.tsx");
    const demoFile = path.join(dir, "demo.tsx");

    const rawComponent = await fs.readFile(componentFile, "utf8");
    const rawDemo = await fs.readFile(demoFile, "utf8");

    const componentCode = rewriteImportsForConsumer(rawComponent, registryName).trimEnd();
    const demoCode = rewriteImportsForConsumer(rawDemo, registryName).trimEnd();
    const targetPath = `components/linyi/${registryName}.tsx`;
    const registryUrl = `/r/${registryName}.json`;

    const autoRegistryDeps: string[] = [];
    if (componentCode.includes(`@/lib/cn`)) {
      autoRegistryDeps.push("cn");
    }
    if (componentCode.includes(`@/lib/motion`)) {
      autoRegistryDeps.push("motion");
    }
    if (componentCode.includes(`@/lib/touch`)) {
      autoRegistryDeps.push("touch");
    }
    if (componentCode.includes(`@/lib/sound`)) {
      autoRegistryDeps.push("sound");
    }
    if (usesLinyiTheme(componentCode)) {
      autoRegistryDeps.push("linyi-theme");
    }
    const resolvedRegistryDeps = Array.from(
      new Set([...autoRegistryDeps, ...meta.registryDependencies])
    );

    collected.push({
      meta,
      registryName,
      targetPath,
      componentFile,
      componentCode,
      demoCode,
      registryUrl,
      resolvedRegistryDeps,
    });
  }

  // 基于 TypeScript 编译器接口提取全部组件的导出符号、属性契约与可编译最小示例
  const apiStartedAt = Date.now();
  const extractedApi = extractRegistryApi(
    ROOT,
    collected.map((c) => ({
      key: `${c.meta.section}/${c.meta.slug}`,
      section: c.meta.section,
      slug: c.meta.slug,
      registryName: c.registryName,
      componentFile: c.componentFile,
    }))
  );
  const apiMap: Record<string, ComponentApi> = {};
  for (const entry of collected) {
    const key = `${entry.meta.section}/${entry.meta.slug}`;
    const api = extractedApi[key];
    // 自有属性缺少注释时，回退使用演播参数面板中的中文标签作为简要说明
    const paramLabels = new Map((entry.meta.params ?? []).map((p) => [p.key, p.label]));
    for (const component of api.components) {
      for (const prop of component.props) {
        if (!prop.description && prop.source === "own" && paramLabels.has(prop.name)) {
          prop.description = paramLabels.get(prop.name);
        }
      }
    }
    apiMap[key] = api;
  }
  const verifiedCount = Object.values(apiMap).filter((a) => a.exampleVerified).length;
  console.log(
    `[api] 已提取 ${collected.length} 个组件属性契约（最小示例通过类型检查 ${verifiedCount}/${collected.length}，耗时 ${Date.now() - apiStartedAt}ms）`
  );

  for (const entry of collected) {
    const { meta, registryName, targetPath, componentFile, componentCode, resolvedRegistryDeps } = entry;
    const api = apiMap[`${meta.section}/${meta.slug}`];
    const fileType = meta.section === "blocks" ? "registry:block" : "registry:ui";
    const fileBase = {
      path: path.relative(ROOT, componentFile),
      target: targetPath,
      type: fileType,
    };
    const itemMeta = {
      slug: meta.slug,
      section: meta.section,
      code: meta.code,
      tier: meta.tier,
      docs: `${SITE_URL}/components/${meta.section}/${meta.slug}`,
      specs: meta.specs ?? [],
      api,
      ...(meta.tier === "pro" ? { requiresLicense: true as const } : {}),
    };
    const registryItem = {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: registryName,
      type: fileType,
      title: meta.name,
      description: meta.summary,
      dependencies: meta.dependencies,
      registryDependencies: resolvedRegistryDeps,
      files: [meta.tier === "pro" ? fileBase : { ...fileBase, content: componentCode + "\n" }],
      meta: itemMeta,
    };

    await fs.writeFile(
      path.join(PUBLIC_R_DIR, `${registryName}.json`),
      JSON.stringify(registryItem, null, 2) + "\n",
      "utf8"
    );

    if (meta.tier === "pro") {
      const snippet = previewSnippet(componentCode);
      if (/export\s+(?:async\s+)?function\s+|export\s+const\s+\w+\s*=/.test(snippet)) {
        throw new Error(`[registry] ${registryName} 的签名预览含有实现，已中止`);
      }
      await fs.mkdir(PRO_REGISTRY_DIR, { recursive: true });
      const privateItem = {
        ...registryItem,
        files: [{ ...fileBase, content: componentCode + "\n" }],
      };
      await fs.writeFile(
        path.join(PRO_REGISTRY_DIR, `${registryName}.json`),
        JSON.stringify(privateItem, null, 2) + "\n",
        "utf8"
      );
    }
  }

  // Sort deterministically by section order (ui -> motion -> agents -> blocks), then code number
  collected.sort((a, b) => {
    const secDiff = SECTION_ORDER[a.meta.section] - SECTION_ORDER[b.meta.section];
    if (secDiff !== 0) return secDiff;
    const numDiff = parseCodeNumber(a.meta.code) - parseCodeNumber(b.meta.code);
    if (numDiff !== 0) return numDiff;
    return a.meta.code.localeCompare(b.meta.code, "en");
  });

  // Emit root shadcn registry.json index
  const registryIndex = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "linyi-ui",
    homepage: "https://linyiui.cn",
    items: [
      {
        name: "cn",
        type: "registry:lib",
        title: "cn",
        description: cnRegistryItem.description,
        dependencies: cnRegistryItem.dependencies,
        files: [{ path: "src/lib/cn.ts", target: "lib/cn.ts", type: "registry:lib" }],
      },
      {
        name: "motion",
        type: "registry:lib",
        title: "motion",
        description: motionRegistryItem.description,
        dependencies: motionRegistryItem.dependencies,
        files: [{ path: "src/lib/motion.ts", target: "lib/motion.ts", type: "registry:lib" }],
      },
      {
        name: "touch",
        type: "registry:lib",
        title: "touch",
        description: touchRegistryItem.description,
        dependencies: touchRegistryItem.dependencies,
        files: [{ path: "src/lib/touch.ts", target: "lib/touch.ts", type: "registry:lib" }],
      },
      {
        name: "sound",
        type: "registry:lib",
        title: "sound",
        description: soundRegistryItem.description,
        dependencies: soundRegistryItem.dependencies,
        files: [{ path: "src/lib/sound.ts", target: "lib/sound.ts", type: "registry:lib" }],
      },
      {
        name: "linyi-theme",
        type: "registry:style",
        title: themeRegistryItem.title,
        description: themeRegistryItem.description,
        dependencies: themeRegistryItem.dependencies,
        files: [
          {
            path: "src/styles/primitives.css",
            target: "styles/linyi-theme.css",
            type: "registry:file",
          },
        ],
      },
      ...collected.map(({ meta, registryName, targetPath, resolvedRegistryDeps }) => ({
        name: registryName,
        type: meta.section === "blocks" ? "registry:block" : "registry:ui",
        title: meta.name,
        description: meta.summary,
        dependencies: meta.dependencies,
        registryDependencies: resolvedRegistryDeps,
        files: [
          {
            path: `src/registry/${meta.section}/${meta.slug}/component.tsx`,
            target: targetPath,
            type: meta.section === "blocks" ? "registry:block" : "registry:ui",
          },
        ],
        meta: {
          slug: meta.slug,
          section: meta.section,
          code: meta.code,
          tier: meta.tier,
          exports: apiMap[`${meta.section}/${meta.slug}`].exports
            .filter((e) => e.kind !== "type")
            .map((e) => e.name),
        },
      })),
    ],
  };

  await fs.writeFile(
    path.join(PUBLIC_R_DIR, "registry.json"),
    JSON.stringify(registryIndex, null, 2) + "\n",
    "utf8"
  );

  // Emit typed TypeScript module with real component/demo sources for the docs site (Single Source of Truth)
  const sourcesMap: Record<
    string,
    {
      slug: string;
      registryName: string;
      section: RegistryMeta["section"];
      targetPath: string;
      registryUrl: string;
      dependencies: string[];
      registryDependencies: string[];
      tier: RegistryMeta["tier"];
      previewSnippet: string;
      componentCode: string;
      demoCode: string;
    }
  > = {};

  for (const entry of collected) {
    const key = `${entry.meta.section}/${entry.meta.slug}`;
    const isPro = entry.meta.tier === "pro";
    sourcesMap[key] = {
      slug: entry.meta.slug,
      registryName: entry.registryName,
      section: entry.meta.section,
      targetPath: entry.targetPath,
      registryUrl: entry.registryUrl,
      dependencies: entry.meta.dependencies,
      registryDependencies: entry.resolvedRegistryDeps,
      tier: entry.meta.tier,
      previewSnippet: isPro ? previewSnippet(entry.componentCode) : "",
      componentCode: isPro ? "" : entry.componentCode,
      demoCode: isPro ? "" : entry.demoCode,
    };
  }

  const generatedItemsTs = `/* eslint-disable */
// AUTO-GENERATED BY scripts/build-registry.ts — DO NOT EDIT MANUALLY.

import type { RegistryMeta } from "@/registry/types";

export const REGISTRY_ITEMS: RegistryMeta[] = ${JSON.stringify(
    collected.map((c) => c.meta),
    null,
    2
  )};
`;

  await fs.writeFile(path.join(GENERATED_DIR, "registry-items.ts"), generatedItemsTs, "utf8");

  const generatedTs = `/* eslint-disable */
// AUTO-GENERATED BY scripts/build-registry.ts — DO NOT EDIT MANUALLY.

export { REGISTRY_ITEMS } from "./registry-items";
import type { RegistryMeta } from "@/registry/types";

export interface GeneratedRegistrySource {
  slug: string;
  registryName: string;
  section: RegistryMeta["section"];
  targetPath: string;
  registryUrl: string;
  dependencies: string[];
  registryDependencies: string[];
  tier: RegistryMeta["tier"];
  previewSnippet: string;
  componentCode: string;
  demoCode: string;
}

export const REGISTRY_SOURCES: Record<string, GeneratedRegistrySource> = ${JSON.stringify(
    sourcesMap,
    null,
    2
  )};

export function getRegistrySource(
  section: string,
  slug: string
): GeneratedRegistrySource | undefined {
  return REGISTRY_SOURCES[\`\${section}/\${slug}\`];
}
`;

  await fs.writeFile(path.join(GENERATED_DIR, "registry-sources.ts"), generatedTs, "utf8");

  // 全量属性契约：供组件详情页接口表、/llms-full.txt 与 MCP 服务读取
  const registryApiJson = {
    name: "linyi-ui",
    homepage: SITE_URL,
    generatedBy: "scripts/build-registry.ts",
    items: collected.map(({ meta, registryName }) => ({
      name: registryName,
      slug: meta.slug,
      section: meta.section,
      code: meta.code,
      title: meta.name,
      tier: meta.tier,
      ...apiMap[`${meta.section}/${meta.slug}`],
    })),
  };
  await fs.writeFile(
    path.join(PUBLIC_R_DIR, "registry-api.json"),
    JSON.stringify(registryApiJson, null, 2) + "\n",
    "utf8"
  );

  const generatedApiTs = `/* eslint-disable */
// AUTO-GENERATED BY scripts/build-registry.ts — DO NOT EDIT MANUALLY.

import type { ComponentApi } from "@/registry/api-types";

export const REGISTRY_API: Record<string, ComponentApi> = ${JSON.stringify(apiMap, null, 2)};

export function getRegistryApi(section: string, slug: string): ComponentApi | undefined {
  return REGISTRY_API[\`\${section}/\${slug}\`];
}
`;
  await fs.writeFile(path.join(GENERATED_DIR, "registry-api.ts"), generatedApiTs, "utf8");

  // 主题预设与设计规范清单：供 MCP 服务 list_presets / get_design_rules 读取
  await writeAgentManifests(ROOT, PUBLIC_R_DIR, SITE_URL);

  const proNames = collected.filter((entry) => entry.meta.tier === "pro").map((entry) => entry.registryName);
  for (const name of proNames) {
    const publicFile = JSON.parse(await fs.readFile(path.join(PUBLIC_R_DIR, `${name}.json`), "utf8")) as {
      files?: Array<{ content?: string }>;
      meta?: { requiresLicense?: boolean };
    };
    const leaked = (publicFile.files ?? []).some((file) => typeof file.content === "string" && file.content.length > 0);
    if (leaked || publicFile.meta?.requiresLicense !== true) {
      throw new Error(`[registry] 公开清单 ${name}.json 仍包含实现或缺少 requiresLicense`);
    }
    const privateFile = JSON.parse(await fs.readFile(path.join(PRO_REGISTRY_DIR, `${name}.json`), "utf8")) as {
      files?: Array<{ content?: string }>;
    };
    if (!privateFile.files?.[0]?.content) {
      throw new Error(`[registry] 私有清单 ${name}.json 缺少完整源码`);
    }
  }

  console.log(
    `[registry] Built ${collected.length} items -> public/r/registry.json & src/generated/registry-sources.ts（Pro ${proNames.length} 项仅写入 .pro-registry/）`
  );
}

main().catch((err) => {
  console.error("[registry] Build failed:", err);
  process.exit(1);
});
