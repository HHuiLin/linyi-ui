# Linyi UI

基于 Next.js 15、React 19、Tailwind CSS v4、Base UI 与 Motion 构建的原创组件库与设计系统。

## 特性概览

- **浅色和深色**：浅色是东方素宣（底 `#EFECE4`、表面 `#F9F7F1`），深色是端砚黑漆（底 `#12110F`、表面 `#1A1815`）。组件读同一套颜色变量。表格和工作区可以在自己的容器上改信息密度。图表用 8 个低饱和色，强调色是朱砂印泥（`#C23B26`，深色 `#DA523B`）。
- **5 大组件目录与专题聚合（258 个独立源码组件：221 个免费、37 个 Pro，以 `public/r/registry.json` 实时清单为准）**：基础原语（UI，51）、动效组件（Motion，99）、东方雅集（Oriental，26）、AI 代理（Agents，30）与业务区块（Blocks，52），另提供 `/components` 全量目录、`/charts` 图表聚合页与 `/sounds` 交互音效聚合页（42 种 Web Audio 合成音效）。
- **设计规范与演进路线**：文案与写作、视觉、动效、性能、无障碍、工程契约、测试与回填协议见 [DESIGN_PRINCIPLES.md](./DESIGN_PRINCIPLES.md)，可复制到其他项目的通用版见 [docs/通用规范.md](./docs/通用规范.md)（细则在 `docs/通用/`），当前任务见 [ROADMAP.md](./ROADMAP.md)，已完成阶段见 [docs/历程](./docs/历程/README.md)。
- **8 套完整交互模板与 6 套完整单页**：覆盖 AI 产品官网、AI 代理工作台、SaaS 数据控制台、东方器物品牌官网、开发工具文档、AI 评测中心、设计工作室与东方商铺等场景。
- **Registry 源码交付**：内置 `scripts/build-registry.ts`，自动构建 `public/r/registry.json`、`public/r/linyi-theme.json` 及单组件 JSON 清单，同时提供 `/llms.txt` 结构化索引。
- **自动属性契约**：构建时基于 TypeScript 编译器接口提取每个组件的导出符号、属性类型、默认值与可编译最小示例，输出到组件详情页「接口」标签、`/llms-full.txt` 与 `public/r/registry-api.json`。
- **原生 MCP 服务**：`packages/mcp` 提供 `search_components`、`get_component`、`get_design_rules`、`list_presets` 四个工具，接入方式见 [packages/mcp/README.md](./packages/mcp/README.md)。
- **测试与校验防线**：Vitest + Testing Library + axe-core 覆盖全部演示冒烟与无障碍、51 个基础原语、动效与东方雅集交互、核心代理与业务区块及 MCP 工具；构建前自动执行写作检查与源码清单完整性校验，说明见 [tests/README.md](./tests/README.md)。

## 本地开发

```bash
npm install
npm run dev
```

## 构建 Registry 与生产包

```bash
npm run writing:check     # 写作词表检查（build 时自动执行）
npm run registry:verify   # 源码清单完整性校验（build 时自动执行）
npm run registry:build    # 生成清单、属性契约、主题预设与设计规范清单
npm run build
```

## 测试与 MCP 服务

```bash
npm test                  # 全部用例
npm run test:a11y         # 无障碍校验
npm run mcp:smoke         # 启动 MCP 服务并调用 4 个工具
```
