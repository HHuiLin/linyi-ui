/**
 * 端到端冒烟验证：以 stdio 方式真实启动 MCP 服务进程，依次调用 4 个工具并校验返回结构。
 * 用法：node packages/mcp/scripts/smoke.mjs（仓库根目录可执行 npm run mcp:smoke）
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const entry = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "index.mjs");
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [entry],
  env: { ...process.env },
  stderr: "inherit",
});
const client = new Client({ name: "linyi-ui-smoke", version: "0.0.0" });

function assert(condition, message) {
  if (!condition) throw new Error(`校验失败：${message}`);
}

async function call(name, args) {
  const result = await client.callTool({ name, arguments: args });
  assert(!result.isError, `${name} 返回错误：${result.content?.[0]?.text}`);
  assert(result.structuredContent, `${name} 缺少结构化数据`);
  return result.structuredContent;
}

try {
  await client.connect(transport);
  const { tools } = await client.listTools();
  const names = tools.map((t) => t.name).sort();
  assert(
    JSON.stringify(names) === JSON.stringify(["get_component", "get_design_rules", "list_presets", "search_components"]),
    `工具清单不完整：${names.join(", ")}`
  );

  const search = await call("search_components", { query: "数据表格", limit: 5 });
  assert(search.results[0]?.name === "data-table", `「数据表格」首个结果应为 data-table，实际为 ${search.results[0]?.name}`);

  const component = await call("get_component", { name: "switch" });
  assert(component.source?.includes("export function Switch"), "get_component 未返回 Switch 源码");
  assert(component.api?.exampleVerified === true, "get_component 未返回已校验的最小示例");
  assert(component.api.components.some((c) => c.props.some((p) => p.name === "size")), "Switch 属性契约缺少 size");

  const rules = await call("get_design_rules", { topic: "motion" });
  assert(rules.topics.length === 1 && rules.topics[0].content.length > 200, "get_design_rules 未返回动效规范");

  const presets = await call("list_presets", {});
  const themeIds = presets.themes.map((theme) => theme.id).sort();
  assert(
    JSON.stringify(themeIds) === JSON.stringify(["inkstone-obsidian", "xuan-paper"]) &&
      presets.densities.length === 3,
    `list_presets 应返回浅色东方素宣、深色端砚黑漆与 3 档密度，实际主题 ${themeIds.join(", ")}，密度 ${presets.densities.length} 档`
  );

  console.log(
    `[mcp:smoke] 通过：${tools.length} 个工具；检索首位 ${search.results[0].name}；Switch 契约 ${component.api.components[0].props.length} 个属性；主题 ${presets.themes.length} 套`
  );
} finally {
  await client.close();
}
