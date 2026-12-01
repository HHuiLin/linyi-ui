import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
// @ts-expect-error 纯 ESM JavaScript 包，无类型声明
import { createServer } from "../../packages/mcp/src/server.mjs";

const registryDir = path.resolve(__dirname, "../../public/r");
let client: Client;

// 工具返回的结构化数据按工具各不相同，测试中按需逐层读取字段
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Structured = Record<string, any>;

async function call(name: string, args: Record<string, unknown> = {}) {
  const result = await client.callTool({ name, arguments: args });
  return result as { isError?: boolean; structuredContent?: Structured; content: Array<{ text: string }> };
}

beforeAll(async () => {
  const [serverTransport, clientTransport] = InMemoryTransport.createLinkedPair();
  const server = createServer({ registryDir });
  await server.connect(serverTransport);
  client = new Client({ name: "vitest", version: "0.0.0" });
  await client.connect(clientTransport);
});

afterAll(async () => {
  await client?.close();
});

describe("Linyi UI MCP 服务", () => {
  it("注册 4 个只读工具", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([
      "get_component",
      "get_design_rules",
      "list_presets",
      "search_components",
    ]);
    expect(tools.every((t) => t.annotations?.readOnlyHint)).toBe(true);
  });

  it("search_components 按中文场景检索并支持分类筛选", async () => {
    const res = await call("search_components", { query: "日期范围选择", limit: 3 });
    expect(res.structuredContent?.results[0].name).toBe("date-picker");
    const agents = await call("search_components", { section: "agents", limit: 50 });
    expect(agents.structuredContent?.results.every((r: Structured) => r.section === "agents")).toBe(true);
  });

  it("get_component 返回源码、属性契约与安装命令", async () => {
    const res = await call("get_component", { name: "U.04" });
    const data = res.structuredContent!;
    expect(data.name).toBe("switch");
    expect(data.source).toContain("export function Switch");
    expect(data.install.npm).toBe("npx shadcn@latest add https://linyiui.cn/r/switch.json");
    expect(data.api.exampleVerified).toBe(true);
    const own = await call("get_component", { name: "switch", includeSource: false, includeBaseUiProps: false });
    expect(own.structuredContent?.source).toBeUndefined();
    expect(own.structuredContent?.api.components[0].props.every((p: Structured) => p.source === "own")).toBe(true);
  });

  it("Pro 组件默认不返回源码，免费组件照常返回", async () => {
    const freeItem = await call("get_component", { name: "switch" });
    expect(freeItem.structuredContent?.source).toContain("export function Switch");
    expect(freeItem.structuredContent?.licenseRequired).toBeUndefined();

    const proItem = await call("get_component", { name: "data-table" });
    const pro = proItem.structuredContent!;
    expect(pro.licenseRequired).toBe(true);
    expect(pro.source).toBeUndefined();
    expect(pro.install.note).toContain("LINYI_PRO_TOKEN");
    expect(JSON.stringify(pro)).not.toContain("export function DataTable");

    const motion = await call("search_components", { section: "motion", limit: 1 });
    expect(motion.structuredContent?.results[0].sectionLabel).toBe("动效组件");
  });

  it("配置私有目录后才返回 Pro 源码", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "linyi-pro-"));
    writeFileSync(
      path.join(dir, "data-table.json"),
      JSON.stringify({ files: [{ content: "export function DataTable() { return null; }\n" }] })
    );
    const previous = process.env.LINYI_PRO_REGISTRY_DIR;
    process.env.LINYI_PRO_REGISTRY_DIR = dir;
    try {
      const res = await call("get_component", { name: "data-table" });
      expect(res.structuredContent?.source).toContain("export function DataTable");
      expect(res.structuredContent?.licenseRequired).toBe(true);
    } finally {
      if (previous === undefined) delete process.env.LINYI_PRO_REGISTRY_DIR;
      else process.env.LINYI_PRO_REGISTRY_DIR = previous;
    }
  });

  it("get_component 未命中时返回错误与相近组件", async () => {
    const res = await call("get_component", { name: "数据表" });
    expect(res.isError).toBeFalsy();
    const miss = await call("get_component", { name: "zzz-not-exist" });
    expect(miss.isError).toBe(true);
  });

  it("get_design_rules 按主题返回规范", async () => {
    const res = await call("get_design_rules", { topic: "tokens" });
    expect(res.structuredContent?.topics).toHaveLength(1);
    expect(res.structuredContent?.topics[0].content).toContain("--chart-1");
    for (const [topic, keyword] of [
      ["copy", "writing:check"],
      ["a11y", "safe-area-inset"],
      ["engineering", "三件套"],
      ["quality", "test:a11y"],
      ["workflow", "四处回填"],
      ["pitfalls", "isComposing"],
      ["content", "title.template"],
    ]) {
      const one = await call("get_design_rules", { topic });
      expect(one.structuredContent?.topics).toHaveLength(1);
      expect(one.structuredContent?.topics[0].content).toContain(keyword);
    }
  });

  it("list_presets 返回主题与密度并可筛选", async () => {
    const res = await call("list_presets", { mode: "dark", includeVariables: true });
    const themes = res.structuredContent!.themes as Structured[];
    expect(themes.map((t) => t.id).sort()).toEqual(["inkstone-obsidian", "neutral-dark"]);
    expect(themes[0].variables["--accent"]).toBeTruthy();
    expect(res.structuredContent!.densities).toHaveLength(3);
  });
});
