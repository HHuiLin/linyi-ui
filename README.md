# Linyi UI

基于 Next.js 15、React 19、Tailwind CSS v4、Base UI 与 Motion 构建的原创组件库与设计系统。

## 特性概览

- **双主题视觉体系**：东方素宣浅色（`#EFECE4` / `#F9F7F1`）与端砚黑漆深色（`#12110F` / `#1A1815`），单一强调色朱砂印泥（`#C23B26` / `#DA523B`）配松石黛绿（`#2C6B5E`）。
- **5 大组件目录（86 个独立源码组件）**：基础原语（UI）、光学与动效（Motion）、东方雅集（Oriental）、AI 代理（Agents）与业务整页区块（Blocks）。
- **4 套完整交互模板**：AI 产品官网、AI 代理工作台、SaaS 数据控制台与东方器物品牌官网。
- **Registry 源码交付**：内置 `scripts/build-registry.ts`，自动构建 `public/r/registry.json`、`public/r/linyi-theme.json` 及单组件 JSON 清单，同时提供 `/llms.txt` 结构化索引。

## 本地开发

```bash
npm install
npm run dev
```

## 构建 Registry 与生产包

```bash
npm run registry:build
npm run build
```
