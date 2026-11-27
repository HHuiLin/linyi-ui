import type { ComponentType } from "react";

export interface DemoEntry {
  key: string;
  section: string;
  slug: string;
  load: () => Promise<ComponentType<Record<string, unknown>>>;
}

const modules = import.meta.glob<Record<string, unknown>>("/src/registry/*/*/demo.tsx");

/** 全部组件演示入口：按 `<section>/<slug>` 索引，取模块中第一个以 Demo 结尾的导出 */
export const DEMOS: DemoEntry[] = Object.entries(modules)
  .map(([file, loader]) => {
    const [, , , section, slug] = file.split("/");
    return {
      key: `${section}/${slug}`,
      section,
      slug,
      load: async () => {
        const mod = await loader();
        const name = Object.keys(mod).find((k) => /Demo$/.test(k) && typeof mod[k] === "function");
        if (!name) throw new Error(`${file} 未导出以 Demo 结尾的组件`);
        return mod[name] as ComponentType<Record<string, unknown>>;
      },
    };
  })
  .sort((a, b) => a.key.localeCompare(b.key));
