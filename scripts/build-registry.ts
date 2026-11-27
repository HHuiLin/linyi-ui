import { promises as fs } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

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
  isNew?: boolean;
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

const ROOT = process.cwd();
const REGISTRY_DIR = path.join(ROOT, "src", "registry");
const PUBLIC_R_DIR = path.join(ROOT, "public", "r");
const GENERATED_DIR = path.join(ROOT, "src", "generated");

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

  const soundPath = path.join(ROOT, "src", "lib", "sound.ts");
  const soundSource = await fs.readFile(soundPath, "utf8");

  const themePath = path.join(ROOT, "src", "app", "globals.css");
  const themeSource = await fs.readFile(themePath, "utf8");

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

  // Emit Linyi UI dual-theme tokens & 5-layer optical Liquid Glass CSS package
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
        "fg-secondary": "#5B5349",
        "fg-muted": "#8C8376",
        accent: "#C23B26",
        "status-success": "#2C6B5E",
      },
      dark: {
        "bg-canvas": "#12110F",
        "bg-surface": "#1A1815",
        "bg-surface-2": "#221F1B",
        "bg-well": "#0D0C0A",
        "fg-primary": "#F3EFE6",
        "fg-secondary": "#A9A295",
        "fg-muted": "#736D61",
        accent: "#DA523B",
        "status-success": "#4AA38E",
      },
    },
    files: [
      {
        path: "src/app/globals.css",
        target: "styles/linyi-theme.css",
        type: "registry:file",
        content: themeSource,
      },
    ],
  };
  await fs.writeFile(
    path.join(PUBLIC_R_DIR, "linyi-theme.json"),
    JSON.stringify(themeRegistryItem, null, 2) + "\n",
    "utf8"
  );

  const seenRegistryNames = new Set<string>(["cn", "motion", "sound", "linyi-theme"]);
  const collected: Array<{
    meta: RegistryMeta;
    registryName: string;
    targetPath: string;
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

    const autoRegistryDeps = ["cn"];
    if (componentCode.includes(`@/lib/motion`)) {
      autoRegistryDeps.push("motion");
    }
    if (componentCode.includes(`@/lib/sound`)) {
      autoRegistryDeps.push("sound");
    }
    const resolvedRegistryDeps = Array.from(
      new Set([...autoRegistryDeps, ...meta.registryDependencies])
    );

    const registryItem = {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: registryName,
      type: meta.section === "blocks" ? "registry:block" : "registry:ui",
      title: meta.name,
      description: meta.summary,
      dependencies: meta.dependencies,
      registryDependencies: resolvedRegistryDeps,
      files: [
        {
          path: path.relative(ROOT, componentFile),
          target: targetPath,
          type: meta.section === "blocks" ? "registry:block" : "registry:ui",
          content: componentCode + "\n",
        },
      ],
    };

    await fs.writeFile(
      path.join(PUBLIC_R_DIR, `${registryName}.json`),
      JSON.stringify(registryItem, null, 2) + "\n",
      "utf8"
    );

    collected.push({
      meta,
      registryName,
      targetPath,
      componentCode,
      demoCode,
      registryUrl,
      resolvedRegistryDeps,
    });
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
            path: "src/app/globals.css",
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
      componentCode: string;
      demoCode: string;
    }
  > = {};

  for (const entry of collected) {
    const key = `${entry.meta.section}/${entry.meta.slug}`;
    sourcesMap[key] = {
      slug: entry.meta.slug,
      registryName: entry.registryName,
      section: entry.meta.section,
      targetPath: entry.targetPath,
      registryUrl: entry.registryUrl,
      dependencies: entry.meta.dependencies,
      registryDependencies: entry.resolvedRegistryDeps,
      componentCode: entry.componentCode,
      demoCode: entry.demoCode,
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

  console.log(
    `[registry] Built ${collected.length} items -> public/r/registry.json & src/generated/registry-sources.ts`
  );
}

main().catch((err) => {
  console.error("[registry] Build failed:", err);
  process.exit(1);
});
