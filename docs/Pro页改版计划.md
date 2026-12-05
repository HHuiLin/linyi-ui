# `/pro` 改版实现计划

> **给执行代理：** 必须配合 superpowers:subagent-driven-development（推荐）或 superpowers:executing-plans 逐个任务执行。步骤用 `- [ ]` 勾选跟踪。

**目标：** 把 `/pro` 改成一页能看清「有什么、长什么样、多少钱、有疑问怎么办」的销售页。

**架构：** 页面仍是 `src/app/pro/page.tsx` 这个客户端页面，按设计文档第四章的 11 个版块从上到下拼装。新写的只有三块：区块索引（数据加组件）、首屏卖点、卖点网格。实景预览窗把首页现有的 `HomeBlocksShowcase` 抽成可配置组件，两处共用。其余版块直接用现有组件。`/pricing` 只多读一组地址参数。

**技术栈：** Next.js 静态导出（`output: "export"`、`trailingSlash: true`），React，`motion/react`，Vitest + Testing Library（jsdom，`tests/setup.ts` 已把 `IntersectionObserver` 和 `ResizeObserver` 打好桩）。

**设计文档：** [docs/Pro页改版方案.md](Pro页改版方案.md)。执行时两份一起读。

## 全局约束

- 颜色、圆角、材质只用本库令牌，零裸色值；动效用 `@/lib/motion`（`SPRING_SNAPPY`、`EASE_OUT`、`EASE_EXIT`），组件里不手写弹簧参数。
- 界面文字按 `docs/规范/01-文案.md`：不用「立即、限时、最划算、早鸟、必备」，不打包票，不翻译参照站句子。改完的文件逐个跑 `node scripts/check-writing.mjs <文件>`。
- 页面上的数字全部从 `CATALOG_ITEMS`、`PAGES`、`TEMPLATES`、`PRICES` 算，不写死。
- 不放用户评价，不用 `testimonials-wall`。
- 不新增 Pro 区块，不改价格，不改导航和站点地图。
- 开减弱动效时，标签切换和索引悬停没有位移动画。
- 首屏不加载任何区块 `iframe`。
- 工作区里已有和本次无关的改动（`.claude/launch.json`、`.gitignore`、`eslint.config.mjs`、`tsconfig.json`）。每次提交只 `git add` 本任务列出的文件。
- 提交信息用中文，结尾带 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`。

## 复核重点

下面几种情况没有任务的主测试直接覆盖，但最容易出问题。每条的测试已经加进对应任务。

1. 以后新加一个 Pro 区块却忘了归类：构建必须失败，并说出是哪个 slug（任务 2）。
2. 地址栏 `?plan=` 是乱写的值，或 `seats` 不是数字：`/pricing` 照常显示，不预选，不报错（任务 6）。
3. 卡片墙切到某个用途分组时，计数和卡片数一致，不出现 0（任务 1、2）。
4. 预览窗版块还没进入视口时，页面上没有任何 `iframe`（任务 4）。
5. 首页预览窗抽成公共组件后，键盘切换（左右、Home、End）和原来一样（任务 4）。

---

### Task 1: 在路线图登记阶段 24，并修掉指标条的 0

**文件：**
- 修改：`ROADMAP.md`（执行指针、第三章进度表、第四章任务卡、第五章日志）
- 新建：`src/data/pro-sales.ts`
- 修改：`src/app/pro/page.tsx:14-27,60-79`
- 测试：`tests/pages/pro-page.test.tsx`

**接口：**
- 产出：`getProStats(): { blocks: number; pages: number; templates: number; free: number }`，后面的任务 3、7 都用它。

- [ ] **步骤 1：登记阶段 24**

按 `docs/规范/09-回填.md` 第 1、2 条，在 `ROADMAP.md` 第四章加「阶段 24：Pro 销售页」，任务卡 `P24-1` 至 `P24-8` 对应本计划任务 1 至 8。每张卡写执行内容、涉及文件、验收标准，验收标准照抄本计划对应任务的验证命令。`P24-1` 标 `[-]`，日志登记开工。执行指针改成「阶段 24」「P24-1」。

- [ ] **步骤 2：写会失败的测试**

```tsx
import { describe, expect, it } from "vitest";
import { CATALOG_ITEMS } from "@/data/catalog";
import { PAGES } from "@/data/pages";
import { TEMPLATES } from "@/data/templates";
import { getProStats } from "@/data/pro-sales";

describe("Pro 页数字", () => {
  it("四个数都从数据文件算，且都大于 0", () => {
    const stats = getProStats();
    expect(stats.blocks).toBe(CATALOG_ITEMS.filter((i) => i.section === "blocks" && i.tier === "pro").length);
    expect(stats.pages).toBe(PAGES.length);
    expect(stats.templates).toBe(TEMPLATES.length);
    expect(stats.free).toBe(CATALOG_ITEMS.filter((i) => i.tier === "free").length);
    for (const value of Object.values(stats)) expect(value).toBeGreaterThan(0);
  });
});
```

- [ ] **步骤 3：跑测试，确认失败**

运行：`npx vitest run tests/pages/pro-page.test.tsx`
预期：失败，提示找不到 `@/data/pro-sales`。

- [ ] **步骤 4：实现 `getProStats` 并替换指标条**

在 `src/data/pro-sales.ts` 实现 `getProStats()`。`src/app/pro/page.tsx` 的 `stats` 改成调用它；指标条四格依次是 `{blocks} Pro 区块`、`{pages} 套完整单页`、`{templates} 套整站模板`、`{free} 个免费组件`。首屏那行 `{stats.pro} 个 Pro 组件与区块` 改成 `{blocks} 个 Pro 区块 · {pages} 套完整单页 · {templates} 套整站模板`。

- [ ] **步骤 5：跑测试，确认通过**

运行：`npx vitest run tests/pages/pro-page.test.tsx`
预期：通过。

- [ ] **步骤 6：提交**

```bash
git add ROADMAP.md src/data/pro-sales.ts src/app/pro/page.tsx tests/pages/pro-page.test.tsx
git commit -m "fix: 阶段 24 登记任务卡，Pro 页指标条改按区块、单页、模板、免费计数"
```

### Task 2: 区块用途分组数据和构建校验

**文件：**
- 新建：`src/data/pro-index.ts`（不 import 任何东西，构建脚本要直接读）
- 修改：`scripts/verify-registry.ts`（`main()` 里收集完全部 `meta` 之后、`if (problems.length)` 之前）
- 测试：`tests/pages/pro-page.test.tsx`（追加）

**接口：**
- 产出：

```ts
export type ProGroupId =
  | "hero" | "feature" | "pricing" | "brand"
  | "dashboard" | "account" | "ai" | "oriental";
export interface ProGroup { id: ProGroupId; label: string; slugs: readonly string[] }
export const PRO_GROUPS: readonly ProGroup[];
export function findProGroup(slug: string): ProGroupId | undefined;
```

- [ ] **步骤 1：写会失败的测试**

```tsx
import { PRO_GROUPS, findProGroup } from "@/data/pro-index";

describe("Pro 区块分组", () => {
  const proBlocks = CATALOG_ITEMS.filter((i) => i.section === "blocks" && i.tier === "pro").map((i) => i.slug);

  it("每个 Pro 区块恰好属于一个分组，分组里没有别的 slug", () => {
    const listed = PRO_GROUPS.flatMap((g) => g.slugs);
    expect(new Set(listed).size).toBe(listed.length);
    expect([...listed].sort()).toEqual([...proBlocks].sort());
  });

  it("八个分组按固定顺序排列，每组至少一个", () => {
    expect(PRO_GROUPS.map((g) => g.id)).toEqual(["hero", "feature", "pricing", "brand", "dashboard", "account", "ai", "oriental"]);
    for (const g of PRO_GROUPS) expect(g.slugs.length).toBeGreaterThan(0);
    expect(findProGroup("pricing-matrix")).toBe("pricing");
    expect(findProGroup("button")).toBeUndefined();
  });
});
```

- [ ] **步骤 2：跑测试，确认失败**

运行：`npx vitest run tests/pages/pro-page.test.tsx`
预期：失败，找不到 `@/data/pro-index`。

- [ ] **步骤 3：写分组数据**

| id | label | slugs |
| --- | --- | --- |
| `hero` | 首屏 | `hero-split`、`hero-showcase-scroll`、`hero-interactive-terminal`、`oriental-exhibition-hero` |
| `feature` | 特性与叙事 | `feature-bento`、`feature-scroll-story`、`beam-flow` |
| `pricing` | 定价与转化 | `dual-pricing`、`pricing-matrix`、`roi-calculator`、`comparison-table-block`、`cta-ambient-banner` |
| `brand` | 品牌与页脚 | `testimonials-wall`、`logo-marquee-wall`、`changelog-feed`、`site-footer-matrix` |
| `dashboard` | 数据看板 | `bento-metrics`、`analytics-dashboard-block`、`data-table`、`dynamic-island` |
| `account` | 账户与团队 | `auth-card`、`settings-panel`、`billing-subscription-block`、`team-rbac-panel`、`audit-log-timeline`、`onboarding-wizard`、`project-folder`、`app-shell-sidebar` |
| `ai` | AI 工作台 | `ai-workspace`、`agent-chat-shell`、`workflow-node-canvas`、`eval-benchmark-matrix`、`knowledge-base-manager`、`voice-assistant-stage` |
| `oriental` | 东方展陈 | `artifact-collection-wall`、`craft-process-timeline`、`atelier-editorial-split` |

合计 37 个。

- [ ] **步骤 4：跑测试，确认通过**

运行：`npx vitest run tests/pages/pro-page.test.tsx`
预期：通过。

- [ ] **步骤 5：在 `verify-registry.ts` 加构建校验**

用 `pathToFileURL` 动态 import `src/data/pro-index.ts`，和全部 `section === "blocks" && tier === "pro"` 的 `meta` 对比。没归类的写 `problems.push({ item: "blocks/<slug>", rule: "Pro 用途分组", detail: "没有写进 src/data/pro-index.ts" })`；分组里写了不存在或不是 Pro 的 slug，同一条规则，`detail` 写「分组里的条目不是 Pro 区块」。

- [ ] **步骤 6：确认校验会失败、也会通过**

先临时把 `cta-ambient-banner` 从分组里删掉，运行 `npm run registry:verify`，预期退出码 1，输出含 `blocks/cta-ambient-banner ［Pro 用途分组］`。改回后再运行，预期退出码 0。

- [ ] **步骤 7：提交**

```bash
git add src/data/pro-index.ts scripts/verify-registry.ts tests/pages/pro-page.test.tsx
git commit -m "feat: Pro 区块按用途分组，构建时校验每个 Pro 区块都已归类"
```

### Task 3: 卡片墙按用途分组筛选，加区块索引

**文件：**
- 修改：`src/components/pricing/pro-bento-wall.tsx`
- 新建：`src/components/pricing/pro-block-index.tsx`
- 测试：`tests/pages/pro-page.test.tsx`（追加）

**接口：**
- 消费：`PRO_GROUPS`、`ProGroupId`（任务 2），`getProStats()`（任务 1）
- 产出：
  - `type ProWallFilter = "all" | ProGroupId`
  - `ProBentoWall` 新增受控属性 `filter?: ProWallFilter`、`onFilterChange?: (next: ProWallFilter) => void`；不传时保持非受控
  - `ProBlockIndex({ onSelectGroup }: { onSelectGroup: (id: ProGroupId) => void })`

- [ ] **步骤 1：写会失败的测试**

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppProvider } from "@/components/app-provider";
import { ProBentoWall } from "@/components/pricing/pro-bento-wall";
import { ProBlockIndex } from "@/components/pricing/pro-block-index";

describe("Pro 卡片墙与索引", () => {
  it("卡片墙的筛选是全部加八个用途分组，计数都大于 0", () => {
    render(<AppProvider><ProBentoWall mode="all" heading="全部 Pro" /></AppProvider>);
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((t) => t.textContent?.replace(/\d+/g, "").trim())).toEqual(["全部", ...PRO_GROUPS.map((g) => g.label)]);
    for (const tab of tabs) expect(Number(tab.textContent?.match(/\d+/)?.[0])).toBeGreaterThan(0);
  });

  it("切到「定价与转化」后只剩这一组的卡片", async () => {
    const user = userEvent.setup();
    render(<AppProvider><ProBentoWall mode="all" heading="全部 Pro" /></AppProvider>);
    await user.click(screen.getByRole("tab", { name: /定价与转化/ }));
    const group = PRO_GROUPS.find((g) => g.id === "pricing")!;
    expect(screen.getAllByRole("article")).toHaveLength(group.slugs.length);
  });

  it("索引列出八个分组、完整单页、整站模板，点分组回调对应 id", async () => {
    const user = userEvent.setup();
    const picked: string[] = [];
    render(<ProBlockIndex onSelectGroup={(id) => picked.push(id)} />);
    for (const g of PRO_GROUPS) expect(screen.getByRole("button", { name: new RegExp(g.label) })).toBeVisible();
    expect(screen.getByRole("link", { name: /完整单页/ })).toHaveAttribute("href", "/blocks/#pages");
    expect(screen.getByRole("link", { name: /整站模板/ })).toHaveAttribute("href", "#pro-templates");
    await user.click(screen.getByRole("button", { name: /AI 工作台/ }));
    expect(picked).toEqual(["ai"]);
  });
});
```

（`SpecimenCard` 外层是 `<article>`。）

- [ ] **步骤 2：跑测试，确认失败**

运行：`npx vitest run tests/pages/pro-page.test.tsx`
预期：前两条因标签名对不上失败，第三条因找不到模块失败。

- [ ] **步骤 3：改 `ProBentoWall`**

删掉按 `section` 分的 `ProFilter` 和对应计数，筛选改成 `"all" | ProGroupId`，计数用 `PRO_GROUPS` 里每组的长度。`FEATURED_PRO_SLUGS` 换成 `hero-showcase-scroll`、`pricing-matrix`、`analytics-dashboard-block`、`agent-chat-shell`、`workflow-node-canvas`、`oriental-exhibition-hero`、`roi-calculator`、`billing-subscription-block`。加受控属性，受控时以外部 `filter` 为准。

- [ ] **步骤 4：写 `ProBlockIndex`**

两栏：左边一张总数卡，大字是 `blocks + pages + templates`，下面三行分别是区块、单页、模板的数；右边编号列表 `01`–`10`，前八行是 `PRO_GROUPS`（`<button>`，名字和数量，点了调 `onSelectGroup`），后两行是「完整单页」（链接 `/blocks/#pages`）和「整站模板」（链接 `#pro-templates`）。悬停只改底色，不位移。窄屏两栏叠成一栏。

- [ ] **步骤 5：跑测试，确认通过**

运行：`npx vitest run tests/pages/pro-page.test.tsx`
预期：通过。

- [ ] **步骤 6：提交**

```bash
git add src/components/pricing/pro-bento-wall.tsx src/components/pricing/pro-block-index.tsx tests/pages/pro-page.test.tsx
git commit -m "feat: Pro 卡片墙改按用途分组筛选，新增区块索引"
```

### Task 4: 把首页预览窗抽成公共组件

**文件：**
- 新建：`src/components/blocks/block-scene-showcase.tsx`
- 修改：`src/components/home/home-blocks-showcase.tsx`（改成调用新组件，外观和行为不变）
- 测试：`tests/pages/pro-page.test.tsx`（追加）

**接口：**
- 产出：

```ts
export interface BlockScene { slug: string; label: string }
export interface BlockSceneShowcaseProps {
  scenes: readonly BlockScene[];
  ariaLabel: string;          // tablist 的名字
  layoutId: string;           // 选中底块的共享布局 id
  caption?: (scene: BlockScene) => React.ReactNode; // 窗下一行，不传就不渲染
  deferUntilVisible?: boolean; // 默认 false；true 时进入视口才挂 BlockPreviewSwitcher
}
export function BlockSceneShowcase(props: BlockSceneShowcaseProps): JSX.Element;
```

- [ ] **步骤 1：写会失败的测试**

```tsx
import { BlockSceneShowcase } from "@/components/blocks/block-scene-showcase";

const SCENES = [
  { slug: "hero-showcase-scroll", label: "首屏" },
  { slug: "pricing-matrix", label: "定价" },
  { slug: "agent-chat-shell", label: "AI 工作台" },
] as const;

describe("区块预览窗", () => {
  it("键盘左右、Home、End 切换标签", async () => {
    const user = userEvent.setup();
    render(<AppProvider><BlockSceneShowcase scenes={SCENES} ariaLabel="Pro 区块" layoutId="t" /></AppProvider>);
    screen.getByRole("tab", { name: "首屏" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "定价" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "AI 工作台" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "首屏" })).toHaveFocus();
  });

  it("deferUntilVisible 时，进入视口前没有 iframe，进入后有", () => {
    const original = globalThis.IntersectionObserver;
    globalThis.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } } as never;
    const { container, unmount } = render(<AppProvider><BlockSceneShowcase scenes={SCENES} ariaLabel="Pro 区块" layoutId="t" deferUntilVisible /></AppProvider>);
    expect(container.querySelector("iframe")).toBeNull();
    unmount();
    globalThis.IntersectionObserver = original;
    const again = render(<AppProvider><BlockSceneShowcase scenes={SCENES} ariaLabel="Pro 区块" layoutId="t" deferUntilVisible /></AppProvider>);
    expect(again.container.querySelector("iframe")).not.toBeNull();
  });

  it("caption 跟着当前标签变", async () => {
    const user = userEvent.setup();
    render(<AppProvider><BlockSceneShowcase scenes={SCENES} ariaLabel="Pro 区块" layoutId="t" caption={(s) => `当前：${s.label}`} /></AppProvider>);
    await user.click(screen.getByRole("tab", { name: "定价" }));
    expect(screen.getByText("当前：定价")).toBeVisible();
  });
});
```

- [ ] **步骤 2：跑测试，确认失败**

运行：`npx vitest run tests/pages/pro-page.test.tsx`
预期：失败，找不到 `@/components/blocks/block-scene-showcase`。

- [ ] **步骤 3：实现 `BlockSceneShowcase`**

把 `home-blocks-showcase.tsx` 里 `specimen-panel` 那一块（标签行、主题切换、`BlockPreviewSwitcher`）原样搬进来，`SCENES`、`aria-label`、`layoutId` 改成属性。`deferUntilVisible` 用一个 `IntersectionObserver`（`rootMargin: "200px"`），进入前渲染 `style={{ height: 480 }}` 的占位 `div`，进入后断开观察并挂 `BlockPreviewSwitcher`。`caption` 渲染在 `BlockPreviewSwitcher` 下方。

- [ ] **步骤 4：首页改用新组件**

`HomeBlocksShowcase` 只保留标题行和「全部区块」链接，下面换成 `<BlockSceneShowcase scenes={SCENES} ariaLabel="首页区块" layoutId="home-block-scene" />`。

- [ ] **步骤 5：跑测试，确认通过，首页不受影响**

运行：`npx vitest run tests/pages/pro-page.test.tsx && npm test`
预期：全部通过。

- [ ] **步骤 6：提交**

```bash
git add src/components/blocks/block-scene-showcase.tsx src/components/home/home-blocks-showcase.tsx tests/pages/pro-page.test.tsx
git commit -m "refactor: 首页区块预览窗抽成公共组件，支持进入视口再加载和窗下说明"
```

### Task 5: 首屏卖点和卖点网格

**文件：**
- 修改：`src/data/pro-sales.ts`（加文案常量）
- 新建：`src/components/pricing/pro-selling-points.tsx`
- 测试：`tests/pages/pro-page.test.tsx`（追加）

**接口：**
- 产出：`PRO_HERO_POINTS: readonly string[]`、`PRO_DELIVERY: readonly { title: string; desc: string }[]`、`ProHeroPoints()`、`ProDeliveryGrid()`

- [ ] **步骤 1：写会失败的测试**

```tsx
import { PRO_DELIVERY, PRO_HERO_POINTS } from "@/data/pro-sales";
import { ProDeliveryGrid, ProHeroPoints } from "@/components/pricing/pro-selling-points";

describe("Pro 卖点", () => {
  it("首屏三条、网格四格都渲染出来", () => {
    render(<><ProHeroPoints /><ProDeliveryGrid /></>);
    expect(PRO_HERO_POINTS).toHaveLength(3);
    expect(PRO_DELIVERY).toHaveLength(4);
    for (const text of PRO_HERO_POINTS) expect(screen.getByText(text)).toBeVisible();
    for (const item of PRO_DELIVERY) expect(screen.getByRole("heading", { name: item.title })).toBeVisible();
  });
});
```

- [ ] **步骤 2：跑测试，确认失败**

运行：`npx vitest run tests/pages/pro-page.test.tsx`
预期：失败，找不到 `PRO_HERO_POINTS`。

- [ ] **步骤 3：写文案和组件**

文案初稿（写完跑 `node scripts/check-writing.mjs src/data/pro-sales.ts`，命中就按提示改）：

- `PRO_HERO_POINTS`：`源码写进你的项目，可以自由修改`、`区块与整页可一次买断，含后续更新`、`未购买也能看全部预览`
- `PRO_DELIVERY`：
  - `源码交付`：`shadcn CLI 把源码和依赖写进你的仓库，没有运行时包要升级。`
  - `浅色与深色`：`同一套令牌切换两种表面，换品牌色只改变量。`
  - `代理可查询`：`llms.txt 和 MCP 列出全部条目，编码代理能按名字找到要装的区块。`
  - `键盘与读屏`：`每个区块都过一遍无障碍测试，焦点顺序和读屏名字随源码交付。`

`ProHeroPoints` 是一行三条带勾（`lucide-react` 的 `Check`）的小字。`ProDeliveryGrid` 是 `<section>` 加 `h2`「交付方式」，四格两列，窄屏一列，每格 `h3` 加说明。

- [ ] **步骤 4：跑测试和写作检查，确认通过**

运行：`npx vitest run tests/pages/pro-page.test.tsx && node scripts/check-writing.mjs src/data/pro-sales.ts src/components/pricing/pro-selling-points.tsx`
预期：通过，写作检查零命中。

- [ ] **步骤 5：提交**

```bash
git add src/data/pro-sales.ts src/components/pricing/pro-selling-points.tsx tests/pages/pro-page.test.tsx
git commit -m "feat: Pro 页首屏卖点与交付方式网格"
```

### Task 6: `/pricing` 读取预选方案

**文件：**
- 新建：`src/components/pricing/plan-query.ts`
- 修改：`src/app/pricing/page.tsx`
- 测试：`tests/pages/pro-page.test.tsx`（追加）

**接口：**
- 消费：`PricingSelection`、`PricingSkuId`、`PricingAudience`（`@/registry/blocks/pricing-matrix/component`）
- 产出：
  - `planQueryHref(sel: PricingSelection): string`，返回 `/pricing/?plan=<sku>&audience=<audience>&seats=<seats>#plans`
  - `parsePlanQuery(search: string): { sku: PricingSkuId; audience: PricingAudience; seats: number } | null`

- [ ] **步骤 1：写会失败的测试**

```ts
import { parsePlanQuery, planQueryHref } from "@/components/pricing/plan-query";

describe("定价预选参数", () => {
  it("写出去再读回来是同一档", () => {
    const href = planQueryHref({ sku: "bundle", audience: "team", seats: 5, unitPrice: 0, totalPrice: 0 });
    expect(href).toBe("/pricing/?plan=bundle&audience=team&seats=5#plans");
    expect(parsePlanQuery("?plan=bundle&audience=team&seats=5")).toEqual({ sku: "bundle", audience: "team", seats: 5 });
  });

  it("乱写的值一律不预选", () => {
    expect(parsePlanQuery("")).toBeNull();
    expect(parsePlanQuery("?plan=hack")).toBeNull();
    expect(parsePlanQuery("?plan=free")).toBeNull();
    expect(parsePlanQuery("?plan=bundle&audience=alien")).toEqual({ sku: "bundle", audience: "individual", seats: 1 });
    expect(parsePlanQuery("?plan=bundle&audience=team&seats=abc")).toEqual({ sku: "bundle", audience: "team", seats: 2 });
    expect(parsePlanQuery("?plan=bundle&audience=team&seats=999")).toEqual({ sku: "bundle", audience: "team", seats: 50 });
  });
});
```

规则：`plan` 只认 `ui-yearly`、`ui-lifetime`、`blocks-yearly`、`blocks-lifetime`、`bundle`、`oriental-kit`、`ai-kit`；`audience` 不认识就当 `individual`；个人席位固定 1；团队席位取整后夹在 2 到 50 之间，读不出数字取 2。

- [ ] **步骤 2：跑测试，确认失败**

运行：`npx vitest run tests/pages/pro-page.test.tsx`
预期：失败，找不到 `@/components/pricing/plan-query`。

- [ ] **步骤 3：实现两个函数，`/pricing` 接上**

`/pricing` 在 `useEffect` 里读 `window.location.search`（不用 `useSearchParams`，静态导出下它要求外包 `Suspense`），读到就存进状态，给 `PricingMatrix` 传 `selectedSku`、`defaultAudience`、`defaultSeats`，并用 `key` 让矩阵按新默认值重挂一次。

- [ ] **步骤 4：跑测试，确认通过**

运行：`npx vitest run tests/pages/pro-page.test.tsx`
预期：通过。

- [ ] **步骤 5：提交**

```bash
git add src/components/pricing/plan-query.ts src/app/pricing/page.tsx tests/pages/pro-page.test.tsx
git commit -m "feat: 定价页读取地址参数预选方案"
```

### Task 7: 拼装 `/pro`

**文件：**
- 修改：`src/app/pro/page.tsx`
- 测试：`tests/pages/pro-page.test.tsx`（追加）

**接口：**
- 消费：`getProStats`（任务 1），`PRO_GROUPS`、`findProGroup`（任务 2），`ProBentoWall` 受控属性、`ProBlockIndex`（任务 3），`BlockSceneShowcase`（任务 4），`ProHeroPoints`、`ProDeliveryGrid`（任务 5），`planQueryHref`（任务 6），现有的 `TemplatesShowcase`、`RoiCalculator`、`PricingMatrix`、`PricingFaq`、`CtaAmbientBanner`

- [ ] **步骤 1：写会失败的测试**

```tsx
import ProPage from "@/app/pro/page";

describe("Pro 页版块顺序", () => {
  it("二级标题按设计文档第四章排列", () => {
    render(<AppProvider><ProPage /></AppProvider>);
    const h2 = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    const order = ["Pro 区块实景", "区块索引", "模板", "交付方式", "算一下", "选择方案", "常见问题", "全部 Pro"];
    const positions = order.map((name) => h2.findIndex((t) => t?.startsWith(name)));
    expect(positions.every((p) => p >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    expect(screen.queryByText(/顾明|沈青|许然/)).toBeNull();
  });

  it("点索引里的「定价与转化」，卡片墙切到这一组", async () => {
    const user = userEvent.setup();
    render(<AppProvider><ProPage /></AppProvider>);
    await user.click(screen.getByRole("button", { name: /定价与转化/ }));
    expect(screen.getByRole("tab", { name: /定价与转化/ })).toHaveAttribute("aria-selected", "true");
  });
});
```

页面用了 `useRouter`，测试文件顶部照 `tests/pages/sidebar-nav.test.tsx` 的写法 `vi.mock("next/navigation", …)`，`useRouter` 返回带 `push: vi.fn()` 的对象。（`jsdom` 没有 `scrollIntoView` 时在 `tests/setup.ts` 补一个空函数。各版块已有标题与上表不同的，按实际标题改 `order`，顺序不变。）

- [ ] **步骤 2：跑测试，确认失败**

运行：`npx vitest run tests/pages/pro-page.test.tsx`
预期：失败，找不到「Pro 区块实景」。

- [ ] **步骤 3：按顺序拼装**

1. 首屏：原标题和两个按钮，下面 `ProHeroPoints`，删掉价格说明那行。
2. 指标条：任务 1 已改。
3. `<h2>Pro 区块实景</h2>` + `BlockSceneShowcase`，`deferUntilVisible`，五个场景：`hero-showcase-scroll` 首屏、`pricing-matrix` 定价、`analytics-dashboard-block` 数据看板、`agent-chat-shell` AI 工作台、`oriental-exhibition-hero` 东方。`caption` 写 `{区块名} · {分组名} · 打开`，「打开」链到 `/components/blocks/<slug>/`（按 `SECTION_META.blocks.href` 拼）。
4. `<h2>区块索引</h2>` + `ProBlockIndex`，`onSelectGroup` 设卡片墙的 `filter` 并把 `#pro-all-wall` 滚进视口。
5. `TemplatesShowcase`，外层 `id="pro-templates"`。
6. `ProDeliveryGrid`。
7. `<h2>算一下自己做要多久</h2>` + `RoiCalculator proPrice={PRICES.blocksLifetime}`，`onAction` 滚到 `#pro-plans`。
8. `<section id="pro-plans">` + `<h2>选择方案</h2>` + `PricingMatrix`，传参照抄 `/pricing` 的 `mode="three-tier"` 那一组；`onSelectPlan`：`free` 跳 `/components`，其余 `router.push(planQueryHref(sel))`。下面一行链接「查看完整授权与对照表」到 `/pricing/`。
9. `PricingFaq`。
10. `CtaAmbientBanner`：`title`「挑好区块，改成你的产品」，主按钮「选择方案」（滚到 `#pro-plans`），次按钮「浏览免费组件」（`/components`）。
11. `ProBentoWall mode="all"`，受控 `filter`，标题 `全部 Pro（{blocks}）`。

各段之间沿用现在的 `space-y-20`。

- [ ] **步骤 4：跑测试和写作检查，确认通过**

运行：`npx vitest run tests/pages/pro-page.test.tsx && node scripts/check-writing.mjs src/app/pro/page.tsx`
预期：通过，零命中。

- [ ] **步骤 5：提交**

```bash
git add src/app/pro/page.tsx tests/pages/pro-page.test.tsx tests/setup.ts
git commit -m "feat: Pro 页补齐实景预览、区块索引、交付方式、计算器、定价、答疑与文末横幅"
```

### Task 8: 全量验收与回填

**文件：**
- 修改：`ROADMAP.md`、`docs/历程/阶段-24.md`（新建）

- [ ] **步骤 1：全套命令**

运行：`npm run writing:check && npm run registry:verify && npm run lint && npm test && npm run test:a11y && npm run build`
预期：每一步退出码 0。

- [ ] **步骤 2：浏览器走查**

`preview_start` 启动 `dev`，打开 `http://localhost:3000/pro/`，各走一遍：

- 桌面浅色、桌面深色、手机宽度（375）。
- 首屏加载完成前没有 `iframe` 请求（看网络请求里没有 `/preview/blocks/`），滚到预览窗后才出现。
- 预览窗五个标签键盘切换；索引点「AI 工作台」后卡片墙切到这一组。
- 定价里选「Pro 全量含模板」，跳到 `/pricing/?plan=bundle…#plans`，矩阵里这一档已选中。
- 手机宽度整页没有横向滚动（`document.documentElement.scrollWidth === innerWidth`）。
- 系统开启减弱动效后再切一次标签，没有位移动画。
- 首页 `/` 的区块预览窗外观和行为跟改之前一样。

每项截图或记录结果，写进阶段日志。

- [ ] **步骤 3：回填**

按 `docs/规范/09-回填.md` 第 4、5 条：执行指针、`P24-1` 至 `P24-8` 标 `[x]` 带日期与产物、阶段进度总览加阶段 24 一行、日志追加。阶段收口后把任务卡和日志移进 `docs/历程/阶段-24.md`。

- [ ] **步骤 4：提交**

```bash
git add ROADMAP.md docs/历程/阶段-24.md
git commit -m "docs: 阶段 24 Pro 销售页验收与回填"
```
