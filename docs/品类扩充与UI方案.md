# Linyi UI 品类扩充、源码治理与 UI 执行方案

> 本文档为已确认的正式执行方案，供后续编码代理严格按阶段落地。
> 开工前打开 [规范目录](../DESIGN_PRINCIPLES.md)，只读跟这次改动有关的一份，以及 [ROADMAP.md](../ROADMAP.md) 的执行指针和当前任务卡。已完成阶段在 `docs/历程/`，任务卡写明要对照旧实现时再打开。写作词表见 [scripts/writing-rules.mjs](../scripts/writing-rules.mjs)，测试约定见 [tests/README.md](../tests/README.md)。执行时把本文档第六章里还没写进手册的任务卡写入 [ROADMAP.md](../ROADMAP.md) 第四章，并按 [回填说明](规范/09-回填.md) 回填。

---

## 零、已拍板决策与执行红线（代理首读）

以下六项核心决策均已确认，执行过程中直接落实，不得偏离或私自折中：

1. **商业定位**：对标 `beui.dev` 与同类 shadcn 动效生态——**免费组件打底，付费交付动效区块、完整单页与整站模板**。
2. **源码门禁优先止血**：扩充品类前，先拆分公开清单与私有构建产物，消除 `public/r/*.json`、`src/generated/registry-sources.ts`、详情页 CLI 标签、MCP `get_component` 与前端明文激活码白名单的 Pro 源码泄露，并修复参数面板与示例源码脱节。
3. **免费 / 付费边界一刀切**：
   - `ui`、`motion`、`agents`、`oriental` 四个分区的全部单组件均归入 **Free（MIT）**；
   - `blocks` 保留 5 个入门实用区块免费体验，其余全部动效与业务区块、全部完整单页（`P.01`–`P.06`）、全部整站模板（`T.01`–`T.08`）统一归入 **Pro**；
   - 阶段 16 起补充：参照 beUI 公开库重写的交互区块免费，营销分节、业务面板、整页和模板仍为 Pro，见 [参照重写方案](参照重写方案.md)；
   - 定价收束为三档：**开源免费（¥0）** / **Pro 区块与整页（年度或买断）** / **Pro 全量含模板（买断，主推）**；整站模板单购入口保留在模板页。
4. **信息密度（`data-density`）收缩为组件级能力**：不恢复顶栏全局密度开关，仅保留 `tokens.css` 中的 `[data-density="compact" | "comfortable"]` 与 `h-control-*` / `p-density-*` 供表格、工作区等组件在局部容器按需使用；同步更新 `DESIGN_PRINCIPLES.md`、`docs/通用规范.md`、`scripts/agent-manifests.ts`、`packages/mcp/src/server.mjs` 与官网文案，消除口径分裂。
5. **官网 UI 升级**：`/blocks` 升级为单列全宽分节舞台（`BlockStage` + 独立预览路由），支持桌面/平板/手机断点切换、明暗与预设切换、重播动效与预览/源码双切；首页新增区块实景舞台与模板横览；模板详情页补齐交付信息卡；`/pricing` 瘦身并统一折叠动效为 `EASE_OUT`；`PreviewFit` 扩展为三档宽度。
6. **扩充目标与执行顺序**：新增 `36` 个免费打底组件、`22` 个 Pro 动效与业务区块、`6` 套 Pro 完整单页、`4` 套 Pro 整站模板。严格按 **阶段 10 → 阶段 11 → 阶段 12 → 阶段 13 → 阶段 14** 推进，绝不在阶段 10 与阶段 11 验收通过前提前堆积新组件。

### 工程与写作硬红线

- **文案与写作**：全中文自然平实表达；`npm run writing:check` 必须零命中；不使用促销词、网感词、身体感动词与模板句；批量撰写组件摘要时错开首句句式。
- **视觉与色值**：新增与修改组件源码保持零裸 `#hex`（仅允许 `var(--x, #hex)` 回退或带原因的 `allow-hex`）；东方器物专属色遵循 `var(--oriental-<组件>-<变体>-<用途>, #默认值)`；跨组件浮层层级一律引用 `--z-modal` / `--z-popover` / `--z-tooltip` / `--z-toast`。
- **动效与性能**：统一引用 `@/lib/motion`（`EASE_OUT`、`EASE_EXIT`、`SPRING_SNAPPY`、`SPRING_SMOOTH`、`SPRING_PROGRESS`、`SPRING_KEYCAP`，禁止 `mass > 0.7`）；连续手势用 `MotionValue` 直驱 `transform` / `clipPath` / `opacity`；禁止 `width`/`left`/`top` 布局动画与 `transition-all`；多组件展示区使用 `LazyStage`（`useInView` + `contain: paint`）；单组件预览与模板均单独 `next/dynamic`，禁止双层 `next/dynamic`。
- **接口与兼容**：基础原语基于 `@base-ui/react` 封装，支持 `ComponentPropsWithRef`、`cn()`、`cva` 变体导出；有状态组件同时支持受控与非受控；既有已发布组件接口保持向后兼容（特别是 `PricingMatrix`）。
- **每步验收命令**：`npm run writing:check` → `npm run registry:verify` → `npm run lint` → `npm test` → `npm run test:a11y` → `npm run mcp:smoke`（涉及 MCP 时）→ `npm run build`。

---

## 一、同类生态对标与品类版图

横向参考 `beui.dev`、`Motion Primitives`、`Skiper UI`、`Animate UI`、`SmoothUI`、`React Bits`、`Magic UI`、`Aceternity UI`、`Eldora UI`、`Tailark`、`Shadcnblocks`、`Bundui`、`Origin UI` / `coss.com`、`Kibo UI`、`Cult UI`、`Vercel AI Elements` 与 `21st.dev`，按 10 大品类确定 Linyi UI 的免费打底与付费变现分工：

| 品类 | 当前数量 | 缺口重点 | 调整后分层 | 最终规划体量 |
| --- | :---: | --- | --- | :---: |
| 基础交互原语（`ui`） | 34 | 手势抽屉、多列导航、目录树、可调分栏、密码/格式化输入、评分、复制密钥条、选色面板、提及输入 | 全部免费（MIT） | `44`（+10） |
| 动效原语与图表（`motion`） | 33 | 扫光/解码/轮换/滚动文字、无缝跑马灯、阅读进度、吸顶联动、共享变形弹层、追光卡、流光轨、磁吸按钮、设备样机、动态列表、花瓣菜单、拖拽看板、转化漏斗图 | 全部免费（MIT） | `49`（+16） |
| AI 代理原语（`agents`） | 19 | 上下文用量表、流式思考折叠条、工具调用瀑布流、消息分支切换、快捷指令卡片、MCP 服务状态卡 | 全部免费（MIT） | `25`（+6） |
| 东方雅集原语（`oriental`） | 22 | 卷轴展开容器、宣纸印款分割线、竖排题跋卡、绢本装裱画框 | 全部免费（MIT） | `26`（+4） |
| 业务与动效区块（`blocks`） | 20 | 营销着陆 7 块、SaaS 控制台 6 块、AI 编排 5 块、东方展陈 4 块 | 5 块入门免费 + 37 块 Pro | `42`（+22） |
| 完整单页（`pages`） | 0 | 着陆页、定价页、全流程认证页、工作区设置中心、文档与发版中心、东方器物专题页 | 全部 Pro | `6`（+6） |
| 整站模板（`templates`） | 4 | 开发者工具与文档站、AI 知识库与评测平台、作品集与工作室站、东方器物与茶室商店 | 全部 Pro | `8`（+4） |

全部阶段完成后总资产：**149 个 MIT 免费开源组件** + **37 个 Pro 动效与业务区块** + **6 套 Pro 完整单页** + **8 套 Pro 整站模板**。

---

## 二、阶段 10 精确规范：源码门禁、分层重划与口径收口

本阶段不新增业务组件，专职清理源码漏洞、重划免费/付费边界与修复全仓漂移。

### 2.1 存量 128 项 tier 逐项调整清单

执行代理按以下精确清单修改对应 `src/registry/<section>/<slug>/meta.ts` 中的 `tier` 字段：

1. **由 `pro` 释放为 `free`（共 28 项）**：
   - `motion`（5 项）：`M.01 liquid-glass-lens`、`M.05 anodized-metal-card`、`M.06 refraction-dock`、`M.12 arc-picker`、`M.20 toast-stack`。
   - `agents`（10 项）：`A.01 voice-orb`、`A.05 file-diff`、`A.11 citations`、`A.12 agent-activity`、`A.13 reasoning-tree`、`A.14 model-selector`、`A.15 artifact-split`、`A.16 rag-panel`、`A.17 agent-kanban`、`A.18 prompt-library`。
   - `oriental`（13 项）：`E.05 rubbing-reveal`、`E.06 bamboo-slips-ledger`、`E.07 nacre-mirror-stage`、`E.08 caisson-compass`、`E.09 tea-whisk-ripple`、`E.10 butterfly-folio`、`E.11 song-mist-hero`、`E.12 jade-translucency-pad`、`E.13 silk-brocade-card`、`E.14 carved-lacquer-card`、`E.15 duobaoge-bento`、`E.16 dynasty-palette-studio`、`E.22 ink-paper`。
2. **由 `free` 调整为 `pro`（共 2 项）**：
   - `blocks`（2 项）：`B.01 ai-workspace`、`B.19 beam-flow`。
3. **保留为 `free` 的入门区块（共 5 项）**：
   - `blocks`（5 项）：`B.05 command-palette-block`、`B.06 notification-stack`、`B.08 floating-action-bar`、`B.09 file-upload`、`B.10 otp-input`。
4. **保持为 `pro` 的存量区块（共 13 项）**：
   - `B.02 dual-pricing`、`B.03 bento-metrics`、`B.04 dynamic-island`、`B.07 project-folder`、`B.11 pricing-matrix`、`B.12 roi-calculator`、`B.13 hero-split`、`B.14 feature-bento`、`B.15 auth-card`、`B.16 settings-panel`、`B.17 testimonials-wall`、`B.18 changelog-feed`、`B.20 data-table`。

调整后阶段 10 基线计数：`128` 项组件中 `free: 113`（`ui: 34 / motion: 33 / oriental: 22 / agents: 19 / blocks: 5`），`pro: 15`（全部位于 `blocks`）。

### 2.2 源码门禁与构建分层改造规范

1. **构建产物分层（`scripts/build-registry.ts` & `.gitignore`）**：
   - 新增私有构建输出目录 `.pro-registry/`（加入 `.gitignore`，严禁提交至公开仓库，也不复制到 `public/` 或 `out/`）。
   - 对 `tier === "free"` 组件：`public/r/<slug>.json` 继续输出完整 `files[0].content`。
   - 对 `tier === "pro"` 组件：
     - 完整可安装 JSON（含 `files[0].content`）仅写入 `.pro-registry/<slug>.json`；
     - 公开 `public/r/<slug>.json` 保留 `$schema`、`name`、`type`、`title`、`description`、`dependencies`、`registryDependencies`、`files: [{ path, target, type }]`（**移除 `content` 字段**）及 `meta`（含 `api`、`docs`、`specs`、新增 `requiresLicense: true`）；
     - `src/generated/registry-sources.ts` 对 `tier === "pro"` 条目：
       - 新增字段 `tier: RegistryMeta["tier"]` 与 `previewSnippet: string`（仅保留组件文件头部导入与导出类型签名，最多 12 行，不得包含函数体实现）；
       - `componentCode` 与 `demoCode` 置为空字符串 `""`（严禁将完整 Pro 实现源码序列化进静态前端 bundle）。
2. **详情页源码、CLI 与参数联动（`src/app/components/[section]/[slug]/component-detail-client.tsx` & `src/data/catalog.ts`）**：
   - 当 `isCodeLocked` 为 `true` 时：
     - 「源码」标签展示 `registrySource.previewSnippet`（纯接口签名预告，不用真实代码加模糊滤镜伪装）与授权引导卡片；
     - 「CLI」标签同样进入受限视图：**禁止渲染公开直链安装命令与「查看原始 JSON」下载链接**，改为展示私有源配置示例（`components.json` 注册 `@linyi-ui-pro` 并配置环境变量 `LINYI_PRO_TOKEN`）；
     - 「接口」「参数」「Prompt」「演播态」与舞台实时交互保持完全开放。
   - **参数面板联动示例源码**：
     - 在 `src/data/catalog.ts` 新增 `generateParameterizedExample(item, values, api)`：当组件有 `params` 且用户调整了任意参数时，生成使用当前 `values` 传入主导出组件的最小可运行 TSX 代码；
     - 在详情页「源码」标签的 `CODE_VIEW_OPTIONS` 中，对含 `params` 的免费组件新增第三项 `当前参数`（或保留 `组件源码` / `使用示例` 并在 `使用示例` 顶部显示当前参数覆盖模式切换），确保调参结果可直接复制。
3. **移除客户端明文激活码白名单（`src/components/app-provider.tsx` & `src/components/pricing/license-workbench.tsx`）**：
   - 删除 `app-provider.tsx` 中的 `TEAM_KEYS`、`UI_KEYS`、`AI_KEYS`、`ORIENTAL_KEYS`、`BUNDLE_KEYS` 常量与 `LINYI-` 泛前缀自动解锁逻辑；
   - 将 `ProLicenseTier` 收束为 `"none" | "blocks" | "bundle" | "team"`；
   - `unlockPro(rawKey)` 改为异步调用环境变量 `NEXT_PUBLIC_LICENSE_VERIFY_URL`（POST `{ key }`）校验并返回授权档位与令牌；未配置该变量（纯静态展示站）时，返回清晰中文提示「当前为静态文档预览站，授权核验与私有源码拉取接入服务端后启用」，并在界面如实呈现，不伪造本地解锁。
4. **MCP 服务权限分级与命名修正（`packages/mcp/src/server.mjs` & `packages/mcp/src/data-source.mjs`）**：
   - `SECTION_LABEL.motion` 与 `search_components` schema 描述中的 `光学与动效` 统一改为 `动效组件`；
   - `get_component` 读取 `<slug>.json` 时：
     - `tier === "free"`：返回完整 `source`；
     - `tier === "pro"`：默认不返回源码，返回 `licenseRequired: true`、`api` 契约、依赖、文档地址与私有源配置说明；仅当环境提供 `LINYI_PRO_REGISTRY_DIR`（本地私有目录）或 `LINYI_PRO_REGISTRY_URL` + `LINYI_PRO_TOKEN`（远程鉴权请求头 `Authorization: Bearer <token>`）时读取并返回 `source`；
   - 同步更新 `tests/mcp/server.test.ts`，新增用例验证默认模式下 Pro 组件不泄露 `source`、免费组件照常返回 `source`，并验证 `motion` 分类名为 `动效组件`。

### 2.3 定价与 SKU 收束规范

1. **`src/data/pricing.ts` 收束为三档主价格**：
   ```ts
   export const PRICES = {
     blocksYearly: 599,     // Pro 区块与整页（年度）
     blocksLifetime: 899,   // Pro 区块与整页（买断）
     bundle: 1199,          // Pro 全量合集（含全部区块、完整单页与整站模板，买断）
     template: 399,         // 单套整站模板单购（仅在模板页提供入口）
   } as const;
   ```
   - 保持价格梯次合理：两年年度（`1,198`）高于单买区块买断（`899`）；单买模板（`399`）低于区块买断与全量；全量（`1,199`）明显低于区块买断 + 任一套模板（`1,298`）。
2. **保持 `PricingMatrix`（`B.11`）向后兼容并升级三档视图**：
   - 保留 `PricingMatrixProps` 既有可选属性（确保外部或已有测试调用不报错），新增三档模式属性：`mode?: "three-tier" | "legacy"`（默认在官网 `/pricing` 使用 `"three-tier"`）、`blocksProCount?: number`、`pagesCount?: number`、`templatesCount?: number`、`blocksYearly?: number`、`blocksLifetime?: number`、`bundleLifetime?: number`；
   - 三档卡片清晰排布：**开源免费（¥0，全部免费组件 + 四套预设 + MCP）**、**Pro 区块与整页（卡内切换年度 ¥599 / 买断 ¥899，含全部 Pro 区块与完整单页）**、**Pro 全量含模板（¥1,199 买断，含全部区块、完整单页、全部整站模板与长期更新）**；顶部保留个人/团队（2–50 席 8/7/6 折）切换。
3. **同步更新 `/pro`、`/pricing`、`/llms.txt` 与 `/llms-full.txt`**：
   - 清除 [value-props-split.tsx](../src/components/pricing/value-props-split.tsx) 中写死的 `全部 128 份属性契约`（改为读取 `CATALOG_ITEMS.length`）；
   - 清除 [comparison-and-cost.tsx](../src/components/pricing/comparison-and-cost.tsx) 中写死的默认 `freeCount = 87`，对比表同步收束为三档（免费 / Pro 区块与整页 / Pro 全量含模板）；
   - 同步更新 [src/app/llms.txt/route.ts](../src/app/llms.txt/route.ts) 与 [src/app/llms-full.txt/route.ts](../src/app/llms-full.txt/route.ts) 中的授权概览与安装命令说明（Pro 条目注明需私有令牌或买断授权）。

### 2.4 信息密度收缩为组件级变量（精确文件清单）

- **保留**：`src/styles/tokens.css` 中的 `[data-density="compact" | "comfortable"]` 与 `h-control-*`、`p-density-*` 工具类（供 `DataTable` 等业务组件在自身容器上通过 `data-density` 切换紧凑/标准/宽松密度）。
- **清理与对齐**：
  1. [src/components/app-provider.tsx](../src/components/app-provider.tsx)：移除初始化时多余的 `localStorage.removeItem("linyi-density")` 与注释残留；
  2. [DESIGN_PRINCIPLES.md](../DESIGN_PRINCIPLES.md)（第三章、第十一章）与 [docs/通用规范.md](../docs/通用规范.md)：将信息密度明确写为「组件级 CSS 变量能力，由表格、工作台等容器按需通过 `data-density` 控制，不在官网顶栏暴露全局开关」；
  3. [scripts/agent-manifests.ts](../scripts/agent-manifests.ts)：更新 `presets.json` 的 `usage` 说明，写明 `data-density` 推荐用于表格或工作区局部容器；
  4. [packages/mcp/src/server.mjs](../packages/mcp/src/server.mjs)：同步 `list_presets` 工具描述为「列出四套主题预设与组件级信息密度变量」。

---

## 三、阶段 11 精确规范：区块全宽舞台与官网 UI 升级

### 3.1 元数据扩展（数据驱动预览与分类）

在 [src/registry/types.ts](../src/registry/types.ts) 的 `RegistryMeta` 中新增两个可选字段，并在 `src/data/catalog.ts`、`scripts/build-registry.ts` 与 `scripts/verify-registry.ts` 中透传校验：

```ts
export type BlockCategory = "marketing" | "saas" | "ai" | "oriental";
export type PreviewStageWidth = "narrow" | "card" | "wide";

// 追加到 RegistryMeta：
blockCategory?: BlockCategory;    // 仅 section === "blocks" 必填，用于 /blocks 场景分组
stageWidth?: PreviewStageWidth;   // 用于 PreviewFit，未填时按 section 与默认规则回退
```

同步在 [scripts/verify-registry.ts](../scripts/verify-registry.ts) 中新增规则：当 `meta.section === "blocks"` 时，校验 `meta.blockCategory` 必须为有效枚举值。先为存量 20 个 `blocks` 补齐 `blockCategory`：
- `marketing`：`B.02 dual-pricing`、`B.11 pricing-matrix`、`B.12 roi-calculator`、`B.13 hero-split`、`B.14 feature-bento`、`B.17 testimonials-wall`、`B.18 changelog-feed`、`B.19 beam-flow`
- `saas`：`B.03 bento-metrics`、`B.04 dynamic-island`、`B.05 command-palette-block`、`B.06 notification-stack`、`B.07 project-folder`、`B.08 floating-action-bar`、`B.09 file-upload`、`B.10 otp-input`、`B.15 auth-card`、`B.16 settings-panel`、`B.20 data-table`
- `ai`：`B.01 ai-workspace`
- `oriental`：阶段 13 补入 `B.39`–`B.42`（阶段 11 期间空分组在筛选栏自动隐藏或仅显示已有条目的分组，不留空列表）

### 3.2 `PreviewFit` 三档宽度改造（`src/components/ui/preview-fit.tsx`）

- 将 `previewStageWidth(slug, meta?)` 扩展为三档：
  - `narrow`: `240`（按钮、徽章、开关、印章、加载圈等小控件）
  - `card`: `460`（表单控件、中型交互卡、中小型 AI 面板）
  - `wide`: `960`（宽幅组件、图表大卡、宽屏器物组件与 `blocks` 在 `/components` 全量总览中的缩略预览）
- 优先读取 `meta.stageWidth`，未声明时 `section === "blocks"` 默认 `wide`（`960`），`NARROW_STAGE_SLUGS` 为 `narrow`（`240`），其余为 `card`（`460`）。

### 3.3 区块与整页全宽舞台（`BlockStage`）与独立预览路由

1. **新增独立静态预览路由**（兼容 `next.config.ts` `output: "export"`）：
   - `src/app/preview/blocks/[slug]/page.tsx`：全量 `generateStaticParams()`，极简纯净画布仅渲染对应区块演示，无站点顶栏与页脚；监听 URL 参数或 `window.addEventListener("message", ...)` 同步 `data-theme`（`paper`/`obsidian`）、`data-preset`（`xuan`/`neutral`）与重播信号（递增 `key` 触发入场动效重放），并通过 `ResizeObserver` 向父窗口上报内容高度（`postMessage({ type: "linyi-preview-height", height })`），消除内部双滚动条。
   - `src/app/preview/pages/[slug]/page.tsx`：同机制，用于完整单页（`P.01`–`P.06`）的独立视口预览。
2. **新增 `src/components/blocks/block-stage.tsx`（`BlockStage`）**：
   - **顶部控制条**（单行紧凑、桌面端与移动端均不溢出）：
     - 左侧：编号（如 `B.13`）+ 中文名 + `Free` / `Pro` 标识 + 详情页链接；
     - 右侧：预览 / 源码切换（`SpringTabs`）、视口宽度切换（桌面 `100%` / 平板 `768px` / 手机 `390px`）、局部明暗切换、局部主题预设切换（东方素宣 / 中性极简）、重播动效按钮、新窗口全屏打开链接（`/preview/blocks/<slug>`）。
   - **主体舞台**：
     - 预览态渲染同源 `<iframe>`。换宽度时文档宽度只改一次，外观用 `transform: scale` 过渡，外壳高度在这一次点击里跟着过渡；容器由 `LazyStage` 控制前 2 块 `eager`、其余视口懒挂载，外层带 `[contain:paint]`。细则见 [动效](规范/04-动效.md) 第 7 节。
     - 源码态：免费区块展示 `CodeViewer` + 复制按钮 + CLI 命令条；Pro 区块展示接口签名预告 + 前往授权说明（与详情页门禁一致）。
3. **升级 `/blocks` 与 `/components/blocks`**：
   - 将 `/blocks`（[src/app/blocks/page.tsx](../src/app/blocks/page.tsx)）与 `/components/blocks`（在 `SectionCatalogClient` 中针对 `section === "blocks"` 分流，或统一复用新组件 `BlocksShowcaseClient`）从 3 列 `282px` 小卡片改为：**顶部场景筛选（全部 / 营销 / SaaS / AI / 东方 / 完整单页）+ 权限筛选（全部 / 免费 / Pro）+ 左侧目录锚点（桌面端粘性）+ 右侧单列全宽 `BlockStage` 列表**。

### 3.4 顶栏、首页、详情页与定价页升级

1. **顶栏与导航收束（`src/components/site-header.tsx`、`site-footer.tsx`、`command-palette.tsx`、`sitemap.ts`）**：
   - 桌面端主导航统一为：**组件（下拉：全部组件、基础原语、动效组件、AI 代理、东方雅集 + 图表、交互音效）**、**区块与整页（`/blocks`）**、**模板（`/templates`）**、**定价（`/pricing`）**。
   - 右侧保留：搜索（`⌘K`）、音效静音、主题预设切换、明暗切换、`获取 Pro`（指向 `/pro`）。
   - 同步将 `/blocks`、完整单页路由 `/pages/[slug]`（阶段 13 落地时）、新增模板接入 `sitemap.ts`、`llms.txt` 与 `⌘K` 命令面板。
2. **首页重组（`src/app/page.tsx`）**：
   - 保持首屏零 `opacity: 0` 遮挡，按 6 段排布：
     1. **双栏 Hero**：清晰传达「免费组件打底 + Pro 动效区块、完整单页与整站模板」；主按钮指向 `/components`，次按钮指向 `/blocks`。
     2. **可交互组件墙（`LiveBentoWall`）**：保留 10–12 个免费高质感可交互单组件。
     3. **区块实景舞台（新增 `src/components/home/home-blocks-showcase.tsx`）**：首页嵌入式全宽舞台，顶部 4 个切换标签（双栏首屏 / 数据表格 / AI 对话工作台 / 特性网格，阶段 13 后替换为最具代表性的 4 条线旗舰区块），内置主题预设切换与直达 `/blocks` 入口。
     4. **整站模板横览（新增 `src/components/home/home-templates-strip.tsx`）**：2×2 卡片展示 4 套代表整站模板（标题、包含分节标签、单购价与全屏预览入口），直达 `/templates`。
     5. **代理接入与风格对比**：保留 `AgentBento` 与 `StyleCompare`。
     6. **精简 Pro 入口与常见问题**：保留精简的 Pro 三档摘要入口与 4–5 条聚焦使用与安装的核心问答，删除与定价页重复的长段说明。
3. **组件详情页与模板详情页补齐**：
   - 组件详情页：当 `item.section === "blocks"` 时，舞台默认使用宽屏无多余内缩边距布局，并在顶部工具栏补充「全屏预览」按钮（打开 `/preview/blocks/<slug>`）。
   - 模板详情页（[template-detail-client.tsx](../src/app/templates/[slug]/template-detail-client.tsx)）：在 [src/data/templates.ts](../src/data/templates.ts) 为 `TemplateItem` 新增 `blockSlugs: string[]`、`fileTree: string[]`、`setupSteps: string[]` 三个字段（为现有 `T.01`–`T.04` 补齐真实数据）；模板详情页预览区下方新增三张结构化信息卡：**包含区块与组件**（可点击跳转对应组件/区块页）、**项目目录结构**（等宽只读文件树）、**技术栈与接入步骤**。
4. **定价页瘦身（`src/app/pricing/page.tsx` & `src/components/pricing/*`）**：
   - 由 9 个板块收束为 5 块：**页头与交付方式切换（`DeliveryPreview`）** → **三档定价矩阵（`PricingMatrix` `mode="three-tier"`）** → **三档能力对比表（`LicenseComparisonTable`）** → **授权激活与说明（`LicenseWorkbench`）** → **精简授权问答（`PricingFaq`）**。
   - 移除 `CostReplacementCard` 与首页重复的常见问题条目；`RoiCalculator` 移出默认主流程（保留为独立 `B.12` 区块供展示）；`TechnicalPillars` 与 `ValuePropsSplit` 精简合并，不与首页 `AgentBento` 重复堆砌。
   - 统一 [pricing-faq.tsx](../src/components/pricing/pricing-faq.tsx) 的展开动画为 `EASE_OUT`（`0.22s`），移除多余 `AnimatePresence` 与 `SPRING_SMOOTH`。

---

## 四、阶段 12 精确规格：免费打底组件扩充（+36 项）

全部 36 项均为 `tier: "free"`，按 `src/registry/<section>/<slug>/{meta.ts,component.tsx,demo.tsx}` 交付，并同步在 `src/components/previews/<section>-previews.tsx` 以单层 `next/dynamic` 注册。所有组件均须补齐键盘操作、触屏回退、受控与非受控模式、零裸色值与 `tests/` 用例。

### 4.1 基础交互原语（`ui`: `U.35`–`U.44`，10 项）

| 编号 | slug | 中文名 | 底座与依赖 | 核心接口与工程要求 |
| --- | --- | --- | --- | --- |
| `U.35` | `drawer` | 手势底部抽屉 | `@base-ui/react/dialog` + `motion` | 底部滑出，支持 `snapPoints`（如 `[0.45, 0.9]`）、下拉拖拽关闭（`useMotionValue` 直驱 `y`，释放按阈值回弹或关闭）、安全区留白与 `Escape` 关闭 |
| `U.36` | `navigation-menu` | 多列导航菜单 | `@base-ui/react/navigation-menu` | 顶栏多列展开菜单，支持共享面板尺寸过渡、键盘左右/回车导航、失焦与 `Escape` 关闭 |
| `U.37` | `tree-view` | 层级目录树 | 无额外依赖 | 泛型节点树，支持受控 `expandedIds`/`selectedIds`、键盘上下左右展开收起、`role="tree"`/`treeitem`、自定义节点图标与状态徽章插槽 |
| `U.38` | `resizable-panels` | 可调分栏容器 | 无额外依赖 | `ResizablePanelGroup`/`ResizablePanel`/`ResizableHandle`，支持 `horizontal`/`vertical`、拖拽调整 CSS 变量/flex 比例（拖拽中直写 DOM 样式，松手回调 `onLayout`）、双击复位、键盘方向键步进 |
| `U.39` | `password-input` | 密码强度输入 | `lucide-react` | 显隐切换按钮（带可读 `aria-label`）、自定义强度规则数组、4 档强度条（`scaleX` 零重排）与校验清单，支持 `ComponentPropsWithRef` |
| `U.40` | `formatted-input` | 格式化输入 | 无额外依赖 | 支持 `mode="phone" | "currency" | "card"`，前缀区号/币种选择，输出未格式化原始值与展示值双回调，光标位置稳定 |
| `U.41` | `rating` | 星级评分 | `lucide-react` + `@/lib/sound` | 支持 `max`、`allowHalf`、`readOnly`、键盘左右与数字键调节、`role="radiogroup"` 或 `slider` 语义与离散轻触音效 |
| `U.42` | `copy-field` | 复制密钥条 | `lucide-react` + `@/lib/sound` | 面向密钥、令牌与命令行的只读条，支持 `masked` 脱敏切换、等宽字体、复制成功态自动复位（清理定时器） |
| `U.43` | `color-picker` | 调色面板 | `@base-ui/react/popover` | 二维饱和度/明度画板（`MotionValue` 直驱指示点，`touch-pan-y` 防阻塞或局部拖拽）、色相与透明度轨道、HEX/RGB/OKLCH 互转与复制 |
| `U.44` | `mention-input` | 提及输入框 | `@base-ui/react/popover` | 支持配置触发符（`@`/`/`）、过滤候选列表、键盘上下选中、防中文输入法 `isComposing` 回车误提交，输出纯文本与提及实体数组 |

### 4.2 动效原语与图表（`motion`: `M.34`–`M.49`，16 项）

| 编号 | slug | 中文名 | 核心接口与性能约束 |
| --- | --- | --- | --- |
| `M.34` | `text-shimmer` | 扫光文字 | 支持 `duration`、`spread`、`as` 多态标签；纯 CSS 渐变位移动画；减弱动效下显示静态清晰文字 |
| `M.35` | `text-scramble` | 字符解码 | 支持 `trigger="hover" | "mount" | "manual"` 与自定义字符集；使用 `requestAnimationFrame` 直接写 `ref.current.textContent`，不逐帧 `setState`，卸载清理帧回调 |
| `M.36` | `word-rotate` | 词组轮换 | 接收 `words: string[]`、`interval`；仅动画 `y` 与 `opacity`（`EASE_OUT`/`EASE_EXIT`），离屏暂停定时器，提供静态读屏文本 |
| `M.37` | `scroll-text-reveal` | 滚动逐词显色 | 接收长句文本，按词/字拆分并由 `useScroll` + `useTransform` 驱动 `opacity` 由次要灰度提亮至主墨色；减弱动效直接全亮 |
| `M.38` | `marquee` | 无缝跑马灯 | 支持 `direction="horizontal" | "vertical"`、`reverse`、`pauseOnHover`、`speed`；纯 CSS `translate3d` 无缝双轨，边缘渐变遮罩，减弱动效暂停 |
| `M.39` | `scroll-progress` | 阅读进度条 | 绑定页面或指定滚动容器 `containerRef`，`useScroll` + `useSpring(SPRING_PROGRESS)` 直驱 `scaleX` + `origin-left` |
| `M.40` | `sticky-scroll-reveal` | 吸顶滚动联动 | 接收 `items: { id, title, description, visual }[]`；桌面端左侧滚动、右侧粘性容器交叉淡入切换；手机端自动堆叠图文 |
| `M.41` | `morphing-dialog` | 共享变形弹层 | `MorphingDialog`、`Trigger`、`Content`、`Close`；共享 `layoutId` 平滑展开为居中浮层，支持 `Escape` 关闭与焦点回退 |
| `M.42` | `spotlight-card` | 边界追光卡片 | 仅响应鼠标指针移动，直写容器 `--mx`/`--my` CSS 变量驱动 1px 边界与表面柔光，零 React 重渲染 |
| `M.43` | `border-beam` | 边框流光轨 | 可放入任意圆角容器的绝对定位装饰件，支持 `size`、`duration`、`delay`、`borderWidth`；减弱动效自动隐藏或静止 |
| `M.44` | `magnetic-button` | 磁吸交互容器 | 包裹任意按钮或图标，鼠标移入按 `MotionValue` + `SPRING_SNAPPY` 轻微偏移（最大 `8px`），离开归零；触屏静默透传 |
| `M.45` | `device-mockup` | 设备展示样机 | 支持 `variant="browser" | "mobile" | "terminal"`、`title`/`url` 与 `children` 插槽，全量使用语义变量与 1px 描边 |
| `M.46` | `animated-list` | 动态事件队列 | 支持受控数组或演示步进模式，新项从顶部以 `SPRING_SNAPPY` 压入，支持暂停与清空，遵循减弱动效 |
| `M.47` | `bloom-menu` | 花瓣展开菜单 | 圆形触发按钮点击后按弧形或圆周展开子动作项（`transform`/`opacity` 错峰展开），完整 `aria-expanded`、`Escape` 与方向键支持 |
| `M.48` | `kanban-board` | 拖拽任务看板 | 通用轻量看板原语，支持多列、拖拽或键盘按钮跨列移动卡片、列计数、自定义卡片渲染函数，受控 `columns` 与 `onMove` |
| `M.49` | `funnel-chart` | 交互转化漏斗图 | 零图表库依赖 SVG 漏斗图，消费 `--chart-1..8`，悬停或轻点展示步骤转化率与总转化率，`touch-pan-y` 防阻塞滚动；同步加入 `CHART_COLLECTION.refs` 接入 `/charts` |

### 4.3 AI 代理打底原语（`agents`: `A.20`–`A.25`，6 项）

| 编号 | slug | 中文名 | 核心接口与交互要求 |
| --- | --- | --- | --- |
| `A.20` | `token-usage-meter` | 上下文用量表 | 支持 `used`、`limit`、`breakdown`（输入/输出/缓存命中）、`estimatedCost`、`variant="ring" | "bar"`，进度填充用 `scaleX` / `strokeDashoffset`，等宽数字 |
| `A.21` | `chain-of-thought` | 流式思考折叠条 | 遵循四态契约（`idle`/`streaming`/`done`/`error`），流式态实时计时与摘要预览，完成后自动收起，点击平滑展开步骤列表 |
| `A.22` | `tool-call-timeline` | 工具调用瀑布流 | 接收带 `startMs`/`durationMs`/`status`/`input`/`output` 的工具调用数组，横轴按相对耗时渲染并发瀑布条（`scaleX`），点击展开详情 |
| `A.23` | `branch-switcher` | 消息分支切换 | 受控 `branches`、`activeIndex`、`onChange`、`onRegenerate`，支持 `1 / N` 左右切分支、键盘快捷键与差异提示 |
| `A.24` | `prompt-suggestions` | 快捷指令卡片 | 接收分组或平铺提示词数组，支持图标插槽、点击回调回填输入框，窄屏自动单列/双列自适应 |
| `A.25` | `mcp-server-card` | MCP 服务状态卡 | 展示服务名、连接状态（在线/连接中/错误）、延迟、工具列表折叠展开、重连回调与配置片段复制 |

### 4.4 东方雅集免费原子件（`oriental`: `E.23`–`E.26`，4 项）

| 编号 | slug | 中文名 | 核心接口与材质规范 |
| --- | --- | --- | --- |
| `E.23` | `scroll-roller` | 卷轴展开容器 | 支持受控展开、视口进入自动展开与点击收放，使用 `clipPath` 水平舒展画心，两侧木轴材质用 `--oriental-scroll-*` 可覆盖变量 |
| `E.24` | `xuan-divider` | 宣纸印款分割线 | 细墨线配居中篆章或文字落款，支持朱文/白文印款与虚实墨线变体 |
| `E.25` | `vertical-colophon` | 竖排题跋卡 | 桌面端 `writing-mode: vertical-rl` 排版，窄屏自动切为横排；支持正文、落款与印章插槽，提供切换阅读方向开关 |
| `E.26` | `gongbi-frame` | 绢本装裱画框 | 依据传统立轴/册页比例配置绫边与细墨内框，内置 `stage` 与标题牌记槽，可承接任意图片或器物组件 |

---

## 五、阶段 13–14 精确规格：Pro 动效区块、完整单页与整站模板

### 5.1 新增 22 个 Pro 区块（`blocks`: `B.21`–`B.42`）

全部设为 `tier: "pro"`、`stageWidth: "wide"`，设置对应 `blockCategory`，全部暴露受控数据、状态与回调接口，不写死不可替换的演示文案或图标枚举：

| 编号 | slug | 中文名 | blockCategory | 核心构成与动效要点 |
| --- | --- | --- | --- | --- |
| `B.21` | `hero-showcase-scroll` | 视差舞台首屏 | `marketing` | 居中标题、双按钮与下方 `device-mockup` 舞台；随滚动平滑由微倾归平（`useScroll` + `useTransform` 仅驱 `transform`） |
| `B.22` | `hero-interactive-terminal` | 命令行交互首屏 | `marketing` | 双栏开发者首屏：左侧定位与双 CTA，右侧多标签交互终端（安装/配置/运行逐步高亮与一键复制） |
| `B.23` | `logo-marquee-wall` | 双轨标识与指标带 | `marketing` | 组合 `marquee` 双轨反向滚动标识墙 + 底部 4 列等宽数字信任指标条 |
| `B.24` | `feature-scroll-story` | 吸顶特性叙事节 | `marketing` | 组合 `sticky-scroll-reveal`，左侧 4 段产品能力分节，右侧吸顶交互面板随滚动切换 |
| `B.25` | `comparison-table-block` | 方案能力对比区块 | `marketing` | 吸顶表头、分组能力行、支持/差值高亮、移动端切换为单方案聚焦对比 |
| `B.26` | `cta-ambient-banner` | 文末转化横幅 | `marketing` | 支持浅色宣纸与深色曜石双表面、1px 边界追光/流光与双操作按钮 |
| `B.27` | `site-footer-matrix` | 多列页脚区块 | `marketing` | 品牌区、四列链接、邮件订阅受控表单（含提交态与错误提示）、状态指示点与合规链接 |
| `B.28` | `app-shell-sidebar` | 多级侧栏应用壳 | `saas` | 可折叠侧栏、工作区切换器、分组导航、顶栏面包屑与搜索入口、移动端自动转为抽屉 |
| `B.29` | `analytics-dashboard-block` | 多图联动分析看板 | `saas` | 时间区间切换联动 4 个 KPI 指标卡、`AreaChart`、`BarChart`、`FunnelChart` 与明细表 |
| `B.30` | `billing-subscription-block` | 账单与订阅管理 | `saas` | 当前套餐状态卡、资源配额 `scaleX` 进度条、支付方式管理与历史账单下载表 |
| `B.31` | `onboarding-wizard` | 多步引导向导 | `saas` | 左侧步骤进度清单、右侧 3–4 步受控表单平滑切换、支持上一步/跳过/校验阻塞与完成回调 |
| `B.32` | `team-rbac-panel` | 成员与角色权限区块 | `saas` | 邮件邀请表单、成员列表筛选、角色权限开关矩阵、待接受邀请管理与移除确认对话框 |
| `B.33` | `audit-log-timeline` | 审计日志流 | `saas` | 按操作人/动作类型/日期筛选的日志表，点击行打开 `Sheet` 侧边抽屉查看 JSON 变更详情 |
| `B.34` | `agent-chat-shell` | 三栏 AI 对话应用壳 | `ai` | 左侧会话列表与新建、中间流式对话（含 `chain-of-thought`/`branch-switcher`/`prompt-input`）、右侧可折叠产物/上下文抽屉 |
| `B.35` | `workflow-node-canvas` | 代理工作流画布 | `ai` | 触发/模型/工具/分支四类节点、SVG 贝塞尔连线、缩放平移、节点点击高亮上下游链路与模拟运行态 |
| `B.36` | `eval-benchmark-matrix` | 多模型评测对比矩阵 | `ai` | 同一提示词下多模型输出并排对比、首字延迟/吞吐/成本指标与人工打分回调 |
| `B.37` | `knowledge-base-manager` | 知识库与切片管理 | `ai` | 文档上传队列、索引状态、切片块列表预览与顶部相似度召回调试条 |
| `B.38` | `voice-assistant-stage` | 实时语音交互舞台 | `ai` | 组合 `voice-orb`、实时流式转写字幕区、打断/静音/输入设备切换与状态提示 |
| `B.39` | `oriental-exhibition-hero` | 山水卷轴整屏开场 | `oriental` | 结合 `song-mist-hero` 云岚景深、竖排题跋、卷轴标题显现与双操作按钮的整屏品牌首屏 |
| `B.40` | `artifact-collection-wall` | 器物典藏展陈墙 | `oriental` | 按朝代与器物材质筛选的非对称展陈网格，点击以 `morphing-dialog` 展开器物规格与考据卡 |
| `B.41` | `craft-process-timeline` | 工艺工序长卷 | `oriental` | 横向步进或滚动推进 5–6 道传统工艺，左侧工序目录、右侧材质肌理卡与等宽规格参数 |
| `B.42` | `atelier-editorial-split` | 品牌叙事对页区块 | `oriental` | 左侧 `gongbi-frame` 装裱画面与矿物色号落款、右侧品牌故事与器物参数表，适配文创与建筑品牌 |

### 5.2 新增 6 套 Pro 完整单页（`src/data/pages.ts` & `src/components/pages/`）

完整单页作为独立数据层定义在 `src/data/pages.ts`（不破坏既有 5 大 Registry 分区），同步接入 `/blocks` 的「完整单页」分类、详情路由 `/pages/[slug]`（复用视口切换 + 包含区块清单 + 授权说明）与独立预览路由 `/preview/pages/[slug]`：

| 编号 | slug | 名称 | 组合区块 |
| --- | --- | --- | --- |
| `P.01` | `saas-landing-page` | SaaS 产品着陆页 | `hero-showcase-scroll` + `logo-marquee-wall` + `feature-scroll-story` + `comparison-table-block` + `dual-pricing` + `cta-ambient-banner` + `site-footer-matrix` |
| `P.02` | `pricing-page` | 商业定价与授权页 | 周期与席位切换 + `pricing-matrix` + `comparison-table-block` + 授权常见问题 + `cta-ambient-banner` |
| `P.03` | `auth-flow-page` | 全流程认证页 | 左侧品牌展示面板 + 右侧登录 / 注册 / `otp-input` 验证码 / 重置密码四态无缝切换 |
| `P.04` | `workspace-settings-page` | 工作区设置中心 | 侧栏子导航 + `settings-panel` + `team-rbac-panel` + `billing-subscription-block` + `audit-log-timeline` |
| `P.05` | `docs-changelog-page` | 文档与发版中心 | 左侧 `tree-view` 文档树 + 正文流式排版与 `code-block` + 右侧目录 + `changelog-feed` |
| `P.06` | `oriental-brand-page` | 东方器物品牌专题页 | `oriental-exhibition-hero` + `craft-process-timeline` + `artifact-collection-wall` + `duobaoge-bento` + `atelier-editorial-split` |

### 5.3 新增 4 套 Pro 整站模板（`src/data/templates.ts`: `T.05`–`T.08`）

每套模板在 `src/components/templates/` 中单独文件实现并通过 `next/dynamic` 按需加载，补齐 `blockSlugs`、`fileTree`、`setupSteps` 字段：

| 编号 | slug | 名称 | 核心视图与交互能力 |
| --- | --- | --- | --- |
| `T.05` | `devtool-docs` | 开发者工具与文档站 | `hero-interactive-terminal` + 多语言 SDK 代码切换 + 接口调试与文档树 + `comparison-table-block` + `changelog-feed` |
| `T.06` | `ai-eval-hub` | AI 知识库与评测平台 | `app-shell-sidebar` 承接 `agent-chat-shell`、`knowledge-base-manager`、`eval-benchmark-matrix`、`workflow-node-canvas` 与 `billing-subscription-block` 多视图切换 |
| `T.07` | `design-studio` | 作品集与设计工作室站 | 大排版首屏 + 分类筛选作品墙 + `morphing-dialog` 案例展开 + 工艺/服务流程 + 委托表单与 `site-footer-matrix` |
| `T.08` | `oriental-commerce` | 东方器物与茶室商店 | `oriental-exhibition-hero` + `artifact-collection-wall` + 器物详情（材质切换与规格碑）+ `craft-process-timeline` + `drawer` 购物清单抽屉 |

---

## 六、可直接并入 ROADMAP.md 的分阶段任务卡片

执行代理开工时，先把本章还没写进手册的任务卡复制到 [ROADMAP.md](../ROADMAP.md) 第四章，同步更新「三、阶段进度总览」与「一、当前执行指针」，再按序逐张推进。已经做完的卡片留在 `docs/历程/`。

### 阶段 10：源码门禁、分层重划与全站口径收口

- [ ] **`P10-1` 存量 128 项免费与 Pro 边界重划**
  - **执行内容**：
    1. 按本文档 2.1 清单修改 30 个组件的 `meta.ts`（28 项释放为 `free`，`B.01`/`B.19` 调整为 `pro`）。
    2. 为全部 20 个存量 `blocks` 补齐 `blockCategory` 与 `stageWidth: "wide"`，并在 `src/registry/types.ts`、`scripts/build-registry.ts` 与 `scripts/verify-registry.ts` 中加入字段类型与校验。
  - **涉及文件**：`src/registry/types.ts`、`src/registry/{motion,agents,oriental,blocks}/**/meta.ts`、`scripts/build-registry.ts`、`scripts/verify-registry.ts`
  - **验收标准**：`128` 项中 `free: 113`、`pro: 15`（全部位于 `blocks`）；`npm run registry:verify` 与 `npm run build` 通过。

- [ ] **`P10-2` 源码门禁分层构建、详情页 CLI 收口、参数联动与 MCP 权限分级**
  - **执行内容**：
    1. 改造 `scripts/build-registry.ts`：公开 `public/r/<slug>.json` 对 Pro 条目移除 `files[].content` 并写入 `meta.requiresLicense: true`；完整 Pro JSON 输出至 `.pro-registry/`（加入 `.gitignore`）；`src/generated/registry-sources.ts` 对 Pro 条目仅输出 `previewSnippet`（最多 12 行头部签名），不打包完整实现。
    2. 改造 `src/app/components/[section]/[slug]/component-detail-client.tsx` 与 `src/data/catalog.ts`：锁定态同时覆盖「源码」与「CLI」标签（移除公开直链与原始 JSON 按钮，展示私有源配置）；为含 `params` 的组件新增随参数面板联动的可复制示例片段。
    3. 清理 `src/components/app-provider.tsx` 中的客户端明文激活码白名单与 `LINYI-` 泛前缀放行，改为 `NEXT_PUBLIC_LICENSE_VERIFY_URL` 可插拔校验，静态演示站如实提示。
    4. 改造 `packages/mcp/src/server.mjs` 与 `data-source.mjs`：Pro 组件默认不返回 `source`（仅返回接口契约与预览链接，配置私有环境变量后才读取源码）；修正 `motion` 分类名称为 `动效组件`；补齐 `tests/mcp/server.test.ts` 用例。
  - **涉及文件**：`.gitignore`、`scripts/build-registry.ts`、`src/data/catalog.ts`、`src/app/components/[section]/[slug]/component-detail-client.tsx`、`src/components/app-provider.tsx`、`src/components/pricing/license-workbench.tsx`、`packages/mcp/src/{server,data-source}.mjs`、`tests/mcp/server.test.ts`
  - **验收标准**：脚本核验 `public/r/` 与 `out/` 不含任一 Pro 组件完整源码；Pro 详情页源码与 CLI 标签均无公开源码泄露；免费组件调参后可复制对应参数示例；`npm test`、`npm run mcp:smoke`、`npm run build` 通过。

- [ ] **`P10-3` 定价 SKU 收束为三档、信息密度收缩为组件级与全站口径清理**
  - **执行内容**：
    1. 更新 `src/data/pricing.ts` 收束为三档主价格；升级 `PricingMatrix`（`B.11`）支持三档模式并保持既有 props 向后兼容；同步收束 `comparison-and-cost.tsx`、`value-props-split.tsx`、`pricing-faq.tsx`、`src/app/pricing/page.tsx`、`src/app/pro/page.tsx`、`src/app/llms.txt/route.ts` 与 `src/app/llms-full.txt/route.ts`。
    2. 清除全站残留的硬编码 `128` / `87` 数字，改为由数据源动态读取；统一 `pricing-faq.tsx` 展开动效为 `EASE_OUT`（`0.22s`）。
    3. 按 2.4 节将 `data-density` 明确收缩为组件级变量能力，清理 `app-provider.tsx` 残余代码并同步更新 `DESIGN_PRINCIPLES.md`、`docs/通用规范.md`、`scripts/agent-manifests.ts` 与 `packages/mcp/src/server.mjs`。
  - **涉及文件**：`src/data/pricing.ts`、`src/registry/blocks/pricing-matrix/component.tsx`、`src/components/pricing/**`、`src/app/{pricing,pro}/page.tsx`、`src/app/{llms.txt,llms-full.txt}/route.ts`、`src/components/app-provider.tsx`、`DESIGN_PRINCIPLES.md`、`docs/通用规范.md`、`scripts/agent-manifests.ts`、`packages/mcp/src/server.mjs`
  - **验收标准**：全仓无过时数字、无 `光学与动效` 命名残留、密度口径在代码/文档/MCP 三处一致；`npm run writing:check`、`npm run lint`、`npm test`、`npm run mcp:smoke`、`npm run build` 全部通过。

### 阶段 11：区块全宽舞台与官网 UI 升级

- [ ] **`P11-1` `PreviewFit` 三档宽度与独立区块预览路由、全宽舞台 `BlockStage`**
  - **执行内容**：
    1. 升级 `src/components/ui/preview-fit.tsx` 支持 `narrow`（`240`）/ `card`（`460`）/ `wide`（`960`）三档，优先读取 `meta.stageWidth`。
    2. 新增 `src/app/preview/blocks/[slug]/page.tsx` 独立静态预览页，支持 `postMessage` 同步明暗主题、预设与重播动效并上报高度。
    3. 新增 `src/components/blocks/block-stage.tsx`（`BlockStage`）与 `src/components/blocks/blocks-showcase-client.tsx`，改造 `/blocks` 与 `/components/blocks` 为「场景筛选 + 粘性侧目录 + 单列全宽 `BlockStage`」。
  - **涉及文件**：`src/components/ui/preview-fit.tsx`、`src/components/previews/specimen-card.tsx`、`src/app/preview/blocks/[slug]/page.tsx`、`src/components/blocks/{block-stage,blocks-showcase-client}.tsx`、`src/app/blocks/page.tsx`、`src/app/components/[section]/section-catalog-client.tsx`
  - **验收标准**：`/blocks` 在 1440px 下以完整桌面多栏展示宽幅区块，切换 768px / 390px 断点真实触发响应式布局；重播动效与主题预设切换正常；375/768/1024/1440/1920 五档视口零横向溢出；`npm run build` 通过。

- [ ] **`P11-2` 顶栏收束、首页实景区块舞台与模板横览、详情页与定价页瘦身**
  - **执行内容**：
    1. 收束 `SiteHeader` 主导航为「组件（下拉） / 区块与整页 / 模板 / 定价」，同步更新 `SiteFooter`、`command-palette.tsx` 与 `sitemap.ts`。
    2. 升级首页 `src/app/page.tsx`：新增 `HomeBlocksShowcase`（4 场景可切换全宽实景区块舞台）与 `HomeTemplatesStrip`（4 套模板横览），精简 Hero 文案与首页 FAQ（去掉与定价页重复项）。
    3. 升级 `ComponentDetailClient`（`blocks` 宽屏舞台 + 全屏预览按钮）与 `TemplateDetailClient`（在 `src/data/templates.ts` 补齐 `blockSlugs`/`fileTree`/`setupSteps`，详情页下方新增三张结构化交付信息卡）。
    4. 按 3.4 节完成 `/pricing` 页面瘦身（9 块收束为 5 块）。
  - **涉及文件**：`src/components/{site-header,site-footer,command-palette}.tsx`、`src/app/sitemap.ts`、`src/app/page.tsx`、`src/components/home/{home-blocks-showcase,home-templates-strip}.tsx`、`src/app/components/[section]/[slug]/component-detail-client.tsx`、`src/data/templates.ts`、`src/app/templates/[slug]/template-detail-client.tsx`、`src/app/pricing/page.tsx`
  - **验收标准**：首页首帧无 `opacity: 0` 遮挡，CLS 保持为 0；五档视口无溢出；`npm run writing:check`、`npm run lint`、`npm test`、`npm run test:a11y`、`npm run build` 全部通过。

### 阶段 12：免费打底组件扩充（+36 项）

- [ ] **`P12-1` 新增基础交互原语第一批（`U.35`–`U.39`：`drawer`、`navigation-menu`、`tree-view`、`resizable-panels`、`password-input`）**
  - **涉及文件**：`src/registry/ui/{drawer,navigation-menu,tree-view,resizable-panels,password-input}/{meta.ts,component.tsx,demo.tsx}`、`src/components/previews/ui-previews.tsx`、`tests/ui/*.test.tsx`
  - **验收标准**：三件套与动态预览完整、键盘与无障碍测试通过、零裸色值、`npm test` 与 `npm run build` 通过。

- [ ] **`P12-2` 新增基础交互原语第二批（`U.40`–`U.44`：`formatted-input`、`rating`、`copy-field`、`color-picker`、`mention-input`）**
  - **涉及文件**：`src/registry/ui/{formatted-input,rating,copy-field,color-picker,mention-input}/{meta.ts,component.tsx,demo.tsx}`、`src/components/previews/ui-previews.tsx`、`tests/ui/*.test.tsx`
  - **验收标准**：中文输入法组合态回车不误提交；连续拖拽不逐帧重渲染；`npm test`、`npm run test:a11y`、`npm run build` 通过。

- [ ] **`P12-3` 新增文本与滚动动效原语（`M.34`–`M.41`：`text-shimmer`、`text-scramble`、`word-rotate`、`scroll-text-reveal`、`marquee`、`scroll-progress`、`sticky-scroll-reveal`、`morphing-dialog`）**
  - **涉及文件**：`src/registry/motion/{text-shimmer,text-scramble,word-rotate,scroll-text-reveal,marquee,scroll-progress,sticky-scroll-reveal,morphing-dialog}/**`、`src/components/previews/motion-previews.tsx`
  - **验收标准**：全部仅动画合成层属性并遵循 `prefers-reduced-motion: reduce`；`npm test`、`npm run test:a11y`、`npm run build` 通过。

- [ ] **`P12-4` 新增光效容器、交互控件与转化漏斗图（`M.42`–`M.49`：`spotlight-card`、`border-beam`、`magnetic-button`、`device-mockup`、`animated-list`、`bloom-menu`、`kanban-board`、`funnel-chart`）**
  - **涉及文件**：`src/registry/motion/{spotlight-card,border-beam,magnetic-button,device-mockup,animated-list,bloom-menu,kanban-board,funnel-chart}/**`、`src/components/previews/motion-previews.tsx`、`src/data/catalog.ts`（`funnel-chart` 加入 `CHART_COLLECTION`）
  - **验收标准**：指针光效与磁吸不逐帧 `setState`、触屏自动回退；`/charts` 页面展示 6 个图表组件；`npm test`、`npm run test:a11y`、`npm run build` 通过。

- [ ] **`P12-5` 新增 AI 代理打底原语（`A.20`–`A.25`）与东方雅集免费原子件（`E.23`–`E.26`）**
  - **涉及文件**：`src/registry/agents/{token-usage-meter,chain-of-thought,tool-call-timeline,branch-switcher,prompt-suggestions,mcp-server-card}/**`、`src/registry/oriental/{scroll-roller,xuan-divider,vertical-colophon,gongbi-frame}/**`、`src/components/previews/{agent,oriental}-previews.tsx`、`tests/agents-blocks/core.test.tsx`
  - **验收标准**：AI 组件遵循四态受控契约，东方器物材质色全部采用 `--oriental-<组件>-*` 可覆盖变量；`npm run writing:check`、`npm test`、`npm run test:a11y`、`npm run build` 通过。

### 阶段 13：Pro 动效与业务区块（+22 项）及完整单页（+6 套）

- [ ] **`P13-1` 新增营销动效区块（`B.21`–`B.27`：`hero-showcase-scroll` 至 `site-footer-matrix`）**
  - **涉及文件**：`src/registry/blocks/{hero-showcase-scroll,hero-interactive-terminal,logo-marquee-wall,feature-scroll-story,comparison-table-block,cta-ambient-banner,site-footer-matrix}/**`、`src/components/previews/block-previews.tsx`
  - **验收标准**：全部 `tier: "pro"`、`blockCategory: "marketing"`，在 `/blocks` `BlockStage` 与 `/preview/blocks/[slug]` 下四套预设与多视口正常，`public/r/` 无 Pro 实现源码泄露；`npm test` 与 `npm run build` 通过。

- [ ] **`P13-2` 新增 SaaS 应用与控制台区块（`B.28`–`B.33`：`app-shell-sidebar` 至 `audit-log-timeline`）**
  - **涉及文件**：`src/registry/blocks/{app-shell-sidebar,analytics-dashboard-block,billing-subscription-block,onboarding-wizard,team-rbac-panel,audit-log-timeline}/**`、`src/components/previews/block-previews.tsx`
  - **验收标准**：全部 `blockCategory: "saas"`，数据与操作回调均受控，`DataTable` 与日志表窄屏安全横向滚动；`npm test`、`npm run test:a11y`、`npm run build` 通过。

- [ ] **`P13-3` 新增 AI 编排工作台区块（`B.34`–`B.38`）与东方展陈区块（`B.39`–`B.42`）**
  - **涉及文件**：`src/registry/blocks/{agent-chat-shell,workflow-node-canvas,eval-benchmark-matrix,knowledge-base-manager,voice-assistant-stage,oriental-exhibition-hero,artifact-collection-wall,craft-process-timeline,atelier-editorial-split}/**`、`src/components/previews/block-previews.tsx`、`src/components/home/home-blocks-showcase.tsx`（更新首页 4 条线旗舰区块展示）
  - **验收标准**：AI 与东方展陈 9 块均通过多视口与四套预设检查，工作流画布拖拽不逐帧重渲染，东方材质色零裸 `#hex`；`npm test`、`npm run test:a11y`、`npm run build` 通过。

- [ ] **`P13-4` 落地 6 套 Pro 完整单页（`P.01`–`P.06`）并接入 `/blocks` 与独立预览路由**
  - **执行内容**：新增 `src/data/pages.ts`、`src/components/pages/**`（单页按需 `next/dynamic`）、`src/app/pages/[slug]/page.tsx` 与 `src/app/preview/pages/[slug]/page.tsx`；在 `/blocks` 新增「完整单页」分类标签；同步 `sitemap.ts`、`llms.txt`、`command-palette.tsx` 与定价页计数。
  - **涉及文件**：`src/data/pages.ts`、`src/components/pages/**`、`src/app/{pages,preview/pages}/[slug]/**`、`src/components/blocks/blocks-showcase-client.tsx`、`src/app/{sitemap.ts,llms.txt/route.ts}`、`src/components/command-palette.tsx`
  - **验收标准**：6 套完整单页在桌面/平板/手机三档视口完整可交互、无横向溢出；`npm run writing:check`、`npm test`、`npm run build` 通过。

### 阶段 14：新增 4 套整站模板与全链路终检验收

- [ ] **`P14-1` 新增开发者工具与文档站（`T.05`）及 AI 知识库与评测平台（`T.06`）**
  - **涉及文件**：`src/data/templates.ts`、`src/components/templates/{devtool-docs-template,ai-eval-hub-template,template-renderer}.tsx`
  - **验收标准**：单独 `next/dynamic` 拆分、含完整 `blockSlugs`/`fileTree`/`setupSteps`、四套预设与五档视口正常；`npm run build` 通过。

- [ ] **`P14-2` 新增作品集与设计工作室站（`T.07`）及东方器物与茶室商店（`T.08`）**
  - **涉及文件**：`src/data/templates.ts`、`src/components/templates/{design-studio-template,oriental-commerce-template,template-renderer}.tsx`、`src/components/home/home-templates-strip.tsx`
  - **验收标准**：全部 8 套模板接入 `/templates`、`/pro`、`sitemap.ts`、`llms.txt` 与 `⌘K` 搜索；`npm run build` 通过。

- [ ] **`P14-3` 全阶段终检验收与回填收口**
  - **执行内容**：
    1. 逐条复核阶段 10 至阶段 14 验收标准及 [DESIGN_PRINCIPLES.md](../DESIGN_PRINCIPLES.md) 第五章反模式清单。
    2. 抽检公开静态产物 `public/r/` 与 `out/`，确认不含任何 Pro 组件完整实现源码。
    3. 抽检 `375` / `768` / `1024` / `1440` / `1920` 五档视口与四套主题预设（东方素宣 / 端砚黑漆 / 中性浅色 / 中性深色）。
    4. 按序运行全部工程防线命令并将完整中文验收摘要回填至 `ROADMAP.md`。
  - **验收标准**：`npm run writing:check`、`npm run registry:verify`、`npm run lint`、`npm test`、`npm run test:a11y`、`npm run mcp:smoke`、`npm run build` 全部退出码为 0。

---

## 七、执行防踩坑提示

- **静态导出路径归一化**：项目开启 `trailingSlash: true`，新增 `/blocks`、`/pages/[slug]`、`/preview/**` 路由的高亮与路径判断一律复用 `src/lib/pathname.ts` 的 `normalizePathname`。
- **`iframe` 主题同步**：`BlockStage` 内的 `iframe` 初次挂载与用户切换局部主题/预设时，都要向 `iframe` 发送当前 `theme` 与 `preset`；`iframe` 内部在 `useEffect` 就绪后也应主动向父窗口发送一次 `ready` 信号，避免竞态丢消息。
- **不破坏既有单测断言**：阶段 10 调整分类名、tier 分布、MCP 行为与定价文案前，先全文检索 `tests/` 中的旧断言并同步更新，确保 `npm test` 反映最新真实契约。
- **单层按需拆分**：新增的 36 个组件预览、22 个区块预览、6 套完整单页与 4 套整站模板，均只在最内层做一次 `next/dynamic`，禁止叠加双层动态导入。
- **中文名与编号唯一**：执行 `npm run registry:verify` 自动校验编号前缀、唯一注册名、唯一中文名、演示导出、依赖声明与零裸色值；如新组件中文名与已有组件接近，用明确修饰语区分。
