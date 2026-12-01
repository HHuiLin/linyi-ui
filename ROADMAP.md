# Linyi UI 分阶段演进与落地执行手册

> 本文档是 Linyi UI 扩充组件品类、完善长期样式架构、同步提升体验的**唯一执行真源**。
> 任何开发者或编码代理在接手迭代任务前，必须先读取本文档以确认当前进度与下一步任务；**每完成一个阶段或单个任务，必须立刻以中文回填过程性进展与状态，未回填视为任务未完成。**

---

## 一、当前执行指针（代理首读区）

| 字段 | 当前值 |
| --- | --- |
| **当前阶段** | 阶段 13 Pro 动效区块与完整单页（进行中） |
| **下一待执行任务** | `P13-2` SaaS 应用与控制台区块 |
| **总进度** | `50 / 56` 项已完成（阶段 0 至阶段 12，阶段 13 完成 1 项） |
| **基线提交记录** | 阶段 10 已把免费与 Pro 边界改完，公开清单不再带 Pro 实现 |
| **当前组件总数** | `171`（基础原语 `ui: 44 [U.01–U.44]` / 动效组件 `motion: 49 [M.01–M.49]` / 东方雅集 `oriental: 26 [E.01–E.26]` / AI 代理 `agents: 25 [A.01–A.25]` / 业务区块 `blocks: 27 [B.01–B.27]`；其中免费 `149`、Pro `22`，Pro 全部在区块） |
| **最后同步日期** | `2026-12-01` |

### 状态标记说明
- `[ ]` 未开始
- `[-]` 进行中（开始改动代码前必须先切换为此状态）
- `[x]` 已完成并通过验收
- `[!]` 已阻塞（必须在底部进展日志中用中文写明阻塞原因与解除条件）

---

## 二、强制执行、中文过程进展与回填协议（强约束）

后续所有执行本手册的开发者与编码代理必须严格遵守以下七条规则：

1. **强制全中文过程性进展（禁止英文叙述）**：
   - 本文档中的所有进度说明、任务状态、过程性进展记录、验收结论、阻塞说明，以及执行过程中向用户汇报的阶段性进展，**必须全部使用自然、平实的中文编写，严禁输出英文句子、英文进展摘要或英文状态标签**（如禁止写 `Done`、`In Progress`、`Fixed ...`、`Refactored ...`、`Blocked by ...` 等）。
   - 仅保留必要的技术原名：文件路径、代码标识符、依赖包名、命令行指令、任务编号（如 `P0-1`）。
   - 文案措辞同时遵守 [DESIGN_PRINCIPLES.md](./DESIGN_PRINCIPLES.md) 第一章约定，使用中性动词（读取、生成、更新、筛选、切换、验证、回填等）。
2. **执行前必读**：开始前必须先读取本文件「一、当前执行指针」及对应任务卡片，并对照 [DESIGN_PRINCIPLES.md](./DESIGN_PRINCIPLES.md) 核查视觉、动效、音效、性能与文案红线。
3. **单步推进与状态锁定**：若未指定具体任务编号，默认按顺序选取**第一个 `[ ]` 任务**执行；开始修改代码前，先将该任务标记改为 `[-]`，并在「五、过程性进展与执行回填日志」中记录中文开工说明。
4. **新增或重构组件标准流程**：
   - 在 `src/registry/<section>/<slug>/` 下维护 `meta.ts`、`component.tsx`、`demo.tsx`（编号顺延当前目录最新编号，不复用历史编号）。
   - 同步在 `src/components/previews/<section>-previews.tsx` 注册实时预览。
   - 基础原语优先基于 `@base-ui/react` 封装，统一支持 `ref` 透传（`ComponentPropsWithRef`）、`render` 多态组合与 `cva` 变体导出。
   - 禁止在组件内写死业务不可覆盖的演示枚举或裸 `#hex` 色值（器物材质算法常量需抽离为可覆盖的 CSS 变量默认值）。
   - 所有新增与重构组件默认兼容手机窄屏、平板与电脑宽屏（避免横向溢出、保证移动端可点击热区与安全区适配），并严守仅动画合成层属性、视口懒挂载与重绘隔离性能红线。
   - 执行 `npm run build`（自动触发 `npm run registry:build` 与 `next build`），确认 `public/r/registry.json`、`src/generated/*` 与静态导出全部通过且无类型错误。
5. **强制同步回填（未回填视为未完成）**：每个任务验收通过后，**必须在同一轮提交或回复前同步更新本文件以下四处（全部使用中文）**：
   - 更新「一、当前执行指针」中的当前阶段、下一待执行任务编号、总进度、最新组件总数与最后同步日期；
   - 将对应任务卡片的勾选框改为 `[x]`，并在任务末尾补充中文完成日期与产物摘要；
   - 更新「三、阶段进度总览」的完成数与状态；
   - 在「五、过程性进展与执行回填日志」末尾追加中文过程记录（写清：开工做了什么、改了哪些文件、遇到了什么问题及如何处理、验证命令结果、下一步衔接项）。
6. **禁止假完成与静默跳步**：构建未通过、预览未接入、过程日志未用中文回填，均不得标记 `[x]`；如需拆分或调整任务，必须先更新本文件对应章节并用中文记录调整原因。
7. **全阶段终检验收与 GitHub 同步收口**：当阶段 0 至阶段 5 全部任务标记为 `[x]` 后，**必须执行阶段 6（`P6-1` 与 `P6-2`）**——逐项核验全量验收标准并通过最终构建与测试，确认文档已全部回填同步后，整理清晰提交并推送同步至 GitHub 远程仓库（推送前需核查工作区无误提交的敏感文件或临时产物），最终在日志中记录远端同步提交号。

---

## 三、阶段进度总览

| 阶段 | 主题 | 核心目标 | 进度 | 状态 |
| --- | --- | --- | :---: | :---: |
| **阶段 0** | 漂移止血与依赖对齐 | 统一文档、提示词与组件数量，补齐源码清单对主题样式的显式依赖 | `3 / 3` | `[x]` |
| **阶段 1** | 长期可扩展样式架构 | 拆分 `globals.css`，解耦中性语义底座与东方预设，补齐密度与图表色板 | `5 / 5` | `[x]` |
| **阶段 2** | 补齐基础交互原语 | 基于 `@base-ui/react` 将 `ui` 目录从 10 个扩充至 26 个以上生产级基础原语 | `6 / 6` | `[x]` |
| **阶段 3** | 业务复合组件与可视化 | 补齐中后台与智能体刚需：搜索选择、日期选择、数据表格、全局通知、图表与文档渲染 | `5 / 5` | `[x]` |
| **阶段 4** | 存量生产化、多端适配与性能加固 | 解除演示写死耦合，补齐无障碍与键盘导航，完成手机/平板/电脑宽窄屏适配与全站性能优化 | `6 / 6` | `[x]` |
| **阶段 5** | 代理接入与工程化防线 | 落地原生 MCP 服务、增强 `llms.txt` 接口契约、建立自动化测试与无障碍校验 | `3 / 3` | `[x]` |
| **阶段 6** | 终检验收与仓库同步 | 全量复核所有阶段验收标准，执行端到端构建与测试，整理提交并同步推送至 GitHub 仓库 | `2 / 2` | `[x]` |
| **阶段 7** | 规范整合与跨项目复用 | 把阶段 0 至阶段 6 沉淀的做法与写作规范并入设计规范，导出跨项目通用版，并把写作词表接入构建；清偿 `oriental/` 材质裸色值基线；增补阶段 8 与后续修复沉淀的规范 | `3 / 3` | `[x]` |
| **阶段 8** | 官网路由架构、加载体验与全站口径校准 | 对照 `beui.dev` 解决跳转卡顿、双层动态加载闪烁、分类胶囊错指单页、首屏文案照抄失真与全站过时数字/重复页面问题 | `5 / 5` | `[x]` |
| **阶段 9** | 首页真实可操作与微交互收口 | 去掉首页上只模仿参考站、切换时整墙重挂的筛选，让卡片里的组件按真实尺寸可操作，并收紧滑块与按压反馈 | `1 / 1` | `[x]` |
| **阶段 10** | 源码门禁、分层重划与全站口径收口 | 免费与 Pro 边界重划，公开清单去掉 Pro 实现，定价收成三档，密度改为组件级 | `3 / 3` | `[x]` |
| **阶段 11** | 区块全宽舞台与官网 UI 升级 | 区块页改为单列全宽舞台，首页补区块实景与模板横览，定价页收成 5 块 | `2 / 2` | `[x]` |
| **阶段 12** | 免费打底组件扩充 | 新增 36 个免费组件：基础原语 10、动效 16、AI 代理 6、东方雅集 4 | `5 / 5` | `[x]` |
| **阶段 13** | Pro 动效区块与完整单页 | 新增 22 个 Pro 区块和 6 套完整单页 | `1 / 4` | `[-]` |
| **阶段 14** | 整站模板与终检验收 | 新增 4 套整站模板，并做全阶段终检 | `0 / 3` | `[ ]` |

---

## 四、分阶段详细执行清单

### 阶段 0：漂移止血与依赖对齐

> 目标：消除文档、生成提示词、源码清单依赖之间的不一致，防止代理与开发者获取到过时或残缺产物。

- [x] **`P0-1` 清理文档与提示词规范漂移**（完成于 `2026-11-27`；已对齐按钮材质与组件数量口径）
  - **执行内容**：
    1. 更新 [README.md](./README.md) 中过时的组件数量（86 → 最新实际口径或改为动态说明）。
    2. 更新 [src/data/catalog.ts](./src/data/catalog.ts) 中 `generateItemPrompt()` 与 `getItemSpecs()` 的旧描述（移除“常规按钮采用 5 层光学 CSS 液态玻璃”，与 [DESIGN_PRINCIPLES.md](./DESIGN_PRINCIPLES.md) 对齐为“默认按钮采用 1px 细描边平面触感，薄液态玻璃仅用于主操作按钮”）。
    3. 核查 [public/AGENTS.md](./public/AGENTS.md) 与 [src/app/llms.txt/route.ts](./src/app/llms.txt/route.ts)，确保两处规范描述完全一致，并增加指向本手册的中文入口说明。
  - **涉及文件**：`README.md`、`src/data/catalog.ts`、`public/AGENTS.md`、`src/app/llms.txt/route.ts`
  - **验收标准**：全仓库搜索 `5 层光学` 与过时组件数无残留冲突；`npm run build` 通过。

- [x] **`P0-2` 补齐源码清单的样式与资源依赖声明**（完成于 `2026-11-27`；已自动注入 `linyi-theme` 并替换 `/paper-grain.png`）
  - **执行内容**：
    1. 修改 [scripts/build-registry.ts](./scripts/build-registry.ts)，自动检测组件源码是否引用 `.ui-btn`、`.lg-btn`、`.btn-beam`、`.tactile`、`.lacquer-panel`、`rounded-panel`、`bg-surface` 等主题类名或变量，在对应 `public/r/<slug>.json` 的 `registryDependencies` 中显式补充 `linyi-theme`。
    2. 在 `linyi-theme.json` 中移除对宿主项目不存在的 `/paper-grain.png` 硬性路径依赖（改为可选变量或轻量内联矢量纹理降级，避免宿主项目产生图片 404 请求）。
  - **涉及文件**：`scripts/build-registry.ts`、`src/app/globals.css`、`public/r/*.json`
  - **验收标准**：执行 `npm run registry:build` 后，抽检 `button.json`、`liquid-glass-button.json`、`prompt-input.json` 均包含完整样式依赖；`npm run build` 通过。

- [x] **`P0-3` 对齐减弱动效全局 CSS 降级规则**（完成于 `2026-11-27`；已统一暂停持续旋转、扫光与条纹位移）
  - **执行内容**：
    1. 在 [src/app/globals.css](./src/app/globals.css) 中补充统一 `@media (prefers-reduced-motion: reduce)` 规则，暂停或关闭 `.btn-beam::before`、`.github-beam-wrap`、`.linyi-diag-stripes`、`.pro-shine-btn::after`、`.lacquer-panel::after` 及 `::view-transition-*` 的持续动画与大位移过渡。
  - **涉及文件**：`src/app/globals.css`
  - **验收标准**：开启系统减弱动效后，页面无持续旋转、扫光或条纹位移；`npm run build` 通过。

---

### 阶段 1：长期可扩展样式架构重构

> 目标：解耦“东方美学预设”与“通用设计系统语义底座”，建立可支撑 200 个以上组件与多行业落地的长期样式体系。
> 参考对标：`shadcn/ui`、`Coss UI`、`Origin UI`。

- [x] **`P1-1` 拆分 `globals.css`：隔离组件库样式与官网私有样式**（完成于 `2026-11-27`；已拆分为 5 个模块化样式文件并收敛 `linyi-theme.json`）
  - **执行内容**：
    1. 将现有 1680 行 [src/app/globals.css](./src/app/globals.css) 拆分为：
       - `src/styles/tokens.css`：纯语义变量（`@theme inline`、颜色、圆角、控件高度、阴影、层级、密度）。
       - `src/styles/primitives.css`：组件库共享基础类（`.ui-btn`、`.lg-btn`、`.btn-beam`、`.tactile`、键盘焦点环、减弱动效规则）。
       - `src/styles/presets/xuan-paper.css`（浅色东方素宣）与 `src/styles/presets/inkstone-obsidian.css`（深色端砚黑漆）。
       - `src/styles/site.css`：官网专属样式（`.linyi-keycap*`、`.github-beam-*`、`.pro-shine-btn`、`.specimen-panel`、`.crosshair`、首页滚动条等），**不打包进 `linyi-theme.json`**。
    2. `src/app/globals.css` 仅按序 `@import` 上述文件；更新 `scripts/build-registry.ts`，使 `linyi-theme.json` 只输出组件库必需样式，避免污染宿主项目。
  - **涉及文件**：`src/styles/**`、`src/app/globals.css`、`scripts/build-registry.ts`
  - **验收标准**：官网视觉与交互无回退；`public/r/linyi-theme.json` 不再包含官网专属样式与全局入侵规则；`npm run build` 通过。

- [x] **`P1-2` 引入中性通用主题预设（多主题热切换架构）**（完成于 `2026-11-27`；已新增中性浅深预设与状态色阶并接入预设切换）
  - **执行内容**：
    1. 新增 `src/styles/presets/neutral-light.css`（现代极简中性浅色）与 `src/styles/presets/neutral-dark.css`（中性深灰深色），与东方素宣、端砚黑漆共用同一套语义变量接口，支持业务方替换品牌强调色。
    2. 补充 `--surface-hover`、`--surface-active`、`--accent-hover`、`--accent-active` 状态色阶变量，减少组件内手写透明度拼色。
    3. 支持通过 `data-preset="xuan" | "neutral"` 切换主题预设，同时保持对现有 `paper` / `obsidian` 的完全兼容。
  - **涉及文件**：`src/styles/presets/*.css`、`src/styles/tokens.css`、`src/components/app-provider.tsx`
  - **验收标准**：现有双主题行为无回归；切换至中性预设时，所有基础原语与业务区块层次与对比度清晰自然；`npm run build` 通过。

- [x] **`P1-3` 建立信息密度、排版尺度与图表色板变量**（完成于 `2026-11-27`；已补齐三档密度、8 色图表调色盘并完成无障碍对比度校准）
  - **执行内容**：
    1. 定义三档信息密度变量（`[data-density="compact" | "default" | "comfortable"]`），统一控制控件高度、容器内边距与行高，同时覆盖密集后台表格与宽松展示页场景。
    2. 在 `tokens.css` 中建立 8 色低饱和数据可视化与分类调色盘（`--chart-1` 至 `--chart-8`，同步映射 `--color-chart-1..8`），分别校准浅色与深色可读性。
    3. 校准 `--fg-muted` 与次要文字对比度，确保正文与次要信息在浅色与深色底面上满足无障碍对比度标准（正文不低于 4.5:1，大字不低于 3:1）。
  - **涉及文件**：`src/styles/tokens.css`、`src/styles/presets/*.css`
  - **验收标准**：样式工具类可直接调用 `bg-chart-1` 至 `bg-chart-8`；对比度核验通过；`npm run build` 通过。

- [x] **`P1-4` 清理基础样式与高频组件中的硬编码色值**（完成于 `2026-11-27`；`primitives.css` 与 `ui/`/`agents/`/`blocks/` 零裸色值）
  - **执行内容**：
    1. 修复 `.inset-well`、`.lacquer-panel`、`.metal-card` 等共享样式中的固定 `#hex`，改为消费语义或材质变量。
    2. 排查 `ui/`、`agents/`、`blocks/` 与 `motion/` 中硬编码的 `#hex`，替换为语义变量，确保多主题切换不出现色差错乱。
    3. 对 `oriental/` 器物组件中必需的矿物颜料常量，抽离为可覆盖的 CSS 变量默认值（例如 `var(--oriental-jade, #...)`）。
  - **涉及文件**：`src/styles/primitives.css`、`src/registry/{ui,motion,agents,blocks,oriental}/**/component.tsx`
  - **验收标准**：`ui/`、`agents/`、`blocks/` 无非必要裸色值；在东方与中性、浅色与深色四组组合下均无破色；`npm run build` 通过。

- [x] **`P1-5` 升级按钮与存量基础原语工程契约（多态渲染、`ref` 透传与变体导出）**（完成于 `2026-11-27`；全部 10 个基础原语已统一 `ref`、`cn` 与 `cva` 变体导出，按钮已支持 `render` 多态）
  - **执行内容**：
    1. 为 [src/registry/ui/button/component.tsx](./src/registry/ui/button/component.tsx) 接入 Base UI `useRender`（或 `render` 属性），支持无缝渲染为链接元素，同时保留 `buttonVariants`、`loading` 与按压 `scale(0.975)`。
    2. 巡检现有 `ui/` 其余 9 个组件（`badge / dialog / dropdown-menu / input / select / slider / switch / tabs / tooltip`），统一补齐 `ComponentPropsWithRef` 透传与必要的 `cva` 变体导出。
  - **涉及文件**：`src/registry/ui/**/component.tsx`、`src/registry/ui/**/demo.tsx`
  - **验收标准**：`Button` 支持通过 `render` 属性渲染为链接；现有 10 个基础原语全部支持 `ref` 透传与 `className` 合并；`npm run build` 通过。

---

### 阶段 2：补齐基础交互原语（`ui`: 10 → 26+）

> 目标：参考 `Coss UI` 与 `Origin UI`，基于 `@base-ui/react` 补齐常规业务开发必用的基础原语，使组件库能够独立承接完整产品界面。

- [x] **`P2-1` 表单基础组：`Checkbox`、`RadioGroup`、`Textarea`（`U.11`–`U.13`）**（完成于 `2026-11-27`；已新增 `Checkbox`/`CheckboxGroup`/`CheckboxCard`、`RadioGroup`/`RadioGroupItem`/`RadioGroupCard` 与 `Textarea` 原语并接入实时预览与源码清单）
  - **执行内容**：
    1. `U.11` `checkbox`：基于 `@base-ui/react/checkbox`（含半选态、卡片式勾选变体与克制勾选动效）。
    2. `U.12` `radio-group`：基于 `@base-ui/react/radio-group` 与 `@base-ui/react/radio`（含列表态与卡片单选态）。
    3. `U.13` `textarea`：支持自动增高、字数统计、错误态与多表面变体。
  - **涉及文件**：`src/registry/ui/{checkbox,radio-group,textarea}/{meta.ts,component.tsx,demo.tsx}`、`src/components/previews/ui-previews.tsx`
  - **验收标准**：键盘方向键与空格切换完整、错误态与禁用态完整、`npm run build` 通过。

- [x] **`P2-2` 表单字段与数字输入：`Field / Form`、`NumberField`（`U.14`–`U.15`）**（完成于 `2026-11-27`；已新增 `Field`/`Form` 与 `NumberField` 原语并支持外部错误映射与横向拖拽微调）
  - **执行内容**：
    1. `U.14` `field`：基于 `@base-ui/react/field` 与 `@base-ui/react/form` 封装标签、辅助说明、校验错误提示与表单容器，自动绑定无障碍关联属性，并提供与主流表单校验方案兼容的示例。
    2. `U.15` `number-field`：基于 `@base-ui/react/number-field`，支持步进增减按钮、拖拽微调、等宽数字与最小/最大边界限制。
  - **涉及文件**：`src/registry/ui/{field,number-field}/{meta.ts,component.tsx,demo.tsx}`、`src/components/previews/ui-previews.tsx`
  - **验收标准**：表单校验错误可被辅助技术自动关联读取；数字输入支持键盘上下微调与边界钳制；`npm run build` 通过。

- [x] **`P2-3` 浮层与确认对话框：`Popover`、`AlertDialog`、`HoverCard`（`U.16`–`U.18`）**（完成于 `2026-11-27`；已新增 `Popover`、`AlertDialog` 与基于 `PreviewCard` 的 `HoverCard`）
  - **执行内容**：
    1. `U.16` `popover`：基于 `@base-ui/react/popover`，支持锚点定位、可选箭头与平滑缩放过渡。
    2. `U.17` `alert-dialog`：基于 `@base-ui/react/alert-dialog`，专用于不可逆危险操作二次确认（点击遮罩不误关、焦点落在安全选项）。
    3. `U.18` `hover-card`：基于 `@base-ui/react/preview-card`（或悬停浮层模式），支持延迟展开与指针移入安全区。
  - **涉及文件**：`src/registry/ui/{popover,alert-dialog,hover-card}/{meta.ts,component.tsx,demo.tsx}`、`src/components/previews/ui-previews.tsx`
  - **验收标准**：按 `Escape` 可关闭、焦点正确回退、浮层与弹窗层级无冲突；`npm run build` 通过。

- [x] **`P2-4` 抽屉与右键菜单：`Sheet`、`ContextMenu`（`U.19`–`U.20`）**（完成于 `2026-11-27`；已新增四向滑出 `Sheet` 与支持子菜单/勾选/单选的 `ContextMenu`）
  - **执行内容**：
    1. `U.19` `sheet`：基于 `@base-ui/react/dialog` 实现四方向滑出抽屉（右、左、下、上），移动端底部抽屉支持平滑退出与安全区适配。
    2. `U.20` `context-menu`：基于 `@base-ui/react/context-menu`，支持分组、快捷键标注、子菜单与勾选/单选项，视觉与下拉菜单统一。
  - **涉及文件**：`src/registry/ui/{sheet,context-menu}/{meta.ts,component.tsx,demo.tsx}`、`src/components/previews/ui-previews.tsx`
  - **验收标准**：多方向抽屉仅动画合成层属性；右键菜单支持键盘导航与视口边界自动翻转；`npm run build` 通过。

- [x] **`P2-5` 折叠面板、切换按钮组与滚动容器：`Accordion`、`ToggleGroup`、`ScrollArea`（`U.21`–`U.23`）**（完成于 `2026-11-27`；已新增精确高度过渡 `Accordion`、多/单选 `ToggleGroup` 与细滑块 `ScrollArea`）
  - **执行内容**：
    1. `U.21` `accordion`：基于 `@base-ui/react/accordion`，支持单选与多选展开，平滑展开收起不产生布局抖动。
    2. `U.22` `toggle-group`：基于 `@base-ui/react/toggle` 与 `@base-ui/react/toggle-group`，覆盖工具栏单选与多选切换场景。
    3. `U.23` `scroll-area`：基于 `@base-ui/react/scroll-area`，提供统一克制的细滚动条与纵横滚动支持。
  - **涉及文件**：`src/registry/ui/{accordion,toggle-group,scroll-area}/{meta.ts,component.tsx,demo.tsx}`、`src/components/previews/ui-previews.tsx`
  - **验收标准**：键盘导航符合无障碍标准；展开收起流畅无卡顿；`npm run build` 通过。

- [x] **`P2-6` 容器与反馈基础件：`Card`、`Avatar`、`Progress`、`Separator`、`Skeleton`、`EmptyState`（`U.24`–`U.29`）**（完成于 `2026-11-27`；已补齐 6 个容器与反馈原语，进度条采用 `scaleX` 零重排驱动）
  - **执行内容**：
    1. `U.24` `card`：语义化复合卡片（头部、标题、描述、主体、底部），支持默认、内嵌槽与可交互变体及同心圆角。
    2. `U.25` `avatar`：基于 `@base-ui/react/avatar`，支持加载失败回退、姓名缩写、状态点与多尺寸，并兼容现有 `avatar-group`。
    3. `U.26` `progress`：基于 `@base-ui/react/progress`（强制使用 `scaleX` + `origin-left` 驱动填充，严禁动画 `width` 触发重排）。
    4. `U.27`–`U.29`：同步补齐轻量原语 `separator`（`@base-ui/react/separator`）、`skeleton`、`empty-state`。
  - **涉及文件**：`src/registry/ui/{card,avatar,progress,separator,skeleton,empty-state}/{meta.ts,component.tsx,demo.tsx}`、`src/components/previews/ui-previews.tsx`
  - **验收标准**：进度条无布局重排；全部新原语已接入预览与源码清单；`npm run build` 通过。

---

### 阶段 3：补齐业务复合组件与数据可视化

> 目标：参考 `Kibo UI`、`Dice UI`、`Bklit UI` 与 `Vercel AI Elements`，补齐中后台与智能体产品的核心高价值组件。

- [x] **`P3-1` 可搜索选择与标签输入：`Combobox` 与 `TagInput`**（完成于 `2026-11-27`；已新增基于 `@base-ui/react/combobox` 的 `Combobox`（`U.30`）与 `TagInput`（`U.31`），内置中文输入法组合态回车防护）
  - **执行内容**：
    1. 基于 `@base-ui/react/combobox` 实现 `combobox`（支持单选、多选、分组、清空、异步过滤与空态提示）。
    2. 实现 `tag-input`（支持回车/逗号分词、退格删除末项、去重、数量上限与键盘切换）。
  - **涉及文件**：`src/registry/ui/{combobox,tag-input}/{meta.ts,component.tsx,demo.tsx}`、`src/components/previews/ui-previews.tsx`
  - **验收标准**：中文输入法组合输入态按回车不误提交；键盘上下选择与当前激活项无障碍声明完整；`npm run build` 通过。

- [x] **`P3-2` 日历与日期范围选择器：`Calendar` 与 `DatePicker`**（完成于 `2026-11-27`；已新增零第三方日期库依赖的 `Calendar`（`U.32`）与 `DatePicker`（`U.33`），支持单日/范围、中文周一首列、年月快切与快捷区间）
  - **执行内容**：
    1. 实现 `calendar` 与 `date-picker`（支持单日、日期范围、常用快捷区间如近 7 天/近 30 天、中文周首与年月快速切换），保证日期键盘网格导航严谨可靠。
  - **涉及文件**：`src/registry/ui/{calendar,date-picker}/{meta.ts,component.tsx,demo.tsx}`、`src/components/previews/ui-previews.tsx`
  - **验收标准**：支持键盘方向键跨周/跨月选择、禁用区间与受控/非受控模式；`npm run build` 通过。

- [x] **`P3-3` 全局命令式通知系统：`Toast` 管理器**（完成于 `2026-11-27`；已新增基于 `@base-ui/react/toast` 的 `toast()` 命令式接口与 `<Toaster />`（`U.34`），并在 `motion/toast-stack` 中补充适用边界说明）
  - **执行内容**：
    1. 基于 `@base-ui/react/toast` 提供命令式调用接口（`toast()`、`toast.success()`、`toast.error()`、`toast.promise()`）与 `<Toaster />` 容器，支持堆叠展开、悬停暂停倒计时、滑动关闭、无障碍实时播报及可选轻触音效。
    2. 保留现有 `motion/toast-stack` 向后兼容，并在文档中说明二者适用场景。
  - **涉及文件**：`src/registry/ui/toast/{meta.ts,component.tsx,demo.tsx}`、`src/components/previews/ui-previews.tsx`
  - **验收标准**：连续触发多条通知可自动堆叠且互不遮挡；鼠标悬停时自动关闭计时器暂停；`npm run build` 通过。

- [x] **`P3-4` 生产级数据表格：`DataTable`**（完成于 `2026-11-27`；已新增强类型 `DataTable`（`B.20`），内置列排序、搜索、分面筛选、行多选批量栏、列显隐、分页、骨架/空态与双密度切换）
  - **执行内容**：
    1. 新增生产级 `data-table`（评估接入 `@tanstack/react-table` 或同等强类型列定义能力）。
    2. 内置列排序、搜索过滤、分面筛选、行多选批量操作栏、列显隐开关、分页器、骨架加载态与空态，支持紧凑与默认两档密度切换。
  - **涉及文件**：`package.json`（如需新增依赖）、`src/registry/blocks/data-table/{meta.ts,component.tsx,demo.tsx}`、`src/components/previews/block-previews.tsx`
  - **验收标准**：全部样式消费语义变量与等宽数字对齐；窄屏支持安全横向滚动；`npm run build` 通过。

- [x] **`P3-5` 数据可视化图表套件与智能体文档渲染器**（完成于 `2026-11-27`；已新增 `BarChart`（`M.30`）、`AreaChart`（`M.31`）、`DonutChart`（`M.32`）与流式 `MarkdownRenderer`（`A.19`），零硬编码色值且全面接入预览与清单）
  - **执行内容**：
    1. 依托 `P1-3` 的 `--chart-1..8` 调色盘，补充轻量交互图表：`bar-chart`、`area-chart`、`donut-chart`（含发丝网格、动态悬浮提示、等宽数值、深浅与多预设主题自动适配）。
    2. 在 `agents/` 下新增 `markdown-renderer`（支持流式输出不闪烁的标题、列表、表格、行内代码与安全链接，复用现有 `code-block` 渲染带复制与语言标注的代码块）。
  - **涉及文件**：`src/registry/motion/{bar-chart,area-chart,donut-chart}/**`、`src/registry/agents/markdown-renderer/**`、对应 `*-previews.tsx`
  - **验收标准**：图表零硬编码色值且自适应容器宽度；流式文档渲染追加内容时无明显闪烁；`npm run build` 通过。

---

### 阶段 4：存量组件生产化重构与体验、无障碍加固

> 目标：消除“仅适合演示、难以直接接入业务”的耦合问题，补齐无障碍访问与触屏/浮层边缘体验。

- [x] **`P4-1` 解除 `blocks` 高耦合演示写死问题**（完成于 `2026-11-27`；已重构 `auth-card`、`command-palette-block` 及 `settings-panel`/`pricing-matrix`/`dual-pricing`/`file-upload`/`hero-split` 全量受控与回调接口）
  - **执行内容**：
    1. 重构 [src/registry/blocks/auth-card/component.tsx](./src/registry/blocks/auth-card/component.tsx)：暴露模式切换受控属性、提交回调、第三方登录配置、加载态、错误与成功反馈等业务接口，并用 `ui/tabs`、`ui/input`、`ui/button` 组合替代内部手写元素。
    2. 重构 [src/registry/blocks/command-palette-block/component.tsx](./src/registry/blocks/command-palette-block/component.tsx)：解除分组与图标写死枚举限制，支持自定义分组名、任意图标节点、受控弹窗模式与 `⌘K` 全局快捷键开关。
    3. 巡检 `settings-panel`、`pricing-matrix`、`dual-pricing`、`file-upload`、`hero-split`，补齐缺失的受控数据与回调接口。
  - **涉及文件**：`src/registry/blocks/**/component.tsx`、`src/registry/blocks/**/demo.tsx`
  - **验收标准**：接入真实业务无需改动组件内部源码即可替换数据、图标与回调；原有预览保持正常；`npm run build` 通过。

- [x] **`P4-2` 解除 `agents` 演示数据耦合，对齐主流智能体消息流结构**（完成于 `2026-11-27`；已统一 `prompt-input`、`message-bubble`、`streaming-response`、`reasoning-tree`、`tool-result`、`approval-card`、`citations`、`rag-panel`、`file-diff` 等全量代理组件的四态受控契约与回调）
  - **执行内容**：
    1. 巡检 `agents/` 全部组件（重点：`prompt-input`、`message-bubble`、`streaming-response`、`reasoning-tree`、`tool-result`、`approval-card`、`citations`、`rag-panel`、`file-diff`）。
    2. 统一支持完整受控状态（空闲、流式输出、完成、出错）、停止生成与重试回调、审批操作回调与附件插槽，降低接入主流大模型流式消息协议的适配成本。
  - **涉及文件**：`src/registry/agents/**/component.tsx`、`src/registry/agents/**/demo.tsx`
  - **验收标准**：`PromptInput` 支持受控上下文、停止生成态与附件插槽；核心代理组件导出清晰完整的类型定义；`npm run build` 通过。

- [x] **`P4-3` 全量无障碍审计与修复**（完成于 `2026-11-27`；已解耦 `toast-stack` 嵌套交互、补齐 18 处 ARIA/键盘导航与进度语义，并修正内嵌容器焦点环裁切）
  - **执行内容**：
    1. 逐项排查无障碍属性缺失的 21 个存量组件及自定义手势/滑块类组件（`toast-stack`、`swipe-card-stack`、`segmented-control`、`color-selector`、`arc-picker`、`before-after-slider`、`hold-to-confirm` 等）。
    2. 修复可交互元素嵌套问题（如 `toast-stack` 外层点击容器与内层关闭按钮解耦），补齐实时播报区域、数值进度范围声明、无障碍标签、键盘方向键与 `Escape` 关闭行为。
    3. 核查全站深浅主题下的键盘焦点环可见性，确保不被 `overflow: hidden` 裁切。
  - **涉及文件**：对应 `src/registry/**/component.tsx`、`src/styles/primitives.css`
  - **验收标准**：核心交互组件支持纯键盘完整操作；控制台无嵌套按钮警告；`npm run build` 通过。

- [x] **`P4-4` 触屏设备交互回退与多层级浮层联调**（完成于 `2026-11-27`；已将浮层层级调到模态层之上并新增独立提示层级，修复 6 个组件在触屏上的悬停死角与误收起问题）
  - **执行内容**：
    1. 排查依赖悬停触发的交互（如卡片名称胶囊、悬停展开通知、追光与倾角效果），为触屏设备提供清晰的点击展开或静态可见回退方案。
    2. 联调多层浮层嵌套场景（对话框内打开下拉选择、右键菜单、气泡浮层与文字提示），验证层级顺序、外部点击关闭与滚动锁定不互相冲突。
  - **涉及文件**：`src/styles/primitives.css`、相关 `src/registry/**/component.tsx`、`src/components/**`
  - **验收标准**：触屏端无必须悬停才能看见或触发的功能死角；嵌套浮层不遮挡、不误关底层弹窗；`npm run build` 通过。

- [x] **`P4-5` 多端与宽窄屏页面响应式适配（手机 / 平板 / 电脑 / 超宽屏）**（完成于 `2026-11-27`；脚本扫描九档视口无页面级横向溢出，修复 3 个组件窄屏裁切、3 处触控热区、站点浮层层级冲突与安全区适配，页头版心随页面对齐）
  - **执行内容**：
    1. 按标准视口矩阵逐页排查官网（首页、组件目录与详情页、区块页、4 套完整模板、定价与 Pro 页）及高风险容器组件（数据表格、侧边栏、顶栏、抽屉、对话框、分栏、表单、Bento 网格）：窄屏手机（`360px` / `375px` / `390px`）、大屏手机（`430px`）、平板竖横屏（`768px` / `1024px`）、常规桌面（`1280px` / `1440px`）、超宽屏（`1920px+` / `2560px`）。
    2. 修复窄屏下横向溢出（`scrollWidth > innerWidth`）、长文案/代码行撑破布局、按钮换行错位与触控热区偏小问题，补齐移动端刘海屏与底部手势条安全区适配（`env(safe-area-inset-*)`）。
    3. 校准平板过渡断点下的栅格列数、侧边栏折叠与抽屉切换，以及超宽屏下的最大版心约束与阅读行宽，避免容器被过度拉伸或留白失衡。
  - **涉及文件**：`src/app/**`、`src/components/**`、`src/styles/**`、相关 `src/registry/**/component.tsx`
  - **验收标准**：上述五档宽度视口下全部核心页面无横向溢出、无元素遮挡裁切、移动端触控热区合理、超宽屏版心比例协调；`npm run build` 通过。

- [x] **`P4-6` 全站与组件性能专项审计与优化（首屏、帧率、内存与包体）**（完成于 `2026-11-27`；已消除 7 个组件的逐帧重渲染与 3 处宽高进度动画，补齐 WebGL 上下文释放与定时器清理，组件目录、Pro 展示墙与模板页接入视口懒挂载，演示与模板逐个按需拆分，组件详情页首屏 JS 压缩后由约 406KB 降至约 235KB，实测累计布局偏移为 0）
  - **执行内容**：
    1. 严格对照 [DESIGN_PRINCIPLES.md](./DESIGN_PRINCIPLES.md) 第四章红线逐项排查存量与新增组件：消除高频手势（`pointermove`/`requestAnimationFrame`）中的 React 重渲染、消除 `width`/`height` 布局重排动画、确保定时器与 WebGL 上下文卸载时正确清理。
    2. 复核首页展示墙、组件总览页与 4 套模板页的视口懒挂载（`useInView`）与重绘隔离（`contain: paint`），避免单页同时激活过多重型动效、滤镜或着色器导致掉帧与发热。
    3. 核查构建产物包体分布与核心加载体验（LCP、CLS、INP）：对重型预览、模板与 WebGL 组件按需动态拆分，避免首屏阻塞与布局跳动，确保中低端移动端与桌面高分屏滚动及交互流畅稳定。
  - **涉及文件**：`src/app/**`、`src/components/**`、`src/registry/**`、`next.config.ts`
  - **验收标准**：无违反性能红线的反模式残留；首屏加载无明显布局跳动（CLS 趋近 0）；重型展示页滚动与交互流畅、构建产物包体结构合理；`npm run build` 通过。

---

### 阶段 5：代理接入与工程质量防线升级

> 目标：在编码代理自动发现、接口契约准确度与自动化回归防线上追平并超越一线组件清单生态。

- [x] **`P5-1` 自动提取属性契约并升级 `/llms.txt` 与组件详情接口表**
  - **执行内容**：
    1. 扩展 [scripts/build-registry.ts](./scripts/build-registry.ts)，基于 TypeScript 编译器接口自动解析每个组件导出的属性类型、默认值与简要说明，生成 `src/generated/registry-api.ts` 并写入单组件清单元信息。
    2. 升级 `/llms.txt`（或补充 `/llms-full.txt`），使编码代理可直接读取导出符号、核心属性清单与最小可编译示例。
    3. 在组件详情页展示自动生成的属性接口表，补足仅有简短规格卡片的文档短板。
  - **涉及文件**：`scripts/build-registry.ts`、`src/app/llms.txt/route.ts`、组件详情页相关文件
  - **验收标准**：执行 `npm run build` 自动生成全量属性契约；抽检 5 个组件详情页与代理索引文件字段准确无误。
  - **完成情况（`2026-11-27`）**：新增 `scripts/extract-api.ts` 与 `src/registry/api-types.ts`，构建时自动生成 `src/generated/registry-api.ts`、`public/r/registry-api.json` 并写入单组件清单 `meta.api`；新增 `/llms-full.txt`，`/llms.txt` 补充导出符号；组件详情页新增「接口」标签页（最小示例、属性表、导出符号）。全部 128 个最小示例均通过构建期类型检查。

- [x] **`P5-2` 建设 Linyi UI 原生 MCP 服务（对标 `beui.dev`）**
  - **执行内容**：
    1. 在独立目录（如 `packages/mcp` 或 `mcp/`）实现基于 `@modelcontextprotocol/sdk` 的轻量化 MCP 服务，直接读取 `public/r/registry.json`、`public/r/<slug>.json` 与自动提取的属性契约。
    2. 提供四个核心工具：`search_components`（按场景与分类检索）、`get_component`（返回源码、属性契约、依赖与安装命令）、`get_design_rules`（返回设计规范与样式变量约束）、`list_presets`（列出可用主题预设）。
    3. 在 `AGENTS.md`、官网与 `llms.txt` 中提供主流编码代理的一键配置指引。
  - **涉及文件**：`packages/mcp/**`（或 `mcp/**`）、`public/AGENTS.md`、`src/app/llms.txt/route.ts`
  - **验收标准**：本地启动 MCP 服务并完成 4 个工具调用验证，返回结构化数据无报错；主站 `npm run build` 通过。
  - **完成情况（`2026-11-27`）**：新增 `packages/mcp/`（`@linyi-ui/mcp`，stdio 入口 `src/index.mjs`、可嵌入的 `createServer()`、本地/线上双数据源与 `scripts/smoke.mjs` 端到端校验），构建时新增输出 `public/r/presets.json` 与 `public/r/design-rules.json`；`public/AGENTS.md`、`/llms.txt`、首页代理接入区与常见问题补充 Claude Code、Codex、Gemini CLI、Cursor、VS Code 配置指引。

- [x] **`P5-3` 建立自动化测试与无障碍回归防线**
  - **执行内容**：
    1. 配置 `vitest`、`@testing-library/react`、`@testing-library/user-event` 与无障碍校验插件，在 `package.json` 新增 `npm test` 与 `npm run test:a11y`。
    2. 为全部 `ui/` 基础原语及核心业务与代理组件编写渲染、键盘交互、受控与非受控状态及无障碍零严重违规用例。
    3. 新增源码清单完整性校验脚本（检查元数据、组件源码、演示文件、预览注册、名称唯一性与裸色值回归），接入构建前校验流程。
  - **涉及文件**：`package.json`、`vitest.config.ts`、`tests/**`、`scripts/verify-registry.ts`
  - **验收标准**：`npm test` 与 `npm run build` 全部通过；后续新增组件均可直接复用统一测试与校验模板。
  - **完成情况（`2026-11-27`）**：新增 `vitest.config.mts`、`tests/setup.ts`、`tests/support/{demos,axe}.ts`、`tests/README.md` 与 7 组用例（全部 128 个演示冒烟与无障碍、34 个基础原语交互、核心代理与区块、MCP 工具），新增 `scripts/verify-registry.ts` 与 `scripts/hex-baseline.json` 并接入 `npm run build`；`npm test` 共 327 条通过，`npm run test:a11y` 128 条零严重违规。

---

### 阶段 6：全量终检验收与 GitHub 仓库同步

> 目标：在阶段 0 至阶段 5 全部完成后，完成全链路验收标准逐项复核，并将最终代码、构建产物与已同步的文档安全推送至 GitHub 远程仓库。

- [x] **`P6-1` 全阶段验收标准逐项复核与全链路回归**（完成于 `2026-11-27`；补齐 ESLint 配置使 `npm run lint` 可用，修复 3 处代码问题，全部工程校验退出码为 0，四套外观、五档视口与代理接口抽检通过）
  - **执行内容**：
    1. 逐条对照阶段 0 至阶段 5 所有 28 项任务的「验收标准」与 [DESIGN_PRINCIPLES.md](./DESIGN_PRINCIPLES.md) 第五章反模式清单，确认无遗漏、无回退。
    2. 按顺序执行完整工程校验：`npm run lint`、`npm test`、`npm run test:a11y`、`npm run build`（含 `npm run registry:build` 与静态导出）以及源码清单完整性校验脚本。
    3. 抽检并核验关键体验指标：
       - 多主题外观：浅色东方素宣 / 深色端砚黑漆 / 中性浅色 / 中性深色四套外观切换正常；
       - 多端与宽窄屏：手机（`375px`）、平板（`768px` / `1024px`）、常规桌面（`1440px`）、超宽屏（`1920px+`）下核心页面与组件无横向溢出、无错位裁切；
       - 性能与可访问性：首屏与展示墙懒挂载、重绘隔离与交互流畅度达标，减弱动效与纯键盘操作无死角；
       - 代理与源码清单：`/r/registry.json`、`/llms.txt` 与 MCP 服务工具返回准确。
    4. 将完整中文终检验收报告摘要回填至底部进展日志。
  - **涉及文件**：全仓库验收核查、`ROADMAP.md`
  - **验收标准**：全部命令退出码为 0、无类型或无障碍严重违规、多端宽窄屏与性能核验通过、阶段 0 至阶段 5 全部任务均已标记 `[x]` 并完成中文回填。

- [x] **`P6-2` 整理提交记录并同步推送至 GitHub 仓库**（完成于 `2026-11-27`；成果提交 `7465954` 已推送至 `origin/main`，本条回填另以同步提交推送）
  - **执行内容**：
    1. 执行 `git status` 与 `git diff --stat` 核查变更清单，确认不含临时文件、无效压缩包、凭据或误改文件。
    2. 核对本手册 `ROADMAP.md` 已完成最终回填（`P6-1` 标为 `[x]`、日志完整），按语义整理清晰的提交记录并执行 `git commit`。
    3. 确认远端分支状态（`git remote -v` / `git fetch origin`），将最新提交推送同步至 GitHub 远程仓库（`git push origin main`，或当前主开发分支）。
    4. 推送完成后将 `P6-2` 标记为 `[x]`，回填最终远端提交号并追加同步提交，确保本地与 GitHub 仓库状态完全一致。
  - **涉及文件**：Git 仓库提交历史、`ROADMAP.md`
  - **验收标准**：`git status` 工作区干净，本地分支与 GitHub `origin` 远端最新提交完全同步，所有 30 项任务状态为 `[x]`。

---

### 阶段 7：规范整合与跨项目复用

> 目标：阶段 0 至阶段 6 完成后，把执行中沉淀的工程做法、踩过的坑与临听月八字站的通用写作规范并入 `DESIGN_PRINCIPLES.md`，另出一份不带本库专属取值的跨项目通用版，并把写作词表做成构建前的机械检查。

- [x] **`P7-1` 整合设计、写作与工程规范并导出跨项目通用版**（完成于 `2026-11-27`；`DESIGN_PRINCIPLES.md` 扩为十章，新增 `docs/通用规范.md`、写作词表与检查脚本并接入构建与测试，`get_design_rules` 新增 5 个主题）
  - **执行内容**：
    1. 扩写 [DESIGN_PRINCIPLES.md](./DESIGN_PRINCIPLES.md)：保留第一至第五章编号，第一章并入八字站 README「写文字和做设计的规则」中的通用写作条目；新增无障碍与多端适配、组件工程契约、测试与校验、迭代执行与回填协议、踩过的坑五章。
    2. 新增 `docs/通用规范.md`：去掉本库专属色值、组件名与命令，保留可直接复制到其他项目的规则、任务卡片模板与日志模板。
    3. 新增 `scripts/writing-rules.mjs`（词表唯一来源，每条带改法与例句）与 `scripts/check-writing.mjs`，接入 `npm run build` 与 `npm test`；修正现有命中文案。
    4. 同步 `scripts/agent-manifests.ts` 章节映射、MCP `get_design_rules` 主题枚举与用例、`README.md`、`tests/README.md`、`/llms.txt`。
  - **涉及文件**：`DESIGN_PRINCIPLES.md`、`docs/通用规范.md`、`scripts/{writing-rules,check-writing}.mjs`、`scripts/agent-manifests.ts`、`packages/mcp/src/server.mjs`、`tests/**`、`package.json`、`README.md`
  - **验收标准**：`npm run writing:check` 零命中且词表自检通过；`npm test`、`npm run lint`、`npm run build`、`npm run mcp:smoke` 全部通过；`get_design_rules` 可按新增主题返回内容。

- [x] **`P7-2` 东方器物材质色值抽离为可覆盖变量**（完成于 `2026-11-27`；15 个组件新增 202 个组件专属可覆盖变量，11 行内容数据与算法常量标注豁免，裸色值基线清零，改造前后计算样式一致）
  - **执行内容**：
    1. 将 `scripts/hex-baseline.json` 登记的 15 个 `oriental/` 组件共 229 处裸色值，按 `P1-4` 约定改写为 `var(--oriental-<组件>-<变体>-<用途>, #原值)`；变量名使用组件专属前缀，不写入全局 `tokens.css`，保证回退值即实际生效值、外观零变化。
    2. SVG 渐变色标的 `stopColor` 属性不支持 `var()`，改为写入 `style`；Tailwind 任意值类名改为带类型提示的 `text-[color:var(...)]`。
    3. 属于内容数据或算法常量、不应被主题覆盖的色值（界面展示的釉色色号、供复制的变量代码片段、遮罩画布纯黑），保留原值并以 `verify-registry: allow-hex` 标注理由。
    4. 执行 `npm run registry:verify -- --update-hex-baseline` 收缩基线。
  - **涉及文件**：`src/registry/oriental/**/component.tsx`、`scripts/hex-baseline.json`（不改动 `P7-1` 正在编辑的 `DESIGN_PRINCIPLES.md`，命名约定写入日志供其并入）
  - **验收标准**：`oriental/` 裸色值基线清零；改造前后器物组件在浏览器中的计算样式一致；在宿主容器上覆盖任一变量可生效；`npm run lint`、`npm test`、`npm run build` 通过。

- [x] **`P7-3` 规范增补：沉淀阶段 8 与后续修复的可复用做法**（完成于 `2026-11-30`；`DESIGN_PRINCIPLES.md` 新增第四章第 6 节「加载与切换体验」与第十一章「路由导航与内容口径」，反模式表增至 21 行，踩过的坑增至 17 条，通用版同步；八字站内容本次不纳入）
  - **执行内容**：
    1. 从 `P7-2`、`P8-1` 至 `P8-5` 的任务卡片与日志，以及提交 `ae96689`、`886314b` 中提炼可复用做法，写入 `DESIGN_PRINCIPLES.md` 与 `docs/通用规范.md`。
    2. 新增 `get_design_rules` 主题 `content`，同步 `scripts/agent-manifests.ts`、`packages/mcp/src/server.mjs` 与 `tests/mcp/server.test.ts`。
    3. 按新规则修正 `motion/dropdown-menu` 残留的裸 `z-40`。
  - **涉及文件**：`DESIGN_PRINCIPLES.md`、`docs/通用规范.md`、`scripts/agent-manifests.ts`、`packages/mcp/src/server.mjs`、`tests/mcp/server.test.ts`、`src/registry/motion/dropdown-menu/component.tsx`
  - **验收标准**：`npm run writing:check`、`npm test`、`npm run lint`、`npm run mcp:smoke`、`npm run build` 通过；`get_design_rules` 可按 `content` 主题返回内容。

---

### 阶段 8：官网路由架构、跳转加载体验与全站内容口径校准

> 背景与根因（经实测对比 `beui.dev` 与全仓源码巡检确认）：
> 1. **`beui.dev` 跳转与加载流畅、准确的根因**：每个首屏分类胶囊都指向真实存在的多条目聚合页（`/components/motion`、`/components/agents`、`/components/blocks`、`/charts`、`/micro-interactions`、`/sounds`）；基于 TanStack Router + Vite 做核心块 `modulepreload` 与悬停意图预取，点击切换零阻塞网络请求、无「加载中」文字闪烁，离屏卡片静默占位，侧边栏切页自动定位到激活分区。
> 2. **Linyi UI 当前存在的三类结构性短板**：
>    - **加载与过渡链路发黏**：目录页与展示墙首屏卡片未传 `eager`，再叠加 `CatalogPreview` 分区分发器与单组件演示的双层 `next/dynamic` 串行瀑布及 `"加载组件预览..."` 文字闪屏；首页首屏 Hero 经 `<Reveal>` 在 SSR 中输出 `opacity: 0`；多处列表与交付标签使用 `AnimatePresence mode="wait"` 阻塞退出；`/components` 与 `/blocks` 经客户端 `<StaticRedirect>` 闪现 `"正在跳转…"`。
>    - **路由与分类名不副实**：首屏 `图表`、`音效` 胶囊硬指向单个组件详情页（`sparkline-chart`、`sound-pad`）；`128 React`、`浏览组件`、`浏览全部 128 个组件` 全部跳向仅有 33 个组件的 `/components/motion`；侧边栏 128 项切换分区后不自动滚动定位；`usePathname()` 对比未做尾斜杠归一化。
>    - **首屏与全站文案照抄失真**：`HeroGithubPill` 单仓库重复放两个相同的 GitHub 图标；主标题仍写「光学液态玻璃与 Motion React 组件库」并出现「组/件库」断行，未反映 34 个 Base UI 原语、22 个东方雅集器物、20 个业务区块、19 个 AI 代理、四套主题预设与原生 MCP 服务的真实定位；首屏适配行硬留不支持本地 MCP 的 `Grok` 并挤到第二行；多处残留旧编号、旧组件数、旧动效参数与未落地的私有鉴权/开票宣称。

- [x] **`P8-1` 消除跳转与加载卡顿：重构预览加载链路、首屏可见性与切换过渡**（完成于 `2026-11-27`；已取消 `CatalogPreview` 双层 `next/dynamic` 瀑布、重写无文字闪屏占位、为首屏可见卡片启用 `LazyStage eager`、解除首页 Hero 的 `opacity: 0` 门禁、移除全站阻塞式 `AnimatePresence mode="wait"` 并接入悬停/聚焦预热）
  - **执行内容**：
    1. 消除 `src/components/previews/catalog-preview.tsx` 与 `src/components/previews/*-previews.tsx` 之间的双层 `next/dynamic` 串行瀑布：移除分区分发器的第一层动态包装（保留单组件级按需拆分），避免首次导航出现两段串行下载与二次闪烁。
    2. 重写 `src/components/previews/preview-fallback.tsx`：去掉 `"加载组件预览..."` 文字闪屏，改为安静的同尺寸无文字占位；在 `SectionCatalogClient`、`LiveBentoWall`、`ProBentoWall` 与 `TemplatesPage` 中，对首屏首批可见卡片（如前 4–6 张）启用 `LazyStage eager`，仅折叠线以下保持视口懒挂载。
    3. 解除首页首屏 Hero（`src/app/page.tsx`）的 `<Reveal>` `opacity: 0` 初始隐藏门禁，确保首帧 HTML 直接可见；`<Reveal>` 仅用于折叠线以下区块。
    4. 移除 `SectionCatalogClient`、`SidebarNav`、`LiveBentoWall`、`ProBentoWall`、`ComponentDetailClient` 交付标签页中 `AnimatePresence mode="wait"` 的阻塞退出等待，改为即时切换配合轻量入场过渡。
    5. 为顶栏导航、首页分类胶囊与目录卡片补充悬停/聚焦预热（保持路由预取，并为即将打开的目标演示提前触发模块加载），缩短点击到渲染完成的感知等待。
  - **涉及文件**：`src/components/previews/catalog-preview.tsx`、`src/components/previews/preview-fallback.tsx`、`src/components/previews/*-previews.tsx`、`src/components/ui/lazy-stage.tsx`、`src/app/page.tsx`、`src/app/components/[section]/section-catalog-client.tsx`、`src/components/home/live-bento-wall.tsx`、`src/components/pricing/pro-bento-wall.tsx`、`src/components/sidebar-nav.tsx`、`src/app/components/[section]/[slug]/component-detail-client.tsx`
  - **验收标准**：首页 SSR HTML 首屏无 `opacity: 0` 遮挡；从首页切入各组件目录与详情页无 `"加载组件预览..."` 文字闪屏与双段加载抖动；目录切换与标签切换无退出阻塞延迟；首屏 JS 体积不出现明显回退，CLS 保持为 0；`npm test` 与 `npm run build` 通过。

- [x] **`P8-2` 修复首屏胶囊与全站导航路由结构（补齐真实聚合页并消除中转闪屏）**（完成于 `2026-11-27`；`/components` 升级为 128 项全量筛选总览页、`/blocks` 取消中转闪屏、新增 `/charts` 5 图表聚合页与 `/sounds` 11 种 Web Audio 实时合成音聚合页，统一路径尾斜杠归一化并补齐侧边栏激活项自动滚动定位与目录计数修正）
  - **执行内容**：
    1. 将 `src/app/components/page.tsx`（`/components`）从 `<StaticRedirect>` 升级为真正的全量组件总览页（支持按 5 大分区、Free/Pro 权限与关键词筛选全部 128 个组件），彻底消除 `"正在跳转…"` 中转闪屏；将首页 `HeroGithubPill` 组件总数入口、`浏览组件` 主按钮与 `LiveBentoWall`「浏览全部 128 个组件」链接统一指向 `/components`（不再把写着 128 的入口丢进仅有 33 项的 `/components/motion`）。
    2. 整改首页 `HERO_CATEGORIES`（`src/app/page.tsx`），杜绝把分类胶囊硬指单个组件详情页（移除直指 `sparkline-chart` 与 `sound-pad` 的单页链接），落地两个真实多条目聚合页并接入顶栏/页脚/命令面板：
       - 新增 `/charts` 图表聚合页：采用一致的目录布局与交互卡片网格，聚合现有全部 5 个可视化与指标组件（`sparkline-chart`、`bar-chart`、`area-chart`、`donut-chart`、`bento-metrics`），支持实时交互体验与进入对应详情页；
       - 新增 `/sounds` 交互音效聚合页：内置 `lib/sound.ts` 全部 11 种 Web Audio 实时合成音（`tap`、`type`、`keyup`、`toggle`、`stamp`、`downloadStart`、`success`、`pop`、`chime`、`bubble`、`wood`）的在线试听按键板、键盘快捷键触发、`sound.json` CLI 安装命令，以及下方关联展示 6 个集成音效反馈的真实组件（`sound-pad`、`sparkline-chart`、`swipe-card-stack`、`download-button`、`voice-orb`、`beam-flow`）。
       - 确保首屏全部胶囊（`基础原语`、`/components/ui`；`AI 代理`、`/components/agents`；`业务区块`、`/components/blocks`；`东方雅集`、`/components/oriental`；`动效组件`、`/components/motion`；`图表`、`/charts`；`音效`、`/sounds`）一一对应真实多条目聚合页。
    3. 理顺 `SiteHeader` 桌面/移动端导航与 `SidebarNav`：统一顶栏下拉与一级导航的高亮边界，避免同一分区出现双重冲突高亮；为 `SidebarNav` 增加当前激活分区/组件自动滚动入视口（`scrollIntoView({ block: "nearest" })`）；全站统一封装路径规范化工具函数（去除尾斜杠后再比较 `usePathname()`），修复 `SidebarNav`、`SiteHeader`、`ProPromoPopup` 在 `trailingSlash: true` 静态托管下的匹配隐患。
    4. 修复 `src/app/components/[section]/section-catalog-client.tsx` 中存在 `NEW` 精选卡时下方列表标题 `全部 {meta.label} ({gridItems.length})` 少算 1 个的问题（改为展示实际总数或明确区分「其余」计数）。
    5. 同步更新 `src/app/sitemap.ts` 与 `src/app/llms.txt/route.ts` 的新增聚合页路由。
  - **涉及文件**：`src/app/components/page.tsx`、`src/app/charts/page.tsx`、`src/app/sounds/page.tsx`、`src/app/page.tsx`、`src/components/home/hero-github-pill.tsx`、`src/components/home/live-bento-wall.tsx`、`src/components/site-header.tsx`、`src/components/sidebar-nav.tsx`、`src/components/pro-promo-popup.tsx`、`src/app/components/[section]/section-catalog-client.tsx`、`src/app/sitemap.ts`、`src/app/llms.txt/route.ts`
  - **验收标准**：首页全部胶囊、CTA、顶栏与页脚链接零单页错配、零中转闪屏；进入任意分区或靠后组件时侧边栏高亮准确且自动滚动可见；`npm run lint`、`npm test`、`npm run build` 通过。

- [x] **`P8-3` 重构首页首屏文案、顶部徽章与代理适配行（对齐项目真实定位）**（完成于 `2026-11-27`；重构单 GitHub 图标徽章、重写 H1 与全站简介并消除孤字断行，底部适配行对齐 `packages/mcp` 改为单行五项并补齐 CLI 免配置直链与 `@linyi-ui` 命名空间双模式引导）
  - **执行内容**：
    1. 重写 `src/components/home/hero-github-pill.tsx`：删除单仓库下重复放置两个相同 GitHub 图标指向同一地址的结构，改为单 GitHub 图标入口 + `{reactCount} 组件`（链向 `/components`）+ `{templateCount} 套整站模板`（链向 `/templates`）。
    2. 重写首页 Hero 主标题（H1）、右侧定位说明及全站核心简介（`src/app/page.tsx`、`src/app/layout.tsx`、`src/app/pro/layout.tsx`、`src/app/llms.txt/route.ts`）：不再以占比有限的「光学液态玻璃」概括全库，改为准确表达 Linyi UI 的真实构成——基于 Base UI、Tailwind CSS v4 与 Motion 的生产级 React 组件库，覆盖基础原语、东方雅集器物材质、动效与 AI 代理套件，支持源码安装与原生 MCP 代理接入；使用 `text-balance` 与合理断词消除「组/件库」孤字断行。
    3. 重整首屏底部「适配」行与 `src/components/home/agent-bento.tsx`：移除不支持本地 MCP 且在桌面端被挤成第二行孤项的 `Grok`（可在文档中保留提示），对齐 `packages/mcp` 真实支持的代理工具（如 `shadcn`、`Claude Code`、`Codex`、`Gemini`、`Cursor` 或 `MCP`），确保桌面端单行对齐不折行。
    4. 完善 `AgentBento`、首页 FAQ 与组件详情页 CLI 面板的安装引导：使用 `@linyi-ui/<slug>` 命名空间命令时，同步提供前置 `components.json` 注册提示或一键切换为免配置完整 URL（`https://linyiui.cn/r/<slug>.json`），避免新用户复制执行直接报错。
  - **涉及文件**：`src/components/home/hero-github-pill.tsx`、`src/app/page.tsx`、`src/components/home/agent-bento.tsx`、`src/components/home/agent-brand-icons.tsx`、`src/app/layout.tsx`、`src/app/pro/layout.tsx`、`src/app/llms.txt/route.ts`、`src/app/components/[section]/[slug]/component-detail-client.tsx`
  - **验收标准**：首屏无重复 GitHub 图标、无孤字断行、底部适配行桌面端单行完整对齐；首屏功能描述、代理适配与安装命令与仓库真实实现 100% 一致；`npm run writing:check`、`npm run build` 通过。

- [x] **`P8-4` 清理全站文案漂移、过时数字与失真商业/代码宣称**（完成于 `2026-11-27`；修正 `E.04` 编号与 `87`/`18` 精确数量、同步动效参数与四套预设/三档密度描述、修正 `style-compare` 文案与 `templates.ts` 站内地址、拆分 `/pro` 与 `/pricing` 页面职责，并按用户要求移除公开测试激活码入口而保留默认激活码激活能力）
  - **执行内容**：
    1. 修正事实与数量错误：`src/components/home/agent-bento.tsx` 中 `cinnabar-seal` 编号由 `O.04` 改为 `E.04`；`src/registry/blocks/pricing-matrix/component.tsx` 与 `src/components/pricing/comparison-and-cost.tsx` 默认数量由 `freeComponents = 52`、`uiProCount = 17` 校准为当前真实值（`87` 与 `18`）并修正过时注释；`src/components/pro-promo-popup.tsx` 去掉不精确的 `{proCount}+`，统一显示精确数量。
    2. 更新 `src/components/pricing/value-props-split.tsx`、`src/components/pricing/delivery-preview.tsx` 与 `src/components/site-footer.tsx` 中过时的代码示例与能力描述：将 `SPRING_SNAPPY`（旧 `460/34/0.72`）与 `EASE_OUT`（旧 `[0.22, 1, 0.36, 1]`）同步为 `src/lib/motion.ts` 当前真实参数（`500/30/0.55` 与 `[0.16, 1, 0.3, 1]`）；将旧单文件 `globals.css` 与「双主题」表述更新为「四套主题预设（东方素宣/端砚黑漆 + 中性浅/深）与三档信息密度」并补充 MCP / `/llms-full.txt` 交付说明。
    3. 修正 `src/components/style-compare.tsx` 第 17 行「同心圆角与液态按钮」描述与实际渲染平面按钮不符的问题（按 `DESIGN_PRINCIPLES.md` 统一口径或让展示与文案一致）。
    4. 校准 Pro 与定价页的真实交付口径：移除页面上公开暴露的测试激活码按钮与明文测试码提示（保持默认允许有效激活码激活，待正式支付流程上线），清理或如实改写尚未落地的「私有鉴权 Registry 网关 / 自动企业对公开票 / 路线图投票」等超前宣称；将 `src/data/templates.ts` 中尚未独立部署的 `*.linyiui.cn` 子域名改为真实站内路径或明确标示为预览地址。
    5. 梳理 `src/app/pro/page.tsx` 与 `src/app/pricing/page.tsx` 的页面职责分工，精简高度重复的模块堆叠（例如 `/pro` 聚焦 Pro 组件与模板全景预览，`/pricing` 聚焦方案对比、成本估算、FAQ 与授权说明）。
  - **涉及文件**：`src/components/home/agent-bento.tsx`、`src/registry/blocks/pricing-matrix/component.tsx`、`src/components/pricing/{comparison-and-cost,value-props-split,delivery-preview,license-workbench,pricing-faq}.tsx`、`src/components/pro-promo-popup.tsx`、`src/components/style-compare.tsx`、`src/data/templates.ts`、`src/app/pro/page.tsx`、`src/app/pricing/page.tsx`、`src/components/site-footer.tsx`
  - **验收标准**：全站无过时组件数、错误编号或旧版动效参数残留；界面描述的每一项交付能力与当前项目真实实现一致；`/pro` 与 `/pricing` 分工清晰无大段重复；`npm run writing:check`、`npm test`、`npm run build` 通过。

- [x] **`P8-5` 统一全站分类命名、补齐页脚/搜索/主题预设入口与 Metadata 修复**（完成于 `2026-11-27`；全站统一五大分区名称、修复 `/pricing` 与 `/templates` 双倍标题后缀、补齐页脚与代理区完整索引/MCP 入口、扩展 `⌘K` 摘要与编号检索，并在顶栏、目录侧栏、移动抽屉与页脚接入主题预设与信息密度切换入口，清理站点残留裸色值）
  - **执行内容**：
    1. 全站统一 5 大分区的中文名称与简称，消除 `motion` 在 `微交互`、`动效组件`、`动效`、`组件` 之间四处不一的现象（同步核查 `SECTION_META`、`SiteHeader`、`SidebarNav`、`SiteFooter`、`LiveBentoWall`、`ProBentoWall`、`llms.txt`）。
    2. 修复 Metadata 品牌后缀重复拼接问题：将 `src/app/pricing/layout.tsx` 的 `title` 由 `"定价与授权 — Linyi UI"` 改为 `"定价与授权"`，`src/app/templates/layout.tsx` 由 `"完整模板 — Linyi UI"` 改为 `"完整模板"`（避免与根布局 `template: "%s — Linyi UI"` 叠出两个 `— Linyi UI`）；同步补全 `src/app/pro/layout.tsx` 描述中的东方雅集与整站模板。
    3. 补全 `SiteFooter` 与 `AgentBento` 的代理与索引入口：补上 `/llms-full.txt`、`/AGENTS.md`、`/r/registry-api.json` 与原生 MCP 服务（仓库 `packages/mcp`）链接；移除页脚「授权与版本」列中与授权无关的两个具体组件链接。
    4. 增强 `src/components/command-palette.tsx`（`⌘K`）：将全部 4 套模板、5 个分类目录页及新增的 `/components`、`/charts`、`/sounds` 聚合页纳入快捷入口，并将搜索范围扩展至 `summary` 与 `code` 字段（确保搜索「图表」「表格」「音效」「E.04」可直接命中）。
    5. 为已实现的「主题预设（东方素宣 / 中性极简）」与「信息密度（紧凑 / 默认 / 宽松）」增加可见的页面切换入口（如顶栏外观面板或组件目录工具条），不再仅藏于命令面板底部；并清理 `pro-promo-popup.tsx` 等站点组件中残留的裸 `#hex` 装饰色值。
  - **涉及文件**：`src/data/catalog.ts`、`src/components/site-header.tsx`、`src/components/sidebar-nav.tsx`、`src/components/site-footer.tsx`、`src/components/home/agent-bento.tsx`、`src/components/home/live-bento-wall.tsx`、`src/components/pricing/pro-bento-wall.tsx`、`src/components/command-palette.tsx`、`src/components/pro-promo-popup.tsx`、`src/app/pricing/layout.tsx`、`src/app/templates/layout.tsx`、`src/app/pro/layout.tsx`
  - **验收标准**：全站分区命名完全统一；导出 HTML 的 `<title>` 无重复后缀；`⌘K` 搜索可按中文摘要与编号命中；页脚与代理区覆盖全部已上线索引与 MCP 入口；四套主题预设与三档密度均可直观切换；`npm run lint`、`npm test`、`npm run writing:check`、`npm run build` 全部通过。

### 阶段 9：首页真实可操作与微交互收口

> 目标：首页保留自己的材料与组件，去掉只为对齐参考站而存在、操作时发黏或看不懂的部分。

- [x] **`P9-1` 首页展示墙改为真实可操作，并收紧滑块与按压**（完成于 `2026-11-30`）
  - **执行内容**：
    1. 去掉首页展示墙的分类筛选、`New` 角标和切换时的整墙重挂。顶栏已经能进入各分类，筛选数字也只是墙上的张数。
    2. 墙上保留 10 个可操作组件，对比滑块、走势图、透镜、音效台和指令框按卡片铺开，按钮类保持居中。
    3. 前后对比滑块的分割线改为容器宽度位移，拖动过程中不逐帧提交状态；松开或键盘调节时再提交。竖向滑动页面不再被 `touch-none` 挡住。
    4. 首页「适配」一行改为说明，不再点击后把页面滚走。各段标题去掉同一套「短句。灰色说明。」。
    5. 分段控件按下缩放改为 `0.975`，缓动去掉过冲；朱砂印按下改为同一档收缩；常见问题用 `0.22s` 展开，答案保持完整。
  - **涉及文件**：`src/app/page.tsx`、`src/components/home/live-bento-wall.tsx`、`src/components/home/agent-bento.tsx`、`src/components/ui/spring-tabs.tsx`、`src/components/style-compare.tsx`、`src/components/previews/catalog-preview.tsx`、`src/components/previews/motion-previews.tsx`、`src/components/previews/agent-previews.tsx`、`src/registry/motion/before-after-slider/`、`src/registry/motion/sparkline-chart/`、`src/registry/motion/sound-pad/`、`src/registry/motion/bookshelf/demo.tsx`、`src/registry/motion/liquid-glass-lens/`、`src/registry/agents/prompt-input/demo.tsx`、`src/registry/oriental/cinnabar-seal/component.tsx`
  - **验收标准**：本地首页可以拖动对比滑块、切换图表区间、翻书、落印、开合常见问题；375 宽无横向溢出；`npx tsc --noEmit` 通过；演示冒烟与无障碍测试通过。

---

### 阶段 10：源码门禁、分层重划与全站口径收口

- [x] **`P10-1` 存量 128 项免费与 Pro 边界重划**
  - **执行内容**：
    1. 按本文档 2.1 清单修改 30 个组件的 `meta.ts`（28 项释放为 `free`，`B.01`/`B.19` 调整为 `pro`）。
    2. 为全部 20 个存量 `blocks` 补齐 `blockCategory` 与 `stageWidth: "wide"`，并在 `src/registry/types.ts`、`scripts/build-registry.ts` 与 `scripts/verify-registry.ts` 中加入字段类型与校验。
  - **涉及文件**：`src/registry/types.ts`、`src/registry/{motion,agents,oriental,blocks}/**/meta.ts`、`scripts/build-registry.ts`、`scripts/verify-registry.ts`
  - **验收标准**：`128` 项中 `free: 113`、`pro: 15`（全部位于 `blocks`）；`npm run registry:verify` 与 `npm run build` 通过。

  - **完成情况（`2026-11-30`）**：128 项里免费 113、Pro 15，Pro 全部在区块。20 个存量区块已补 `blockCategory` 与 `stageWidth: "wide"`。`npm run registry:verify` 与完整构建通过。
- [x] **`P10-2` 源码门禁分层构建、详情页 CLI 收口、参数联动与 MCP 权限分级**
  - **执行内容**：
    1. 改造 `scripts/build-registry.ts`：公开 `public/r/<slug>.json` 对 Pro 条目移除 `files[].content` 并写入 `meta.requiresLicense: true`；完整 Pro JSON 输出至 `.pro-registry/`（加入 `.gitignore`）；`src/generated/registry-sources.ts` 对 Pro 条目仅输出 `previewSnippet`（最多 12 行头部签名），不打包完整实现。
    2. 改造 `src/app/components/[section]/[slug]/component-detail-client.tsx` 与 `src/data/catalog.ts`：锁定态同时覆盖「源码」与「CLI」标签（移除公开直链与原始 JSON 按钮，展示私有源配置）；为含 `params` 的组件新增随参数面板联动的可复制示例片段。
    3. 清理 `src/components/app-provider.tsx` 中的客户端明文激活码白名单与 `LINYI-` 泛前缀放行，改为 `NEXT_PUBLIC_LICENSE_VERIFY_URL` 可插拔校验，静态演示站如实提示。
    4. 改造 `packages/mcp/src/server.mjs` 与 `data-source.mjs`：Pro 组件默认不返回 `source`（仅返回接口契约与预览链接，配置私有环境变量后才读取源码）；修正 `motion` 分类名称为 `动效组件`；补齐 `tests/mcp/server.test.ts` 用例。
  - **涉及文件**：`.gitignore`、`scripts/build-registry.ts`、`src/data/catalog.ts`、`src/app/components/[section]/[slug]/component-detail-client.tsx`、`src/components/app-provider.tsx`、`src/components/pricing/license-workbench.tsx`、`packages/mcp/src/{server,data-source}.mjs`、`tests/mcp/server.test.ts`
  - **验收标准**：脚本核验 `public/r/` 与 `out/` 不含任一 Pro 组件完整源码；Pro 详情页源码与 CLI 标签均无公开源码泄露；免费组件调参后可复制对应参数示例；`npm test`、`npm run mcp:smoke`、`npm run build` 通过。

  - **完成情况（`2026-11-30`）**：Pro 完整 JSON 只写入 `.pro-registry/`，公开 `public/r` 与 `out/r` 不含实现。详情页源码与 CLI 不再给出公开直链。激活码改为访问 `NEXT_PUBLIC_LICENSE_VERIFY_URL`，未配置时直接说明是静态预览站。MCP 对 Pro 默认不返回源码，`motion` 分类名为动效组件。`npm test` 333 条、`npm run mcp:smoke` 通过。
- [x] **`P10-3` 定价 SKU 收束为三档、信息密度收缩为组件级与全站口径清理**
  - **执行内容**：
    1. 更新 `src/data/pricing.ts` 收束为三档主价格；升级 `PricingMatrix`（`B.11`）支持三档模式并保持既有 props 向后兼容；同步收束 `comparison-and-cost.tsx`、`value-props-split.tsx`、`pricing-faq.tsx`、`src/app/pricing/page.tsx`、`src/app/pro/page.tsx`、`src/app/llms.txt/route.ts` 与 `src/app/llms-full.txt/route.ts`。
    2. 清除全站残留的硬编码 `128` / `87` 数字，改为由数据源动态读取；统一 `pricing-faq.tsx` 展开动效为 `EASE_OUT`（`0.22s`）。
    3. 按 2.4 节将 `data-density` 明确收缩为组件级变量能力，清理 `app-provider.tsx` 残余代码并同步更新 `DESIGN_PRINCIPLES.md`、`docs/通用规范.md`、`scripts/agent-manifests.ts` 与 `packages/mcp/src/server.mjs`。
  - **涉及文件**：`src/data/pricing.ts`、`src/registry/blocks/pricing-matrix/component.tsx`、`src/components/pricing/**`、`src/app/{pricing,pro}/page.tsx`、`src/app/{llms.txt,llms-full.txt}/route.ts`、`src/components/app-provider.tsx`、`DESIGN_PRINCIPLES.md`、`docs/通用规范.md`、`scripts/agent-manifests.ts`、`packages/mcp/src/server.mjs`
  - **验收标准**：全仓无过时数字、无 `光学与动效` 命名残留、密度口径在代码/文档/MCP 三处一致；`npm run writing:check`、`npm run lint`、`npm test`、`npm run mcp:smoke`、`npm run build` 全部通过。

  - **完成情况（`2026-11-30`）**：价格收成免费、区块与整页（年度 599 / 买断 899）、全量含模板 1199，模板单购 399。`PricingMatrix` 增加 `three-tier`，旧参数仍可用。信息密度改为组件级，顶栏不再清密度记录。全仓已无「光学与动效」。写作检查、lint、测试与构建通过。

### 阶段 11：区块全宽舞台与官网 UI 升级

- [x] **`P11-1` `PreviewFit` 三档宽度与独立区块预览路由、全宽舞台 `BlockStage`**
  - **执行内容**：
    1. 升级 `src/components/ui/preview-fit.tsx` 支持 `narrow`（`240`）/ `card`（`460`）/ `wide`（`960`）三档，优先读取 `meta.stageWidth`。
    2. 新增 `src/app/preview/blocks/[slug]/page.tsx` 独立静态预览页，支持 `postMessage` 同步明暗主题、预设与重播动效并上报高度。
    3. 新增 `src/components/blocks/block-stage.tsx`（`BlockStage`）与 `src/components/blocks/blocks-showcase-client.tsx`，改造 `/blocks` 与 `/components/blocks` 为「场景筛选 + 粘性侧目录 + 单列全宽 `BlockStage`」。
  - **涉及文件**：`src/components/ui/preview-fit.tsx`、`src/components/previews/specimen-card.tsx`、`src/app/preview/blocks/[slug]/page.tsx`、`src/components/blocks/{block-stage,blocks-showcase-client}.tsx`、`src/app/blocks/page.tsx`、`src/app/components/[section]/section-catalog-client.tsx`
  - **验收标准**：`/blocks` 在 1440px 下以完整桌面多栏展示宽幅区块，切换 768px / 390px 断点真实触发响应式布局；重播动效与主题预设切换正常；375/768/1024/1440/1920 五档视口零横向溢出；`npm run build` 通过。

  - **完成情况（`2026-11-30`）**：区块页改成单列全宽舞台。预览宽度分成 240、460、960。独立预览页同步明暗、预设和重播，并把内容高度报回外层。1440 宽下双栏定价左右并排；切到平板是 768，切到手机是 390。375、768、1024、1440、1920 都没有横向溢出。副本中的 `npm run build` 通过。

- [x] **`P11-2` 顶栏收束、首页实景区块舞台与模板横览、详情页与定价页瘦身**
  - **执行内容**：
    1. 收束 `SiteHeader` 主导航为「组件（下拉） / 区块与整页 / 模板 / 定价」，同步更新 `SiteFooter`、`command-palette.tsx` 与 `sitemap.ts`。
    2. 升级首页 `src/app/page.tsx`：新增 `HomeBlocksShowcase`（4 场景可切换全宽实景区块舞台）与 `HomeTemplatesStrip`（4 套模板横览），精简 Hero 文案与首页 FAQ（去掉与定价页重复项）。
    3. 升级 `ComponentDetailClient`（`blocks` 宽屏舞台 + 全屏预览按钮）与 `TemplateDetailClient`（在 `src/data/templates.ts` 补齐 `blockSlugs`/`fileTree`/`setupSteps`，详情页下方新增三张结构化交付信息卡）。
    4. 按 3.4 节完成 `/pricing` 页面瘦身（9 块收束为 5 块）。
  - **涉及文件**：`src/components/{site-header,site-footer,command-palette}.tsx`、`src/app/sitemap.ts`、`src/app/page.tsx`、`src/components/home/{home-blocks-showcase,home-templates-strip}.tsx`、`src/app/components/[section]/[slug]/component-detail-client.tsx`、`src/data/templates.ts`、`src/app/templates/[slug]/template-detail-client.tsx`、`src/app/pricing/page.tsx`
  - **验收标准**：首页首帧无 `opacity: 0` 遮挡，CLS 保持为 0；五档视口无溢出；`npm run writing:check`、`npm run lint`、`npm test`、`npm run test:a11y`、`npm run build` 全部通过。

  - **完成情况（`2026-11-30`）**：顶栏改成「组件」下拉、区块与整页、模板、定价。首页加上 4 个可切换区块和 4 套模板，常见问题收成安装和使用。定价页收成页头、三档价格、对比、授权和问答。模板详情补了包含内容、目录和接入步骤。首页标题不透明度为 1，累计布局偏移为 0。写作检查、lint、测试 334 条、无障碍 128 条和构建都通过。

### 阶段 12：免费打底组件扩充（+36 项）

- [x] **`P12-1` 新增基础交互原语第一批（`U.35`–`U.39`：`drawer`、`navigation-menu`、`tree-view`、`resizable-panels`、`password-input`）**
  - **涉及文件**：`src/registry/ui/{drawer,navigation-menu,tree-view,resizable-panels,password-input}/{meta.ts,component.tsx,demo.tsx}`、`src/components/previews/ui-previews.tsx`、`tests/ui/*.test.tsx`
  - **验收标准**：三件套与动态预览完整、键盘与无障碍测试通过、零裸色值、`npm test` 与 `npm run build` 通过。
  - **完成情况（`2026-12-01`）**：新增手势底部抽屉、多列导航菜单、层级目录树、可调分栏容器、密码强度输入 5 个免费原语，均已接入预览、预热映射与 MCP 场景词。抽屉拖拽和分栏拖拽都不逐帧重渲染。新增 10 条交互用例，`npm test` 354 条、无障碍 133 条、完整构建 179 个静态页都通过。

- [x] **`P12-2` 新增基础交互原语第二批（`U.40`–`U.44`：`formatted-input`、`rating`、`copy-field`、`color-picker`、`mention-input`）**
  - **涉及文件**：`src/registry/ui/{formatted-input,rating,copy-field,color-picker,mention-input}/{meta.ts,component.tsx,demo.tsx}`、`src/components/previews/ui-previews.tsx`、`tests/ui/*.test.tsx`
  - **验收标准**：中文输入法组合态回车不误提交；连续拖拽不逐帧重渲染；`npm test`、`npm run test:a11y`、`npm run build` 通过。
  - **完成情况（`2026-12-01`）**：新增格式化输入、星级评分、复制密钥条、调色面板、提及输入框 5 个免费原语。格式化输入按有效字符数恢复光标；调色面板拖拽时只写 MotionValue 与 CSS 变量；提及输入框在输入法组字时不响应回车。新增 11 条用例，`npm test` 374 条、无障碍 138 条、副本构建都通过。

- [x] **`P12-3` 新增文本与滚动动效原语（`M.34`–`M.41`：`text-shimmer`、`text-scramble`、`word-rotate`、`scroll-text-reveal`、`marquee`、`scroll-progress`、`sticky-scroll-reveal`、`morphing-dialog`）**
  - **涉及文件**：`src/registry/motion/{text-shimmer,text-scramble,word-rotate,scroll-text-reveal,marquee,scroll-progress,sticky-scroll-reveal,morphing-dialog}/**`、`src/components/previews/motion-previews.tsx`
  - **验收标准**：全部仅动画合成层属性并遵循 `prefers-reduced-motion: reduce`；`npm test`、`npm run test:a11y`、`npm run build` 通过。
  - **完成情况（`2026-12-01`）**：新增扫光文字、字符解码、词组轮换、滚动逐词显色、无缝跑马灯、阅读进度条、吸顶滚动联动、共享变形弹层 8 个免费动效。都只动合成层属性或直接写 DOM，并按减弱动效降级。新增 `tests/motion/text-scroll.test.tsx` 9 条用例，`npm test` 399 条、无障碍 146 条、副本构建都通过。

- [x] **`P12-4` 新增光效容器、交互控件与转化漏斗图（`M.42`–`M.49`：`spotlight-card`、`border-beam`、`magnetic-button`、`device-mockup`、`animated-list`、`bloom-menu`、`kanban-board`、`funnel-chart`）**
  - **涉及文件**：`src/registry/motion/{spotlight-card,border-beam,magnetic-button,device-mockup,animated-list,bloom-menu,kanban-board,funnel-chart}/**`、`src/components/previews/motion-previews.tsx`、`src/data/catalog.ts`（`funnel-chart` 加入 `CHART_COLLECTION`）
  - **验收标准**：指针光效与磁吸不逐帧 `setState`、触屏自动回退；`/charts` 页面展示 6 个图表组件；`npm test`、`npm run test:a11y`、`npm run build` 通过。
  - **完成情况（`2026-12-01`）**：新增边界追光卡片、边框流光轨、磁吸交互容器、设备展示样机、动态事件队列、花瓣展开菜单、拖拽任务看板、交互转化漏斗图 8 个免费组件，漏斗图已加入图表集合，`/charts` 现为 6 个。指针光效与磁吸都不逐帧重渲染，触屏不响应。新增 `tests/motion/effects-controls.test.tsx` 11 条用例，`npm test` 426 条、无障碍 154 条、副本构建都通过。

- [x] **`P12-5` 新增 AI 代理打底原语（`A.20`–`A.25`）与东方雅集免费原子件（`E.23`–`E.26`）**
  - **涉及文件**：`src/registry/agents/{token-usage-meter,chain-of-thought,tool-call-timeline,branch-switcher,prompt-suggestions,mcp-server-card}/**`、`src/registry/oriental/{scroll-roller,xuan-divider,vertical-colophon,gongbi-frame}/**`、`src/components/previews/{agent,oriental}-previews.tsx`、`tests/agents-blocks/core.test.tsx`
  - **验收标准**：AI 组件遵循四态受控契约，东方器物材质色全部采用 `--oriental-<组件>-*` 可覆盖变量；`npm run writing:check`、`npm test`、`npm run test:a11y`、`npm run build` 通过。
  - **完成情况（`2026-12-01`）**：新增上下文用量表、流式思考折叠条、工具调用瀑布流、消息分支切换、快捷指令卡片、MCP 服务状态卡 6 个 AI 代理原语，以及卷轴展开容器、宣纸印款分割线、竖排题跋卡、绢本装裱画框 4 个东方原子件。代理组件按四态或受控契约实现；东方材质色全部写成 `--oriental-<组件>-*` 变量加默认值。阶段 12 的 36 个组件全部完成，`npm test` 457 条、无障碍 164 条、最终副本构建 204 个页面都通过。

### 阶段 13：Pro 动效与业务区块（+22 项）及完整单页（+6 套）

- [x] **`P13-1` 新增营销动效区块（`B.21`–`B.27`：`hero-showcase-scroll` 至 `site-footer-matrix`）**
  - **涉及文件**：`src/registry/blocks/{hero-showcase-scroll,hero-interactive-terminal,logo-marquee-wall,feature-scroll-story,comparison-table-block,cta-ambient-banner,site-footer-matrix}/**`、`src/components/previews/block-previews.tsx`
  - **验收标准**：全部 `tier: "pro"`、`blockCategory: "marketing"`，在 `/blocks` `BlockStage` 与 `/preview/blocks/[slug]` 下四套预设与多视口正常，`public/r/` 无 Pro 实现源码泄露；`npm test` 与 `npm run build` 通过。
  - **完成情况（`2026-12-01`）**：新增视差舞台首屏、命令行交互首屏、双轨标识与指标带、吸顶特性叙事节、方案能力对比区块、文末转化横幅、多列页脚区块 7 个 Pro 营销区块，分别复用样机、跑马灯、吸顶联动、追光卡片与流光轨。两个滚动驱动的区块可传滚动容器，演示里自带滚动区。对比表宽屏吸顶分组、差异格加底色，窄屏改为单方案聚焦；页脚订阅表单带校验、提交态与错误提示。新增 `tests/agents-blocks/marketing.test.tsx` 12 条用例，`npm test` 483 条、无障碍 171 条、副本构建 224 个页面都通过，`public/r/` 与 `out/r/` 中 7 个区块均无源码。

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


## 五、过程性进展与执行回填日志（强制全中文）

> **强约束**：每次开工、阶段推进、遇到阻塞或任务验收完成，**必须在本表底部追加全中文记录**，严禁使用英文叙述，严禁覆盖或删除历史记录。

| 日期 | 任务编号 | 当前状态 | 过程性进展与实际改动（必须全中文） | 验证结果 | 下一步衔接 |
| --- | --- | :---: | --- | --- | --- |
| `2026-11-27` | `初始化` | `[x]` | 完成全库 99 个存量组件与 `globals.css` 架构审计，对标同类组件库梳理出 7 个阶段共 28 项任务（含终检验收与 GitHub 仓库同步），并确立全中文过程进展与强制回填协议 | 基线核查完成（对应提交 `3a76ac3`） | 启动 `P0-1`：清理文档与提示词规范漂移 |
| `2026-11-27` | `P0-1` | `[x]` | 更新 `README.md`、`src/data/catalog.ts`、`public/AGENTS.md`、`src/app/llms.txt/route.ts` 及 6 处演示与常见问题残留文案，统一对齐默认平面按钮与薄液态玻璃主按钮规范，补充本手册入口说明 | `npm run build` 通过（99 个组件、120 个静态页面）；全仓检索 `5 层光学` 与旧组件数量无残留冲突 | 衔接 `P0-2`：补齐源码清单的样式与资源依赖声明 |
| `2026-11-27` | `P0-2` | `[x]` | 在 `scripts/build-registry.ts` 新增主题样式自动检测逻辑，为 98/99 个组件显式注入 `linyi-theme` 依赖；抽离 `--paper-grain-image` 变量并在 `linyi-theme.json` 中自动替换为轻量内联矢量纹理降级 | `npm run build` 通过；抽检 `button.json`、`liquid-glass-button.json`、`prompt-input.json` 依赖完整，`linyi-theme.json` 无 `/paper-grain.png` 请求 | 衔接 `P0-3`：对齐减弱动效全局 CSS 降级规则 |
| `2026-11-27` | `P0-3` | `[x]` | 在全局样式中完善 `@media (prefers-reduced-motion: reduce)` 降级规则，暂停 `.btn-beam::before`、`.github-beam-wrap*`、`.linyi-diag-stripes`、`.pro-shine-btn::after`、`.lacquer-panel::after`、`::view-transition-*` 及悬停位移过渡 | `npm run build` 通过（99 个组件、120 个静态页面，无类型与语法错误） | 阶段 0 完成，衔接 `P1-1`：拆分 `globals.css` |
| `2026-11-27` | `P1-1` | `[x]` | 将 `src/app/globals.css` 拆分为 `src/styles/tokens.css`、`primitives.css`、`site.css` 与 `presets/{xuan-paper,inkstone-obsidian}.css`；将 `roi-calculator` 与 `pricing-matrix` 中的站点专属容器类名替换为可移植的 `.lacquer-panel`；收紧 `scripts/build-registry.ts` 仅打包组件库必需样式 | `npm run build` 通过；校验 `public/r/linyi-theme.json` 不含 `.linyi-keycap`、`.github-beam-wrap`、`.pro-shine-btn`、`.specimen-panel`、`body::before` 与 `/paper-grain.png` | 衔接 `P1-2`：引入中性通用主题预设 |
| `2026-11-27` | `P1-2` | `[x]` | 新增 `src/styles/presets/neutral-light.css` 与 `neutral-dark.css`；在 `tokens.css` 与全部 4 套预设补齐 `--surface-hover/active` 与 `--accent-hover/active` 状态色阶；在 `AppProvider`、`layout.tsx` 与 `CommandPalette` 接入 `data-preset="xuan" \| "neutral"` 及 `light`/`dark` 兼容映射 | `npm run build` 通过；校验 `linyi-theme.json` 完整包含中性预设与全部状态变量且无站点样式污染 | 衔接 `P1-3`：建立信息密度与图表色板变量 |
| `2026-11-27` | `P1-3` | `[x]` | 在 `src/styles/tokens.css` 建立 `compact`/`default`/`comfortable` 三档信息密度变量、排版尺度与 8 色低饱和图表调色盘（`--chart-1` 至 `--chart-8` 及 `--color-chart-1..8`）；在 4 套预设中重新校准 `--fg-secondary` 与 `--fg-muted` 对比度 | `npm run build` 通过；脚本核验 7 组浅色与深色底面文本对比度均达到 4.54:1 以上，满足无障碍标准 | 衔接 `P1-4`：清理硬编码色值 |
| `2026-11-27` | `P1-4` | `[x]` | 将 `.inset-well`、`.lacquer-panel`、`.metal-*`、`.spec-slider`、`.lg-switch-thumb` 与代码容器切换为材质与语义变量；清理 `primitives.css` 及 `ui/`、`agents/`、`blocks/`、`motion/` 裸 `#hex`；在 `tokens.css` 与 `oriental/` 器物组件抽离可覆盖 `--oriental-*` 矿物颜料默认变量 | `npm run build` 通过；检索 `primitives.css` 与 `ui/`、`agents/`、`blocks/` 组件源码无残留裸 `#hex` | 衔接 `P1-5`：升级按钮与存量基础原语工程契约 |
| `2026-11-27` | `P1-5` | `[x]` | 为 `src/registry/ui/button/component.tsx` 接入 `@base-ui/react/use-render` 与 `merge-props` 多态渲染并补充链接多态示例；为 `switch`、`tabs`、`select`、`slider`、`dialog`、`dropdown-menu`、`tooltip` 统一导出 `cva` 变体函数并同步补齐 `meta.ts` 依赖声明 | `npm run build` 通过（99 个组件、120 个静态页面）；核验全部 10 个 `ui/` 原语均支持 `ref` 透传、`className` 合并与 `cva` 变体导出 | 阶段 1 全部完成，衔接 `P2-1`：新增表单基础原语 `Checkbox`、`RadioGroup`、`Textarea` |
| `2026-11-27` | `P2-1` | `[-]` | 启动阶段 2 首个任务，准备基于 `@base-ui/react` 新增表单基础原语 `Checkbox`（`U.11`）、`RadioGroup`（`U.12`）与 `Textarea`（`U.13`），同步接入预览与源码清单 | 开工登记完成，待实现与构建验证 | 编写 3 组原语源码、演示、元数据并接入预览 |
| `2026-11-27` | `P2-1` | `[x]` | 新增 `src/registry/ui/checkbox/{meta.ts,component.tsx,demo.tsx}`（`U.11`，基于 `@base-ui/react/checkbox` 与 `checkbox-group`，支持父子联动半选态、卡片勾选变体与克制缩放动效）、`src/registry/ui/radio-group/{meta.ts,component.tsx,demo.tsx}`（`U.12`，基于 `@base-ui/react/radio-group` 与 `radio`，支持列表态、卡片单选态、纵横排列与方向键导航）及 `src/registry/ui/textarea/{meta.ts,component.tsx,demo.tsx}`（`U.13`，支持 `minRows`/`maxRows` 自动增高、等宽字数统计、底部插槽与多表面变体）；全部导出 `cva` 变体与 `ref` 透传且零裸 `#hex` 色值；同步注册 `src/components/previews/ui-previews.tsx` 实时预览并更新 `README.md` 组件总数 | `npm run build` 通过（102 个组件、123 个静态页面，类型与语法校验零错误）；核验 `public/r/{checkbox,radio-group,textarea}.json` 均自动声明 `cn` 与 `linyi-theme` 依赖且无裸色值 | 衔接 `P2-2`：新增 `Field / Form`（`U.14`）与 `NumberField`（`U.15`） |
| `2026-11-27` | `P2-2` | `[x]` | 新增 `src/registry/ui/field/{meta.ts,component.tsx,demo.tsx}`（`U.14`，基于 `@base-ui/react/field` 与 `form`，封装 `Form`、`Field`、`FieldLabel`、`FieldControl`、`FieldDescription`、`FieldError` 等，兼容外部字段级 `errors` 校验与自动无障碍绑定）与 `src/registry/ui/number-field/{meta.ts,component.tsx,demo.tsx}`（`U.15`，基于 `@base-ui/react/number-field`，支持步进增减、标签横向拖拽微调、等宽数字与上下限钳制）；处理了 `@base-ui/react@1.9.0` 中 `Form` 移除 `onClearErrors` 的类型差异并改用 `onChange` 清理外部错误 | 纳入阶段 2 全量构建与清单核验通过，零类型错误、零裸色值 | 衔接 `P2-3`：浮层与确认对话框 |
| `2026-11-27` | `P2-3` | `[x]` | 新增 `src/registry/ui/popover/{meta.ts,component.tsx,demo.tsx}`（`U.16`，基于 `@base-ui/react/popover`，支持四向锚点、可选矢量箭头与缩放过渡）、`src/registry/ui/alert-dialog/{meta.ts,component.tsx,demo.tsx}`（`U.17`，基于 `@base-ui/react/alert-dialog`，点击遮罩不误关、焦点默认落于安全取消按钮）与 `src/registry/ui/hover-card/{meta.ts,component.tsx,demo.tsx}`（`U.18`，基于 `@base-ui/react/preview-card`，内置展开与关闭缓冲延迟及指针移入安全区） | 纳入阶段 2 全量构建与清单核验通过，层级令牌与焦点回退完整 | 衔接 `P2-4`：抽屉与右键菜单 |
| `2026-11-27` | `P2-4` | `[x]` | 新增 `src/registry/ui/sheet/{meta.ts,component.tsx,demo.tsx}`（`U.19`，基于 `@base-ui/react/dialog`，支持右/左/下/上四向滑出、仅动画 `transform` 与 `opacity`、移动端底部指示条及安全区留白）与 `src/registry/ui/context-menu/{meta.ts,component.tsx,demo.tsx}`（`U.20`，基于 `@base-ui/react/context-menu`，支持分组、快捷键标注、子菜单、复选与单选项，视觉与 `DropdownMenu` 统一） | 纳入阶段 2 全量构建与清单核验通过，视口翻转与键盘导航完整 | 衔接 `P2-5`：折叠面板、切换按钮组与滚动容器 |
| `2026-11-27` | `P2-5` | `[x]` | 新增 `src/registry/ui/accordion/{meta.ts,component.tsx,demo.tsx}`（`U.21`，基于 `@base-ui/react/accordion`，消费 `--accordion-panel-height` 实现单选与多选平滑展开）、`src/registry/ui/toggle-group/{meta.ts,component.tsx,demo.tsx}`（`U.22`，基于 `@base-ui/react/toggle` 与 `toggle-group`，覆盖单选与多选工具栏，并修复 `orientation` 与 `cva` 交叉类型冲突）与 `src/registry/ui/scroll-area/{meta.ts,component.tsx,demo.tsx}`（`U.23`，基于 `@base-ui/react/scroll-area`，提供悬停显现细滑块与纵/横/双向滚动） | 纳入阶段 2 全量构建与清单核验通过，零类型冲突、零布局抖动 | 衔接 `P2-6`：容器与反馈基础件 |
| `2026-11-27` | `P2-6` | `[x]` | 新增 `card`（`U.24`，接入 `useRender` 多态与同心圆角六段式结构）、`avatar`（`U.25`，基于 `@base-ui/react/avatar`，含回退缩写与四态状态点）、`progress`（`U.26`，基于 `@base-ui/react/progress`，强制固定宽并以 `scaleX` + `origin-left` 驱动零重排填充）、`separator`（`U.27`，基于 `@base-ui/react/separator`，含居中标注）、`skeleton`（`U.28`）与 `empty-state`（`U.29`）；在 `src/components/previews/ui-previews.tsx` 完整注册全部 29 个基础原语实时预览并同步 `README.md` 组件总数至 `118` | `npm run build` 全部通过（`118` 个源码组件、`ui: 29`、`139` 个静态页面，类型与语法校验零错误）；脚本核验全部 19 个阶段 2 新原语均自动声明 `cn` 与 `linyi-theme` 依赖、无裸 `#hex` 色值且均已接入预览 | 阶段 2 全部完成，衔接 `P3-1`：新增 `Combobox` 与 `TagInput` |
| `2026-11-27` | `P3-1` | `[-]` | 启动阶段 3（业务复合组件与数据可视化），准备依次落地 `P3-1` 至 `P3-5` 共 10 个核心组件，首先基于 `@base-ui/react/combobox` 实现 `Combobox`（`U.30`）与 `TagInput`（`U.31`） | 开工登记完成，已核验 `@base-ui/react@1.9.0` 的 `combobox` 与 `toast` 接口定义 | 编写 `Combobox` 与 `TagInput` 源码、演示与元数据并接入预览 |
| `2026-11-27` | `P3-1` | `[x]` | 新增 `src/registry/ui/combobox/{meta.ts,component.tsx,demo.tsx}`（`U.30`，基于 `@base-ui/react/combobox`，覆盖单选搜索、多选标签 Chips、分组列表、异步筛选状态与一键清空，并修复 Base UI `BaseUIEvent` 类型兼容，通过 `e.preventBaseUIHandler()` 在中文输入法组合态按回车时防止误选中）与 `src/registry/ui/tag-input/{meta.ts,component.tsx,demo.tsx}`（`U.31`，支持回车与中英文逗号分词、批量粘贴拆分、去重高亮、上限控制、左右方向键与退格移除及无障碍实时播报）；同步接入 `src/components/previews/ui-previews.tsx` | 纳入阶段 3 全量 `npm run build` 与清单核验通过，零类型错误、零裸色值 | 衔接 `P3-2`：新增 `Calendar` 与 `DatePicker` |
| `2026-11-27` | `P3-2` | `[x]` | 新增 `src/registry/ui/calendar/{meta.ts,component.tsx,demo.tsx}`（`U.32`，零第三方日期库依赖，支持单日与日期范围模式、中文周一/周日首列、年月快捷下拉、禁用边界与方向键/PageUp/PageDown/Home/End 跨周跨月网格导航）与 `src/registry/ui/date-picker/{meta.ts,component.tsx,demo.tsx}`（`U.33`，基于 `@base-ui/react/popover` 组合 `Calendar`，内置今天/近 7 天/近 30 天/本月快捷区间、一键清空与窄屏上下排布适配）；修复了 `ui-previews.tsx` 中 `weekStartsOn` 联合类型收窄 | 纳入阶段 3 全量构建与清单核验通过，`date-picker.json` 自动声明 `calendar` 跨组件依赖 | 衔接 `P3-3`：新增 `Toast` 全局命令式通知系统 |
| `2026-11-27` | `P3-3` | `[x]` | 新增 `src/registry/ui/toast/{meta.ts,component.tsx,demo.tsx}`（`U.34`，基于 `@base-ui/react/toast` 实现 `createToastController()`、`toast()`、`toast.success/error/warning/info/loading/promise/dismiss()` 命令式接口与 `<Toaster />` 视口容器，支持堆叠景深与悬停展开暂停倒计时、滑动关闭、安全区留白、优先级无障碍实时播报及可选 Web Audio 轻触音效）；保留 `motion/toast-stack` 向后兼容并在其 `meta.ts` 中补充二者适用边界说明 | 纳入阶段 3 全量构建与清单核验通过，`toast.json` 自动声明 `cn`、`sound` 与 `linyi-theme` 依赖 | 衔接 `P3-4`：新增 `DataTable` 生产级数据表格 |
| `2026-11-27` | `P3-4` | `[x]` | 新增 `src/registry/blocks/data-table/{meta.ts,component.tsx,demo.tsx}`（`B.20`，零额外外部表格依赖的强类型泛型 `DataTable<TData>`，内置列排序与 `aria-sort`、关键词检索、多维分面筛选计数、全选/半选行多选批量操作栏、基于 Base UI Popover 的列显隐开关、分页器、骨架加载态、空态与 `data-density` 紧凑/标准双密度切换，窄屏支持安全横向滚动），同步接入 `src/components/previews/block-previews.tsx` | 纳入阶段 3 全量构建与清单核验通过，全部数字列消费 `font-mono-num` 等宽对齐且零裸色值 | 衔接 `P3-5`：新增图表套件与智能体文档渲染器 |
| `2026-11-27` | `P3-5` | `[x]` | 新增 `src/registry/motion/bar-chart/**`（`M.30`，分组与堆叠双模式、`scaleY` 合成层动画与点击图例开关系列）、`area-chart/**`（`M.31`，多系列平滑/折线面积图与弹簧追踪准星）、`donut-chart/**`（`M.32`，环形占比与中心总览联动），全量消费 `--chart-1..8` 语义色板与 `ResizeObserver` 容器自适应；新增 `src/registry/agents/markdown-renderer/**`（`A.19`，块级 `React.memo` 稳定渲染标题/列表/任务列表/引用/GFM 表格/安全协议链接，复用 `CodeBlock` 渲染围栏代码块并在流式追加时避免历史块重挂载闪烁）；同步接入 `motion-previews.tsx`、`agent-previews.tsx` 并更新 `README.md` 组件总数至 `128` | `npm run build` 全部通过（`128` 个源码组件：`ui: 34 / motion: 33 / oriental: 22 / agents: 19 / blocks: 20`，`149` 个静态页面，类型与语法校验零错误）；脚本核验全部 10 个阶段 3 新增组件均零裸 `#hex` 色值、完整声明依赖并已注册实时预览 | 阶段 3 全部完成，衔接 `P4-1`：解除 `blocks` 高耦合演示写死问题 |
| `2026-11-27` | `P4-1` | `[-]` | 启动阶段 4（存量组件生产化重构与体验、无障碍加固），按序推进 `P4-1` 至 `P4-6`；首先排查 `src/registry/blocks/**` 中的演示写死耦合与缺失受控回调接口 | 开工登记完成，待盘点并重构核心业务区块 | 重构 `auth-card`、`command-palette-block` 并巡检其余业务区块 |
| `2026-11-27` | `P4-1` | `[x]` | 重构 `auth-card`（改用 `ui/tabs`、`ui/input`、`ui/button` 组合，新增受控模式、异步提交载荷、外部加载/错误/成功反馈、可配置第三方登录与页脚插槽，并更新 `meta.ts` 依赖）；重构 `command-palette-block`（解除分组与图标枚举写死，支持任意分组、自定义 ReactNode 图标、受控搜索、`inline`/`dialog` 双模式与 `⌘K` 全局快捷键及 combobox 无障碍声明）；巡检并补齐 `settings-panel`、`pricing-matrix`、`dual-pricing`、`file-upload`（新增 `onUpload` 真实上传钩子、体积校验与 `scaleX` 零重排进度条）与 `hero-split` 的受控数据与回调接口，清理过时 `92`/`18` 硬编码数字与定时器泄漏 | `npx tsc --noEmit` 零错误通过，现有页面与模板调用全部向后兼容 | 衔接 `P4-2`：统一 `agents` 组件受控状态与流式消息接口 |
| `2026-11-27` | `P4-2` | `[-]` | 启动 `P4-2`，排查全部代理组件状态契约，统一补齐空闲/流式/完成/出错四态、停止生成与重试回调、受控上下文、附件插槽与自定义渲染接口 | 开工登记完成，已盘点 `agents/` 全目录组件源码 | 重构 `prompt-input`、`message-bubble`、`streaming-response`、`reasoning-tree`、`tool-result` 等核心代理组件 |
| `2026-11-27` | `P4-2` | `[x]` | 全面升级 14 个代理组件生产接口：`PromptInput` 支持受控 `contexts`、`status` 四态、`onStop` 停止生成、`attachments` 标签与 `attachmentSlot`/`leadingActions` 插槽；`MessageBubble` 支持 `system` 角色、`children` 渲染插槽（可直接嵌套 `MarkdownRenderer`）、四态与 `onRetry`/`onStop`；`StreamingResponse` 支持外部受控真实流式直出与错误/停止/重试回调；`ReasoningTree`、`ToolResult`、`ApprovalCard`、`Citations`、`RagPanel`、`FileDiff`、`AgentKanban`、`ModelSelector`、`ArtifactSplit`、`PromptLibrary`、`AgentTodoList` 均补齐受控状态、错误态、回调钩子与 `scaleX` 零重排进度条 | `npx tsc --noEmit` 零错误通过，全量既有演示与预览向后兼容 | 衔接 `P4-3`：全量无障碍审计与修复 |
| `2026-11-27` | `P4-3` | `[-]` | 启动 `P4-3`，通过静态脚本全量扫描 128 个组件源码的无障碍缺口、嵌套可交互元素、键盘导航与焦点环可见性 | 已完成全库静态扫描，定位 `toast-stack`、`swipe-card-stack`、`dynamic-island`、`brush-reveal` 等多处缺口 | 逐项修复嵌套交互、补齐 ARIA 语义、键盘操作与焦点环规则 |
| `2026-11-27` | `P4-3` | `[x]` | 修复 `toast-stack` 外层点击容器与内层关闭按钮嵌套问题并补齐 `aria-live="polite"` 与 `Escape` 收起；为 `swipe-card-stack` 增加焦点、左右方向键/空格切卡与屏幕阅读器播报；将 `before-after-slider` 拖拽态 `aria-valuenow` 改为 Ref 直写 DOM（同步消除 `pointermove` 重渲染）；为 `hold-to-confirm` 补充 `onBlur` 取消与 `aria-pressed`/`aria-busy`；为 `bar-chart`、`donut-chart`、`timeline`、`dynamic-island`、`changelog-feed`、`feature-bento`、`testimonials-wall` 及 7 个东方雅集组件补齐 `tablist`/`tab`/`progressbar`/`button` 键盘与 ARIA 语义；在 `primitives.css` 中对 `.inset-well` 等裁切容器内焦点环应用 `outline-offset: -2px` 防止裁切 | 静态审计脚本复检无嵌套交互与缺失进度语义；`npx tsc --noEmit` 零错误通过 | 衔接 `P4-4`：触屏设备交互回退与多层级浮层联调 |
| `2026-11-27` | `P4-4` | `[-]` | 启动 `P4-4`，排查依赖悬停触发的交互组件与多层浮层嵌套场景（已定位 `--z-popover: 60` 低于 `--z-modal: 80` 导致弹窗内下拉/选择/浮层被遮挡的问题） | 开工登记完成，待修正层级顺序与触屏端回退逻辑 | 调整浮层层级令牌并巡检悬停触发类组件 |
| `2026-11-27` | `P4-4` | `[x]` | 层级：将 `src/styles/tokens.css` 层级顺序调整为 `--z-modal: 60` < `--z-popover: 80` < `--z-tooltip: 90` < `--z-toast: 100`，使对话框与抽屉内打开的选择、下拉、右键菜单、气泡与日期浮层不再被模态层遮挡，`ui/tooltip` 改用独立的 `--z-tooltip`；在 `ui/dialog/demo.tsx` 中加入嵌套「可见范围」选择作为联调样例，并同步更新 `meta.ts` 依赖与规格说明。触屏回退：`toast-stack` 与 `project-folder` 改为仅鼠标指针触发悬停展开（原先触屏轻点会先模拟悬停展开、再被点击立即收起，或展开后无法收起）；`refraction-dock` 放大跟随仅响应鼠标，触屏轻点时短暂显示名称标签；`bento-metrics` 柱条补充轻点选中；`area-chart` 与 `sparkline-chart` 支持轻点定位读数并由 `touch-none` 改为 `touch-pan-y`，不再拦截页面纵向滚动；`jade-translucency-pad` 同样改为 `touch-pan-y` 并补齐 `pointercancel` 结束按压态。样式层悬停规则此前已全部包裹在 `(hover: hover) and (pointer: fine)` 中，无需改动 | `npx tsc --noEmit` 零错误；`npm run build` 通过（`128` 个组件、`149` 个静态页面）；`public/r/linyi-theme.json` 已包含新层级令牌；浏览器联调对话框内嵌套选择：列表位于对话框之上、选中后对话框保持打开、第一次 `Escape` 仅收起列表、第二次关闭对话框且焦点回到触发按钮、背景滚动锁定保持，控制台无报错 | 衔接 `P4-5`：多端与宽窄屏页面响应式适配 |
| `2026-11-27` | `P4-5` | `[-]` | 启动 `P4-5`，按 `360`/`375`/`390`/`430`/`768`/`1024`/`1280`/`1440`/`1920`/`2560` 视口矩阵逐页扫描首页、组件目录与详情页、区块页、模板页、定价与 Pro 页的横向溢出、遮挡裁切与触控热区 | 开工登记完成 | 编写浏览器内溢出扫描脚本并逐档排查 |
| `2026-11-27` | `P4-5` | `[x]` | 检测方法：编写浏览器内扫描脚本，以内嵌框架按指定宽度加载页面并逐段滚动触发懒挂载，统计页面级横向溢出（含被 `body` 的 `overflow-x: clip` 隐藏的越界元素）、组件内按钮与文字被裁切容器截断的情况，以及小于 24px 的触控热区；覆盖首页、组件总览、5 个分类页、全部 128 个组件详情页、定价、Pro、模板总览与 4 套模板页，宽度含 `360`/`390`/`430`/`768`/`1024`/`1280`/`1440`/`1920`/`2560`。修复内容：`caisson-compass` 改为按容器宽度自动换行为上下布局（原先手机上节气列表被截断约 71px）；`pagination` 的 md 尺寸在窄屏收敛为 32px 并缩小省略号与间距（原先两端翻页按钮被裁掉）；`liquid-glass-lens` 画布宽度下限由 240 降为 168，不再超出真实容器；`command-palette-block` 修正无效类名 `z-modal`（此前弹窗模式实际没有层级）；站点目录抽屉、命令面板、演播态全屏层统一改用 `--z-modal`，修复手机端 Pro 推广弹窗遮挡目录抽屉；页脚链接、首页适配按钮、`pricing-matrix` 周期切换的触控热区放大到 28–32px；`body` 左右补齐 `env(safe-area-inset-*)`，推广弹窗、目录抽屉、页脚与 `ui/sheet` 左右抽屉补齐刘海与底部手势条安全区；页头版心改为跟随页面主体（组件目录 `1440px` / 模板详情 `1360px` / 其余 `1160px`），超宽屏下品牌标识与正文边缘对齐；复核 `768`/`1024` 平板断点下侧栏折叠、数据表格横向滚动与模板栅格均正常 | 修复后复扫：上述页面与宽度均无页面级溢出，3 个问题组件在 `360`/`390` 下无裁切；`npx tsc --noEmit` 零错误；`npm run build` 通过（`128` 个组件、`149` 个静态页面）；组件详情页源码区命中的截断为 Pro 锁定态的模糊预告，属于有意设计 | 衔接 `P4-6`：全站与组件性能专项审计与优化 |
| `2026-11-27` | `P4-6` | `[-]` | 启动 `P4-6`，按设计规范第四章红线静态扫描全部组件的高频手势重渲染、宽高布局动画、定时器与 WebGL 上下文清理，并复核展示页懒挂载、重绘隔离与构建包体分布 | 开工登记完成 | 编写静态扫描脚本并逐项修复 |
| `2026-11-27` | `P4-6` | `[x]` | 检测方法：编写静态扫描脚本，逐文件检查指针移动与帧回调中的 `setState`、`width`/`height`/`left`/`top` 动画与过渡、`transition-all`、未清理的定时器与帧回调、未释放的 WebGL 上下文与观察器，再逐项人工复核。逐帧重渲染：`carved-lacquer-card`、`inlay-stele`、`ru-kiln-surface`（外层带 `layout`，原先每次指针移动都会重渲染并重新测量布局）、`nacre-mirror-stage`、`jade-translucency-pad` 的高光与探针坐标改为 `useMotionValue` + `useTransform` 直驱 `transform`/`opacity`（螺钿镜 SVG 渐变中心改为直接写属性），`anodized-metal-card` 倾角与扫光改为直写 CSS 变量，`download-button` 百分比读数改为 MotionValue 文本，`jade-translucency-pad` 数值仅在跨整数刻度时提交并触发回调。布局动画：`jade-translucency-pad` 填充改为 `scaleX`，`bento-metrics` 两处柱高与 `roi-calculator` 进度条改为 `clipPath: inset(... round)`（保留圆角不被拉伸），`ui/tabs` 指示条位移由 `left`/`top` 改为 `translate`；10 个文件中的 `transition-all` 收敛为不含布局属性的 `transition`。资源清理：`ink-paper` 离屏或标签页隐藏时彻底停止帧循环并补删着色程序与顶点缓冲，`ink-paper` 与 `liquid-glass-lens` 卸载时延迟一拍调用 `loseContext()` 释放上下文（同一画布重新挂载时撤销，兼容严格模式）；`copy-button`、模板导航提示、`sound-pad`、`dynasty-palette-studio`、`ink-tones`、`song-mist-hero` 的提示复位定时器改为保存句柄、重复触发先清除、卸载时清理。懒挂载与重绘隔离：新增站点组件 `src/components/ui/lazy-stage.tsx`（`useInView` 外扩 200px 一次性挂载 + `contain: paint`），接入组件分类目录（原先一次性挂载整类最多 34 个实时组件）、Pro 展示墙、模板总览（原先同时挂载 4 套模板约 25 个实时组件）与定价页/Pro 页的模板轮播；首页展示墙已符合规范，无需改动。包体拆分：`template-renderer.tsx` 拆为 4 个独立模板模块（`*-template.tsx` 与 `template-utils.ts`）并经 `next/dynamic` 按需加载；5 个分区预览文件中的 127 个演示全部改为逐个 `next/dynamic` 引入，分区分发器保持按需加载，加载占位抽离为 `preview-fallback.tsx`。同步在 `DESIGN_PRINCIPLES.md` 第四章补充 `LazyStage`、按需拆分与资源释放三条防回退规则。评估后保留：`height: auto` 折叠展开（单次点击触发，推开下方内容必然重排）、开关滑块按压拉伸与模板/详情页视口宽度切换的 `max-width` 过渡均为离散单次交互；图表与拓印的 `setState` 仅在索引变化或节流后触发，属于离散更新 | `npx tsc --noEmit` 零错误；`npm run build` 通过（`128` 个组件、`149` 个静态页面）。构建报告首屏 JS：`/pricing` 301→241KB、`/pro` 302→242KB、`/templates` 280→221KB、`/templates/[slug]` 236→164KB，全站共享包 103→105KB（新增代码块映射表）；按静态页面实际脚本统计（压缩后、不含 `polyfills`）：`/components/ui/button/` 约 406→235KB。浏览器以构建产物实测（1440×900）：首页、组件目录、组件详情、定价、Pro、模板总览与模板详情的累计布局偏移均为 `0`；动效目录首屏仅挂载可见卡片、滚动后按需挂载，模板总览首屏仅挂载第一套模板；改造后的高光组件在指针移动时 `transform`/`opacity` 正确跟随，玉盘拖拽数值 64→75，下载按钮百分比逐帧更新至完成，标签页指示条与目标标签精确对齐，柱条与进度条裁切值正确；控制台无报错 | 阶段 4 全部完成，衔接 `P5-1`：自动提取属性契约并升级 `/llms.txt` 与组件详情接口表 |
| `2026-11-27` | `P5-1` | `[-]` | 启动阶段 5（代理接入与工程质量防线升级），按序推进 `P5-1` 至 `P5-3`；首先扩展 `scripts/build-registry.ts`，基于 TypeScript 编译器接口自动提取全部组件的导出符号、属性类型、默认值与说明 | 开工登记完成 | 编写属性契约提取脚本并接入组件详情页与 `/llms.txt` |
| `2026-11-27` | `P5-1` | `[x]` | 新增 `scripts/extract-api.ts`：基于 TypeScript 编译器接口读取每个组件源码的导出符号，区分组件、函数、变体、常量与类型；逐个解析组件属性的类型、是否必填、默认值（优先取参数解构默认值，其次取 `cva` 的 `defaultVariants` 与 `@default` 注释）与注释说明，区分自有属性与 `@base-ui/react` 原语属性，原生 DOM 与 Motion 属性只统计数量；为主组件生成最小示例（弹层类自动生成「触发器 + 内容」骨架、标签页生成「列表 + 面板」骨架、折叠面板生成「条目」骨架），并在内存中挂载全部候选示例统一类型检查，选出第一个可编译版本。`scripts/build-registry.ts` 接入提取结果：生成 `src/generated/registry-api.ts`、`public/r/registry-api.json`，单组件 JSON 写入 `meta`（分类、编号、授权、文档链接、规格卡片与完整契约），`registry.json` 条目写入 `meta.exports`；无注释的自有属性回退使用演播参数中文标签。新增 `src/registry/api-types.ts` 作为契约类型唯一来源，`tsconfig.json` 开启 `allowImportingTsExtensions` 以便脚本互相引用。新增 `src/app/llms-full.txt/route.ts`（每个组件的安装命令、导出、最小示例与属性表），`/llms.txt` 每行补充导出符号并加入新入口。新增 `src/components/api-reference.tsx`，在组件详情页加入「接口」标签页（最小示例一键复制、多导出切换、属性表、继承说明与导出符号），宽屏为四列表格，窄屏自动堆叠并隐藏空单元格。处理问题：`motion/dropdown-menu` 与 `ui/dropdown-menu` 目录同名，示例文件改用 `registryName` 命名避免冲突；返回字符串的回调占位值改为字符串，修复 `data-table` 示例类型错误 | `npm run build` 通过（属性契约提取约 1.4 秒，最小示例通过类型检查 128/128，生成 `out/llms-full.txt` 约 275KB）；`npx tsc --noEmit` 无错误；浏览器抽检 `ui/dialog`、`ui/tabs`、`blocks/data-table`、`agents/prompt-input`、`motion/bar-chart`、`oriental/cinnabar-seal` 详情页契约字段与源码一致，`375px` 宽度下接口表无横向溢出 | 衔接 `P5-2`：建设原生 MCP 服务 |
| `2026-11-27` | `P5-2` | `[-]` | 启动 `P5-2`，准备在 `packages/mcp/` 基于 `@modelcontextprotocol/sdk` 实现读取本地或线上清单的 MCP 服务，并在构建时补充输出设计规范与主题预设清单 | 开工登记完成，已安装 `@modelcontextprotocol/sdk` 与 `zod` | 编写 MCP 服务与 4 个工具并完成调用验证 |
| `2026-11-27` | `P5-2` | `[x]` | 新增 `packages/mcp/`：`package.json`（包名 `@linyi-ui/mcp`，命令 `linyi-ui-mcp`）、`src/data-source.mjs`（仓库内自动离线读取 `public/r/`，可用 `LINYI_UI_REGISTRY_DIR` 指定目录，其余情况读取 `https://linyiui.cn/r/`，`LINYI_UI_SOURCE=remote` 强制线上，按文件缓存）、`src/server.mjs`（基于 `@modelcontextprotocol/sdk` 的 `McpServer` 注册 4 个只读工具：`search_components` 支持中文场景同义词扩展与双字切分打分、按分类与授权筛选；`get_component` 支持注册名、slug、中文名与编号查找，返回源码、属性契约、已校验最小示例、依赖与 4 种包管理器安装命令，未命中时给出相近组件；`get_design_rules` 按主题返回设计规范；`list_presets` 返回 4 套主题与 3 档密度的启用方式、关键色与可选完整变量；全部同时返回文本与 `structuredContent`）、`src/index.mjs`（stdio 入口，运行信息只写标准错误）、`scripts/smoke.mjs`（真实启动服务进程并逐一校验 4 个工具）与 `README.md`。新增 `scripts/agent-manifests.ts`，构建时解析 4 套预设样式与 `tokens.css` 密度变量生成 `public/r/presets.json`，拆分 `DESIGN_PRINCIPLES.md` 章节并汇总语义工具类、圆角、密度与层级约束及 `AGENTS.md` 生成 `public/r/design-rules.json`。根 `package.json` 新增 `npm run mcp` 与 `npm run mcp:smoke`；`public/AGENTS.md`、`src/app/llms.txt/route.ts`、首页 `agent-bento.tsx` 配置片段与 `page.tsx` 常见问题补充 MCP 接入指引。处理问题：首次构建与运行中的开发服务器争用 `.next` 目录导致失败，重新构建后通过；由于 `@linyi-ui/mcp` 尚未发布至 npm，接入指引统一使用克隆仓库后的本地路径，并注明发布后可改用 `npx -y @linyi-ui/mcp` | `npm run mcp:smoke` 通过（本地模式：4 个工具全部返回结构化数据，「数据表格」检索首位为 `data-table`，`Switch` 契约 15 个属性，4 套主题与 3 档密度）；`LINYI_UI_SOURCE=remote LINYI_UI_BASE_URL=http://localhost:3000 npm run mcp:smoke` 远程模式同样通过；抽检「弹窗确认」「上传文件」「聊天输入框」「日期范围选择」「搜索下拉」「代码对比」「登录」等检索首位分别为 `alert-dialog`、`file-upload`、`prompt-input`、`date-picker`、`combobox`、`file-diff`、`auth-card`；`npm run build` 通过并输出 `out/r/presets.json`、`out/r/design-rules.json`、`out/r/registry-api.json` | 衔接 `P5-3`：建立自动化测试与无障碍回归防线 |
| `2026-11-27` | `P5-3` | `[-]` | 启动 `P5-3`，已安装 `vitest`、`jsdom`、`@testing-library/react`、`@testing-library/user-event`、`@testing-library/jest-dom` 与 `axe-core`，准备配置测试环境并编写基础原语、核心代理与业务区块用例及源码清单完整性校验脚本 | 开工登记完成 | 配置 `vitest.config.ts` 与浏览器接口补丁并编写测试 |
| `2026-11-27` | `P5-3` | `[x]` | 测试环境：新增 `vitest.config.mts`（jsdom 环境、`@` 路径别名）与 `tests/setup.ts`（补齐 `ResizeObserver`、立即进入视口的 `IntersectionObserver`、`matchMedia`、指针捕获、`getAnimations`，画布 `getContext` 返回 `null` 走降级路径）；`package.json` 新增 `npm test`、`npm run test:watch`、`npm run test:a11y` 与 `npm run registry:verify`，`tsconfig.json` 排除 `tests`、`packages` 与测试配置，避免影响站点类型检查。用例：`tests/registry/demos.smoke.test.tsx` 自动收集全部 128 个演示逐一渲染；`tests/a11y/demos.a11y.test.tsx` 对全部演示运行 `axe-core`（严重与致命级违规必须为 0，颜色对比度与页面地标规则因 jsdom 无真实布局而跳过）；`tests/ui/{form-controls,overlays,navigation-display}.test.tsx` 覆盖全部 34 个基础原语的渲染、键盘操作、受控与非受控、禁用与错误态；`tests/agents-blocks/core.test.tsx` 覆盖 `PromptInput`、`MessageBubble`、`ApprovalCard`、`StreamingResponse`、`DataTable`、`AuthCard`、`CommandPalette`；`tests/mcp/server.test.ts` 通过内存传输验证 MCP 4 个工具。无障碍校验首轮发现并修复 7 处真实问题：`bar-chart` 与 `donut-chart` 的 `role="img"` 内嵌可聚焦柱块（改为 `role="group"`）、`number-ticker` 无角色元素使用 `aria-label`（改为屏幕阅读器专用文本）、`avatar` 状态点缺少角色（补 `role="img"`）、`skeleton` 演示容器缺少角色（补 `role="status"`）、`timeline` 的 `tablist` 内含 `progressbar`（改为同级结构，几何位置不变）、`slider` 标签未关联滑块（改用 `Slider.Label` 自动关联）；交互用例另发现 `DataTable` 加载态缺少 `aria-busy` 并已补齐。清单校验：新增 `scripts/verify-registry.ts`，检查三件套文件、元数据与目录一致、编号前缀与唯一性、注册名与中文名唯一、演示导出、预览注册、npm 依赖声明完整与裸色值回归，`scripts/run-registry-build.mjs` 改为可指定脚本并在 `npm run build` 生成清单前执行。校验首轮发现并处理：`motion/download-button` 与 `motion/theme-toggle` 同为 `M.24`，按不复用编号原则将后加入的 `download-button` 改为 `M.33` 并同步首页文案；`motion/dropdown-menu` 与 `motion/collapsible` 和基础原语中文名重复，分别改名为「液态玻璃下拉菜单」「平滑折叠面板」；`motion/liquid-glass-lens` 散落的画布色值集中为 `LENS_PALETTE` 具名常量，`color-selector` 默认色板与 `anodized-metal-card` 规格文案用 `verify-registry: allow-hex` 标注理由；`oriental/` 中 15 个组件的器物材质算法常量（共 229 处）写入 `scripts/hex-baseline.json`，只允许减少不允许新增 | `npm test` 通过（7 个文件 327 条）；`npm run test:a11y` 通过（128 个演示零严重违规）；`npm run build` 通过（清单校验 128 个组件全部满足、属性契约 128/128、150 个静态页面）；`npx tsc --noEmit` 无错误；`npm run mcp:smoke` 通过；反向验证：临时注入裸色值与缺文件目录后校验脚本均正确报错；浏览器复核 `timeline` 进度线仍垂直居中、`slider` 已通过 `aria-labelledby` 关联标签且外观不变 | 阶段 5 全部完成，衔接 `P6-1`：全阶段验收复核与全链路回归；遗留技术债：`oriental/` 存量材质常量按基线逐步改为可覆盖的 `--oriental-*` 变量 |
| `2026-11-27` | `P6-1` | `[-]` | 启动阶段 6（全量终检验收与 GitHub 仓库同步），按序执行 `npm run lint`、`npm test`、`npm run test:a11y`、`npm run build`、`npm run mcp:smoke`，并逐条对照阶段 0 至阶段 5 共 28 项验收标准与 `DESIGN_PRINCIPLES.md` 第五章反模式清单复核 | 开工登记完成，已确认阶段 0 至阶段 5 共 28 项均为 `[x]` | 执行全链路工程校验 |
| `2026-11-27` | `P6-1` | `[x]` | 验收标准复核：逐条核对阶段 0 至阶段 5 共 28 项任务，均已标记 `[x]` 且日志完整；按 `DESIGN_PRINCIPLES.md` 第五章静态扫描 `src/`，宽高动画、弹簧 `mass >= 0.8`、指针移动内直接 `setState`、`body` 全屏混合模式、卡片 `ArrowUpRight` 与 `transition-all` 均零命中。发现问题：`npm run lint` 原为 `next lint`，仓库从未配置 ESLint，运行即进入交互式初始化并以退出码 1 结束。处理方式：经用户授权安装 `eslint@9`、`eslint-config-next@15.5.29` 与 `@eslint/eslintrc`，新增 `eslint.config.mjs`（沿用 `next/core-web-vitals` 与 `next/typescript` 规则，忽略 `out`、`public`、`src/generated` 等产物目录），`lint` 脚本改为 `eslint .`（`next lint` 已被官方标记弃用）。首轮检查出 2 个错误与 7 个警告并全部修复：`ui/calendar` 受控模式下每次渲染都新建日期对象，导致 5 个回调与缓存逐次失效，改为以时间戳为依赖的 `useMemo` 生成 `selectedRange` 与 `viewMonth`；`ui/tag-input` 中未重新赋值的 `let` 改为 `const`；`tests/mcp/server.test.ts` 中的 `any` 补充注释说明。构建方式：检测到本机已有运行中的开发服务器占用 `.next`，为避免 `npm run build` 删除其目录造成互相干扰，在仓库内执行清单校验与生成后，将仓库复制到临时目录执行完整 `npm run build`。浏览器抽检（以构建产物静态服务）：四套外观（东方素宣、端砚黑漆、中性浅色、中性深色）切换生效，正文对比度 14.37～18.15:1、次要文字 5.07～6.58:1；首页、组件总览、3 个分类页、3 个组件详情页、定价、Pro、模板总览与 2 套模板共 13 个页面在 `375`/`768`/`1024`/`1440`/`1920` 五档宽度下逐段滚动触发懒挂载后，均无页面级横向溢出与越界元素；手机宽度下数据表格演示按需加载后正常渲染；日历范围选择、跨月切换与方向键导航正常，控制台无报错。减弱动效与主题包：`linyi-theme.json` 含减弱动效降级规则且无站点专属样式泄漏。代理与清单：`registry.json` 共 132 条（128 个组件与 4 个公共依赖）且名称唯一、单组件文件无缺失，`registry-api.json` 含 128 份属性契约，`/llms.txt` 含 MCP 与 `/llms-full.txt` 入口 | `npm run lint` 退出码 0（零错误零警告）；`npx tsc --noEmit` 退出码 0；`npm test` 通过（7 个文件 327 条）；`npm run test:a11y` 通过（128 个演示零严重违规）；`npm run registry:verify` 通过（128 个组件）；`npm run build` 通过（清单校验、属性契约 128/128、构建期代码检查与类型检查零错误、150 个静态页面）；`npm run mcp:smoke` 通过（4 个工具，检索首位 `data-table`，`Switch` 契约 15 个属性，主题 4 套） | 衔接 `P6-2`：核查变更清单、整理提交并推送至 GitHub |
| `2026-11-27` | `P6-2` | `[x]` | 变更核查：`git status` 共 390 个文件（新增 162、修改 228）；`.gitignore` 已排除 `node_modules`、`.next`、`out`、`linyiui-static-out.zip` 与 `*.tsbuildinfo`；扫描新增内容未发现密钥、令牌、私钥与本机绝对路径（唯一命中为 `tests/agents-blocks/core.test.tsx` 中的测试用假密码），无构建产物与临时文件混入；终检期间为浏览器抽检临时追加的 `.claude/launch.json` 静态服务配置已还原，该文件仅保留开发服务器启动配置并随本次提交纳入版本管理。远端核查：`git remote -v` 指向 `https://github.com/HHuiLin/linyi-ui.git`，`git fetch origin` 后本地与远端均为 `3a76ac3`，可直接快进推送。提交与推送：将阶段 0 至阶段 6 成果整理为一条按阶段分段说明的提交 `7465954`，执行 `git push origin main`（`3a76ac3..7465954`）；随后回填本条记录并以同步提交再次推送 | `git rev-parse HEAD`、`git rev-parse origin/main` 与 `git ls-remote origin refs/heads/main` 均为 `74659541e23a30bc79a31f156e16e8aa392333ea`；30 项任务全部为 `[x]` | 本手册全部完成；遗留技术债：`oriental/` 存量材质常量（`scripts/hex-baseline.json` 共 229 处）逐步改为可覆盖的 `--oriental-*` 变量 |
| `2026-11-27` | `P7-1` | `[-]` | 启动阶段 7：读取 `ROADMAP.md` 全部 30 项任务记录、`DESIGN_PRINCIPLES.md`、`tests/README.md`、临听月八字站 `README.md` 写作与设计规则及 `tools/writing-rules.mjs`；试扫全仓库文案，命中集中在技术术语（筛选、拖拽、吞吐、掐丝）、规范文档列举的禁用词本身，以及 4 处「立即」促销文案 | 开工登记完成 | 扩写设计规范、导出通用版并接入写作检查 |
| `2026-11-27` | `P7-2` | `[-]` | 发现 `P7-1` 已由另一会话开工并占用编号，本任务登记为阶段 7 的 `P7-2` 并行推进，只改 `oriental/` 组件与基线文件。盘点 15 个组件共 229 处裸色值：约九成为样式对象中的背景渐变、文字色、强调色与胶囊底色，可直接改写为变量；`nacre-mirror-stage` 的 SVG 渐变色标需改为样式写法；`ru-kiln-surface` 的 `hex` 字段在界面上作为釉色色号文本展示、`dynasty-palette-studio` 的 `tokens` 字段是供用户复制的变量代码片段、`rubbing-reveal` 遮罩画布的纯黑属于算法常量，三者保留原值并标注豁免理由。确认全局 `tokens.css` 已定义 9 个通用 `--oriental-*` 变量会覆盖同名回退值，因此新变量一律采用组件专属前缀 | 开工登记完成 | 改造前先采集全部器物组件计算样式作为比对基准，再编写改写脚本逐文件改写 |
| `2026-11-27` | `P7-1` | `[x]` | 规范整合：扩写 `DESIGN_PRINCIPLES.md`，第一至第五章编号不变（`ROADMAP.md` 引用了第四、第五章），第一章并入八字站通用写作条目（身体感动词扩充、促销用语、打包票、网感词、模板句、不贴标签、批量文案错开、全中文与技术原名、对外不提用过 AI），第二章并入版式三问与 UX/DX/AX 检查表，第三章补充四套预设、密度、图表色板、对比度与浮层层级，第四章补充直写 CSS 变量、`clipPath` 圆角、禁止 `transition-all` 与布局稳定，第五章反模式表由 7 行扩为 14 行；新增第六章无障碍、触屏与多端适配，第七章组件工程契约与交付流程，第八章测试与校验防线，第九章迭代执行与回填协议，第十章踩过的坑（12 条，来自阶段 0 至阶段 6 日志与八字站）。通用版：新增 `docs/通用规范.md`，去掉本库色值、组件名与命令，附「本项目取值」填写表、任务卡片模板与日志模板；八字站的命盘、合盘、付费素材等专用条目不搬。写作检查：新增 `scripts/writing-rules.mjs`（8 条规则，每条带改法与正反例，促销与打包票只查 `src/` 界面文字，技术术语设为例外）与 `scripts/check-writing.mjs`（Markdown 反引号与代码块内视为引用，单行可用 `writing: allow（原因）` 豁免，顶部 `CONFIG` 可直接复制到其他项目）；`package.json` 新增 `npm run writing:check` 并放在 `npm run build` 最前；新增 `tests/registry/writing.test.ts`。首轮扫描修正 6 处：`pro-promo-popup`「立即解锁」改为「解锁全部」，`style-compare` 两处「立即获取」改为「获取完整版」，`empty-state` 演示「立即创建」改为「直接创建」，`hover-card` 规格「立即关闭」改为「即可关闭」，`DESIGN_PRINCIPLES.md` 原「种草感」改为引用写法。同步：`scripts/agent-manifests.ts` 新增 `a11y`、`engineering`、`quality`、`workflow`、`pitfalls` 五个章节映射，`packages/mcp/src/server.mjs` 的 `get_design_rules` 主题枚举与说明同步扩充，`tests/mcp/server.test.ts` 逐个验证新主题；`README.md`、`tests/README.md`、`public/AGENTS.md`、`/llms.txt` 补充规范与检查入口。处理问题：本机 3000 端口开着开发服务器，在临时副本中执行完整构建；另一会话同时推进 `P7-2`，本任务未改动 `oriental/` 与 `scripts/hex-baseline.json` | `npm run writing:check` 通过（493 个文件零命中，词表自检通过）；反向验证注入「限时立即获取，干货满满」后报 3 处命中并以退出码 1 结束；`npm test` 通过（8 个文件 331 条）；`npm run lint` 零错误零警告；`npm run mcp:smoke` 通过；`npm run build` 通过（写作检查、清单校验 128 个组件、属性契约 128/128、150 个静态页面）；`public/r/design-rules.json` 共 12 个主题 | 等待 `P7-2` 完成后收口阶段 7；本次改动尚未提交 |
| `2026-11-27` | `P7-2` | `[x]` | 改写方式：编写一次性改写脚本，按样式对象的变体键与字段名自动生成变量名，字段名单独占一行的写法（如 `slipBg:` 换行后取值）同样识别，JSX 内联样式、三元表达式与豁免位置共 39 行人工指定（28 行人工命名、11 行保留原值）；生成 `var(--oriental-<组件>-<变体>-<用途>, #原值)`，渐变按色标顺序编号，同名变量若对应不同色值脚本直接报错。结果：15 个组件共 229 处裸色值中 203 处改为 202 个组件专属变量（同色同用途复用一个变量，例如 `caisson-compass` 中枢文字色两处共用 `--oriental-caisson-hub-fg`）；`nacre-mirror-stage` 的 7 个 SVG 色标由 `stopColor` 属性改为 `style={{ stopColor }}`；`caisson-compass`、`carved-lacquer-card`、`nacre-mirror-stage` 的 Tailwind 任意值改为 `text-[color:var(...)]`；`ru-kiln-surface` 5 处釉色色号文本、`dynasty-palette-studio` 5 行供复制的变量代码片段、`rubbing-reveal` 遮罩画布纯黑共 11 行 26 处色值保留原值并以 `verify-registry: allow-hex` 写明原因；`scripts/hex-baseline.json` 收缩为空。等价性证明：把改写逆向还原后与 `HEAD` 中原文件逐字比对，15/15 个文件完全一致，覆盖演示中未渲染到的全部变体；检索全部样式与源码，被赋值定义的 `--oriental-*` 只有 `tokens.css` 的 9 个通用变量，与新变量无重名，回退值即实际生效值。浏览器比对：分别以改造前、改造后两份构建产物起静态服务，采集 15 个器物组件详情页在东方素宣与端砚黑漆下每个带内联样式元素与 SVG 色标的文字色、背景色、背景图、描边色、色标色、填充与阴影，30 组中 29 组逐行一致，余下 1 组差异仅为 React `useId` 生成的 SVG 渐变编号，与颜色无关；在根元素上覆盖 `--oriental-inlay-bronze-bg-1`、`--oriental-nacre-lacquer-1`、`--oriental-nacre-fg` 后，渐变首色、SVG 色标与 Tailwind 任意值文字色均随之改变，三种写法的覆盖都生效。文档：`P7-1` 收尾后在 `DESIGN_PRINCIPLES.md` 第三章补充器物材质变量命名约定、不写入 `tokens.css` 的原因、SVG 色标与 Tailwind 任意值写法及豁免边界，并更新基线已清零的说明 | `npm run lint` 零错误零警告；`npx tsc --noEmit` 无错误；`npm test` 通过（8 个文件 331 条，含 `P7-1` 新增写作检查用例）；`npm run test:a11y` 通过（128 个演示零严重违规）；`npm run writing:check` 零命中；`npm run registry:verify` 通过且基线为空；`npm run build` 通过（150 个静态页面，因本机开发服务器占用 `.next`，在仓库副本中执行）；`npm run mcp:smoke` 通过；反向验证：向 `cinnabar-seal` 注入裸色值后校验报错「基线允许 0 处」，恢复后通过且基线文件未被改动 | 本手册全部完成；阶段 7 改动已提交并推送（见下一条） |
| `2026-11-27` | `阶段 7 同步` | `[x]` | 推送前核查：变更共 53 个文件（`P7-1` 与 `P7-2` 共用 `ROADMAP.md`、`DESIGN_PRINCIPLES.md` 与生成文件，合并为一条提交），新增内容无密钥、令牌、私钥与本机绝对路径，`.claude/launch.json` 已还原为仅含开发服务器配置；远端为 `059deda`，可快进推送。提交 `c11f8bb` 并执行 `git push origin main`（`059deda..c11f8bb`），随后回填本条记录并以同步提交再次推送 | `git ls-remote origin refs/heads/main` 为 `c11f8bbfc3a9a5747adf677901ce1b276dfa1808`；32 项任务全部为 `[x]` | 本手册全部完成 |
| `2026-11-27` | `阶段 8 规划` | `[x]` | 完成实测对比 `beui.dev` 与全仓官网路由、加载链路、首屏文案及全站页面巡检，定位并归类跳转加载发黏（双层 `next/dynamic` 瀑布、文字闪屏、首屏未 `eager`、Hero SSR `opacity: 0`、`AnimatePresence mode="wait"` 阻塞、客户端 `<StaticRedirect>` 闪屏）、首屏胶囊错指单页（图表/音效硬指单组件、128 入口跳进 33 项动效目录）、首屏照抄失真（重复 GitHub 图标、标题偏离 128 组件与东方雅集定位、孤行 `Grok` 与 MCP 脱节）及全站漂移（错误编号 `O.04`、过时默认数 `52`/`17`、旧动效参数、双倍 `<title>` 后缀、未落地的私有鉴权与子域名宣称、`/pro` 与 `/pricing` 模块堆叠重复、四套预设与三档密度缺少直观入口）等问题，在第四章新增阶段 8 共 5 项任务卡片（`P8-1` 至 `P8-5`） | `node scripts/check-writing.mjs ROADMAP.md` 通过，规划文档写作规范零命中 | 按序启动 `P8-1`：重构预览加载链路、首屏可见性与切换过渡 |
| `2026-11-27` | `P8-1` | `[-]` | 启动阶段 8 首个任务 `P8-1`：准备移除 `CatalogPreview` 分区分发器双层 `next/dynamic` 瀑布，重写无文字闪屏的 `PreviewFallback` 与 `TemplateFallback`，为目录与展示墙首屏卡片启用 `LazyStage eager`，解除首页首屏 Hero 的 `<Reveal>` `opacity: 0` 初始隐藏，移除各处阻塞切换的 `AnimatePresence mode="wait"` 并补齐悬停/聚焦预热 | 开工登记完成，已盘点全部预览与路由页面源码 | 执行 `P8-1` 代码重构 |
| `2026-11-27` | `P8-1` | `[x]` | 预览与过渡重构：移除 `src/components/previews/catalog-preview.tsx` 第一层 `next/dynamic` 包装，改为静态引用 5 个轻量分区分发器同时保留全部 128 个单组件演示独立按需拆分；重写 `preview-fallback.tsx` 与 `template-renderer.tsx` 为安静无文字占位，消除 `"加载组件预览..."` / `"加载模板预览..."` 闪屏；在 `section-catalog-client.tsx`、`live-bento-wall.tsx`、`pro-bento-wall.tsx`、`templates/page.tsx` 为首屏可见卡片（前 4–6 张或首套模板）启用 `LazyStage eager`；解除首页 Hero 与紧邻展示墙的 `<Reveal>` `opacity: 0` 门禁；移除 `section-catalog-client.tsx`、`sidebar-nav.tsx`、`live-bento-wall.tsx`、`pro-bento-wall.tsx`、`component-detail-client.tsx`、`agent-bento.tsx`、`templates-showcase.tsx`、`value-props-split.tsx`、`delivery-preview.tsx` 的阻塞式 `AnimatePresence mode="wait"`；新增 `src/components/previews/preload-preview.ts`，在顶栏、首页胶囊、侧边栏与组件卡片悬停/聚焦时提前预热目标演示模块 | 全站共享首屏 JS 保持 `105 kB`，组件详情页由 `235 kB` 降至 `227 kB`，静态导出 HTML 首屏无 `opacity: 0` 遮挡与加载文字闪屏 | 衔接 `P8-2`：补齐聚合页与导航路由结构 |
| `2026-11-27` | `P8-2` | `[x]` | 路由与聚合页升级：将 `src/app/components/page.tsx` 从 `<StaticRedirect>` 升级为全量 128 组件总览页（`all-components-client.tsx`，支持 5 分区、Free/Pro 与关键词筛选），同步消除 `/blocks` 客户端中转闪屏；将首页 `HeroGithubPill`、「浏览组件」按钮与 `LiveBentoWall` 全部入口统一指向 `/components`；新增 `/charts` 图表聚合页（聚合 5 个可视化与指标组件及 8 色语义色板）与 `/sounds` 交互音效聚合页（覆盖 `lib/sound.ts` 全部 11 种实时合成音试听板、键盘 `1`–`9`/`0`/`-` 快捷键触发、`sound.json` CLI 安装与 6 个集成音效组件）；新增 `src/lib/pathname.ts` 统一去除尾斜杠比较，修复 `SiteHeader`、`SidebarNav`、`ProPromoPopup` 在静态托管下的高亮匹配，厘清顶栏「组件」下拉与一级导航的高亮边界，为 `SidebarNav` 补齐激活项自动滚动入视口；修正 `SectionCatalogClient` 存在 `NEW` 精选卡时的总数计数；更新 `sitemap.ts` 与 `/llms.txt` 路由清单 | 静态导出增至 `152` 个页面，`/components`、`/blocks`、`/charts`、`/sounds` 均零中转闪屏且全量通过构建与测试 | 衔接 `P8-3`：重构首屏文案与代理适配行 |
| `2026-11-27` | `P8-3` | `[x]` | 首屏与定位重构：重写 `hero-github-pill.tsx` 为单 GitHub 图标 + `{128} 组件` + `{4} 套整站模板`；重写首页 H1（「面向现代与东方界面的 React 组件库」，使用 `text-balance` 与 `whitespace-nowrap` 消除孤字断行）、右侧说明及 `layout.tsx`、`pro/layout.tsx`、`llms.txt` 全站简介，准确涵盖 Base UI、东方雅集、动效、业务区块、AI 代理、四套预设与原生 MCP；重构 `agent-brand-icons.tsx` 与 `agent-bento.tsx`，移除孤行 `Grok` 并对齐 `packages/mcp` 改为 `shadcn`、`Claude Code`、`Codex`、`Gemini`、`Cursor` 桌面端单行展示；在组件详情页 CLI 面板、`AgentBento` 与首页 FAQ 补齐免配置直链（`https://linyiui.cn/r/<slug>.json`）与 `@linyi-ui` 命名空间（附 `components.json` 配置）双模式切换 | `npm run writing:check` 零命中，首屏无重复图标、无孤字断行、桌面端代理行单行对齐 | 衔接 `P8-4`：清理全站文案漂移与交付口径 |
| `2026-11-27` | `P8-4` | `[x]` | 全站口径校准：修正 `agent-bento.tsx` 中 `cinnabar-seal` 编号 `O.04` → `E.04`；将 `pricing-matrix` 与 `comparison-and-cost.tsx` 默认数量更新为 `freeComponents = 87`、`uiProCount = 18` 并修正注释；`pro-promo-popup.tsx` 改用精确数量 `{proCount}`；更新 `value-props-split.tsx`、`delivery-preview.tsx`、`site-footer.tsx` 中的动效参数（`500/30/0.55`、`[0.16, 1, 0.3, 1]`）及四套主题预设、三档密度、`/llms-full.txt` 与 MCP 交付说明；修正 `style-compare.tsx` 第 17 行为「同心圆角与细描边按钮」；将 `templates.ts` 未部署子域名改为 `linyiui.cn/templates/*` 真实路径；清晰拆分 `/pro`（Pro 全景与整站模板预览）与 `/pricing`（定价矩阵、SKU 对比、工时估算、技术规格与 FAQ）；调整说明：按用户明确要求，不在面向真实用户的界面中暴露测试激活码或一键演示按钮，移除 `license-workbench.tsx`、`component-detail-client.tsx`、`app-provider.tsx` 与首页 FAQ 中的明文测试码与演示按钮，保留默认允许有效激活码激活的逻辑并清理未落地的私有网关、对公开票与路线图投票宣称 | 全仓检索无残留旧编号、旧动效参数、未部署子域名或公开测试激活码提示；`npm run writing:check`、`npm test`、`npm run build` 全部通过 | 衔接 `P8-5`：统一分类命名与补齐入口 |
| `2026-11-27` | `P8-5` | `[x]` | 命名、入口与元数据收口：在 `src/data/catalog.ts` 统一 5 大分区标准名（`基础原语`、`动效组件`、`东方雅集`、`AI 代理`、`业务区块`）与 `shortLabel`，全站同步至 `SiteHeader`、`SidebarNav`、`SiteFooter`、`LiveBentoWall`、`ProBentoWall`、首页胶囊与 `/llms.txt`；修复 `pricing/layout.tsx`、`templates/layout.tsx` 与 `pro/layout.tsx` 的 Metadata 标题避免与根模板叠出双倍 `— Linyi UI` 后缀；在 `SiteFooter` 与 `AgentBento` 补齐 `/llms-full.txt`、`/AGENTS.md`、`/r/registry-api.json` 与 `packages/mcp` 入口并清理页脚授权列无关组件链接；升级 `command-palette.tsx` 纳入全部 4 套模板、5 大分区、`/components`、`/charts`、`/sounds` 与密度切换，并将检索范围扩展至 `summary` 与 `code` 字段；在 `AppProvider` 与 `layout.tsx` 首帧脚本补齐 `data-density` 持久化，并在顶栏外观面板、目录右栏、移动端菜单/抽屉与页脚提供主题预设（东方素宣 / 中性极简）与信息密度（紧凑 / 标准 / 宽松）可见切换入口；清理 `pro-promo-popup.tsx`、`components-shell.tsx`、`comparison-and-cost.tsx`、`delivery-preview.tsx`、`component-detail-client.tsx` 残留裸色值 | `npm run writing:check`、`npm run lint`、`npx tsc --noEmit`、`npm test`、`npm run build`、`npm run mcp:smoke` 与导出 HTML 抽检全部通过 | 阶段 8 共 5 项全部完成，进入远端提交与上线同步 |
| `2026-11-27` | `阶段 8 同步` | `[x]` | 变更核查共 51 个文件（新增 7 个、修改 44 个），无密钥、凭据、本机绝对路径与临时产物混入；以提交 `3278868` 推送至 `origin/main`（`fba44ff..3278868`），触发 ESA Pages 按 `esa.jsonc` 执行 `npm ci && npm run build` 静态部署上线，随后回填本条远端同步记录 | `git push origin main` 成功（`fba44ff..3278868`）；37 项任务全部为 `[x]` | 本手册全部完成 |
| `2026-11-30` | `P7-3` | `[x]` | 读取 `P7-2`、`P8-1` 至 `P8-5` 的任务卡片与日志及提交 `ae96689`（文案、层级变量、移动端输入框、缓动曲线细修）与 `886314b`（移除 `.inset-well` 宣纸噪点叠层），提炼可复用做法。`DESIGN_PRINCIPLES.md`：第四章第 4 节补充分发器只保留单组件一层按需拆分；新增第 6 节「加载与切换体验」（首屏直接可见、占位安静、首批卡片直接挂载、站点级切换不等退出动画、悬停与聚焦预热、设置首帧生效、内框不叠混合模式噪点）；第三章写明跨组件浮层用 `z-[var(--z-*)]`、组件内局部叠放不受此限；第五章反模式表增加 7 行；第十章增加 5 条踩坑（同名全局变量让回退失效、批量改写等价证明、参数与数量漂移、水合后才应用设置导致闪变、尾斜杠路径比较）；新增第十一章「路由导航与内容口径」（入口名副其实、内容与实现一致、命名与元数据只定义一处）。`docs/通用规范.md` 同步去掉本库专属名称后的对应条目，并新增「导航与内容口径」一章与组件专属覆盖变量约定。MCP：新增 `content` 主题映射、枚举与用例。核对现状时发现组件内部仍有 19 处 `AnimatePresence mode="wait"` 用于文字与读数替换，属于合理用法，规则限定为站点级切换；`motion/dropdown-menu` 残留裸 `z-40`，改为 `z-[var(--z-popover)]`。按用户要求本次不纳入八字站内容 | `npm run writing:check` 通过（500 个文件零命中）；`npm test` 通过（8 个文件 331 条）；`npm run lint` 零错误；`npm run mcp:smoke` 通过；`npm run build` 通过（152 个静态页面）；`public/r/design-rules.json` 共 13 个主题 | 已提交并推送 |
| `2026-11-30` | `P7-3 同步` | `[x]` | 推送前核查：变更共 10 个文件，均为本次规范增补及其生成文件，无密钥、凭据、本机绝对路径与临时产物；远端与本地同为 `886314b`，可快进推送。提交 `2b7e43b` 并执行 `git push origin main`（`886314b..2b7e43b`），随后回填本条记录并以同步提交再次推送 | `git push origin main` 成功（`886314b..2b7e43b`）；38 项任务全部为 `[x]` | 本手册全部完成 |
| `2026-11-30` | `P9-1` | `[x]` | 首页展示墙去掉分类筛选、`New` 角标和切换时的整墙重挂，保留 10 个可操作组件并按真实尺寸铺开。前后对比滑块改为容器宽度位移，拖动中不逐帧提交状态。首页适配行不再滚动页面。分段控件、朱砂印的按下缩放收到 `0.975`。常见问题用短过渡展开，并避免答案被裁切。页脚改为品牌、链接与版权，去掉主题切换；新增隐私政策与退款页；授权档位重排，全量买断为一次 ¥1,199。 | 本地页面已拖动滑块、切换图表、翻书、落印、展开常见问题；定价页与隐私、退款页已打开核对；375 宽无横向溢出；`npx tsc --noEmit` 通过；演示冒烟与无障碍 257 条通过。完整 `npm run build` 由线上构建执行 | 随本次提交推送并触发 ESA Pages 部署 |
| `2026-11-30` | `文案与版式收口` | `[x]` | 按写作与设计规范检查全站：不再用「光学动效」概括整库，按钮改为直接动作并去掉多余箭头；Pro 页不再重复定价页的安装预览和激活码；图表、交互音效、模板各处用同一个名字，数量从数据源读取；免费档、数据表格名称和书架书脊改为中文；推广卡片去掉英文大写标签和重阴影。同步重新生成源码清单。 | 本地首页、Pro、定价已打开核对；1440 与 375 宽无页面级横向溢出；`npm run writing:check` 零命中；`npx tsc --noEmit` 通过。完整构建由线上执行 | 随本次提交推送并触发 ESA Pages 部署 |
| `2026-11-30` | `P10-1` | `[x]` | 按方案 2.1 把 28 个组件改为免费，`B.01` 与 `B.19` 改为 Pro。20 个区块补上场景分类和宽预览。免费 113、Pro 15，Pro 都在区块里。 | `npm run registry:verify` 通过；完整构建 154 个静态页 | 衔接 `P10-2` |
| `2026-11-30` | `P10-2` | `[x]` | 公开清单去掉 Pro 实现，完整文件只放在 `.pro-registry/`。详情页锁定时只显示签名和私有源配置。客户端不再内置激活码白名单。MCP 默认不返回 Pro 源码。 | `npm test` 333 条；`npm run mcp:smoke` 通过；抽查 `out/r` 的 Pro JSON 没有实现 | 衔接 `P10-3` |
| `2026-11-30` | `P10-3` | `[x]` | 定价收成三档，对比表和 `/llms.txt` 同步。密度说明改为组件级，并去掉根元素上清理密度的残留代码。动效分类名统一为动效组件。 | `npm run writing:check`、`npm run lint`、`npm test`、`npm run mcp:smoke`、副本中的 `npm run build` 均为退出码 0 | 衔接 `P11-1`：区块全宽舞台 |
| `2026-11-30` | `P11-1` | `[-]` | 开始把区块页从小卡片改成单列全宽舞台，并补独立预览页。预览宽度改为 240 / 460 / 960 三档。 | 开工，待页面与构建验收 | 写完舞台后做 `P11-2`：收紧顶栏、首页和定价页 |
| `2026-11-30` | `P11-1` | `[x]` | 区块页改成场景筛选、左侧目录和单列全宽舞台。预览放在独立页面里，外层切换桌面、平板 768 和手机 390。明暗、预设和重播通过消息同步，高度报回外层，避免两层滚动条。目录卡片仍按 240 / 460 / 960 缩小。 | 1440 宽下双栏定价左右并排；768 与 390 的预览宽度与视口一致；375 至 1920 无横向溢出；副本 `npm run build` 退出码 0 | 衔接 `P11-2` |
| `2026-11-30` | `P11-2` | `[x]` | 顶栏收成组件下拉、区块与整页、模板、定价。首页加入 4 个区块切换和 4 套模板横览，常见问题只留安装和使用。定价页去掉工时估算和重复说明，收成 5 块。区块详情加了全屏预览。模板详情补了包含内容、目录和接入步骤。 | 首页标题不透明度为 1，累计布局偏移为 0；`npm run writing:check`、`npm run lint`、`npm test` 334 条、`npm run test:a11y` 128 条、副本 `npm run build` 均为退出码 0 | 衔接 `P12-1`：免费打底组件第一批 |
| `2026-12-01` | `P12-1` | `[-]` | 开始新增 `U.35`–`U.39` 五个基础原语：手势底部抽屉、多列导航菜单、层级目录树、可调分栏容器、密码强度输入。 | 开工，待测试与构建验收 | 写完三件套、预览与用例后做 `P12-2` |
| `2026-12-01` | `P12-1` | `[x]` | 新增 `src/registry/ui/{drawer,navigation-menu,tree-view,resizable-panels,password-input}` 三件套。抽屉基于 Base UI Dialog：进出场用 CSS `translate`，档位与拖拽用 `MotionValue` 写 `transform`，两者互不覆盖；`snapPoints` 与 `snapPoint` 可受控，把手可点击或用上下方向键切档，从最低档再下拉超过其高度的 35% 或下拉速度够快时关闭，低档位时正文与操作栏按可见高度排版，不会被挤出屏幕。导航菜单基于 Base UI NavigationMenu，相邻项共用一个浮层，面板宽高只在切换时过渡一次。目录树按树形语义输出层级、序号与展开状态，支持方向键、Home/End 与首字母跳转，展开与选中都可受控。分栏容器拖动时直接改面板 `flex-grow`，松手才写回状态并回调 `onLayout`，分隔条为 `role=separator`，支持方向键步进、Home/End、双击与回车复位。密码框按规则数组算四档强度，强度条只改 `scaleX`，强度文字放在 `aria-live` 区域。同步修改 `ui-previews.tsx`、`preload-preview.ts`、`packages/mcp/src/server.mjs` 场景同义词（导航、目录、分栏、密码等）、`README.md` 与 `tests/README.md` 的数量；在 `tests/ui/{overlays,navigation-display,form-controls}.test.tsx` 新增 10 条用例。处理问题：开发服务器首次加载时控制台留有一条 `site-header.tsx` 语法错误，核对当前编译产物可以正常解析，是构建产物残留，与本次改动无关。 | `npm run writing:check` 零命中；`npm run registry:verify` 通过（133 个组件）；`npm run lint` 零错误零警告；`npm test` 354 条通过；`npm run test:a11y` 133 条通过；`npm run mcp:smoke` 通过；`npm run build` 退出码 0（179 个静态页）；浏览器中实测抽屉拖到高档与下拉关闭、目录树键盘、分栏拖拽卡在约束值、导航菜单方向键切换、密码强度变化，375 宽下 5 个详情页无横向溢出 | 衔接 `P12-2`：格式化输入、星级评分、复制密钥条、调色面板、提及输入框 |
| `2026-12-01` | `P12-2` | `[-]` | 开始新增 `U.40`–`U.44` 五个基础原语：格式化输入、星级评分、复制密钥条、调色面板、提及输入框。 | 开工，待测试与构建验收 | 写完三件套、预览与用例后做 `P12-3` |
| `2026-12-01` | `P12-2` | `[x]` | 新增 `src/registry/ui/{formatted-input,rating,copy-field,color-picker,mention-input}` 三件套。格式化输入支持手机号 3-4-4、金额千分位与两位小数、卡号四位一组，区号与币种用原生下拉，回调原始值与展示值，光标按有效字符数恢复，退格遇到分隔符时删掉前一位数字。星级评分整体为 `role=slider`，半星用两层图标加 `clipPath` 裁切，方向键、数字键、Home/End 可改分，改分播放轻触音效。复制密钥条支持脱敏切换、命令前缀与三种表面，复制结果写入 `status` 区域并在卸载时清理定时器；剪贴板被拒时退回 textarea 复制。调色面板分为 `ColorPickerPanel` 与浮层版 `ColorPicker`，画板、色相、透明度均为 `role=slider`，拖拽时只更新 `MotionValue` 与 CSS 变量，松手才写回状态；HEX、RGB、OKLCH 互转，首帧通过内联变量带上颜色。提及输入框基于 Base UI Popover，以文本框为锚点且不抢焦点，`aria-activedescendant` 指向当前候选，支持多个触发符，组字中的回车（`isComposing` 或 keyCode 229）既不选中也不提交。同步 `ui-previews.tsx`、`preload-preview.ts`、MCP 场景词（评分、取色、密钥、提及、手机号、金额等），`tests/ui/form-controls.test.tsx` 新增 11 条用例。处理问题：另一会话已写过一条 `P12-2` 开工记录，删除了本会话重复写入的那条；复制密钥条的 `prefix` 与原生属性类型冲突，改为从原生属性中排除；开发服务器占用 `.next`，构建改在副本中执行。 | `npm run writing:check` 零命中；`npm run registry:verify` 通过（138 个组件）；`npx tsc --noEmit` 无错误；`npm run lint` 零错误零警告；`npm test` 374 条通过；`npm run test:a11y` 138 条通过；`npm run mcp:smoke` 通过；副本中 `npm run build` 退出码 0；浏览器中实测调色画板拖拽与回调、提及候选弹出位置 | 衔接 `P12-3`：文本与滚动动效原语 |
| `2026-12-01` | `P12-3` | `[-]` | 开始新增 `M.34`–`M.41`：扫光文字、字符解码、词组轮换、滚动逐词显色、无缝跑马灯、阅读进度条、吸顶滚动联动、共享变形弹层。 | 开工，待测试与构建验收 | 写完后做 `P12-4` |
| `2026-12-01` | `P12-3` | `[x]` | 新增 `src/registry/motion/{text-shimmer,text-scramble,word-rotate,scroll-text-reveal,marquee,scroll-progress,sticky-scroll-reveal,morphing-dialog}` 三件套。在 `src/styles/primitives.css` 增加 `linyi-text-shimmer`、`linyi-marquee-x/y`、`linyi-border-beam` 关键帧与同名类，并写好减弱动效降级；`scripts/build-registry.ts` 识别这三个类名，自动补 `linyi-theme` 依赖。扫光文字只平移背景位置；字符解码在 requestAnimationFrame 里直接写 `textContent`，用例确认解码过程中 React 不重渲染；词组轮换把全部词叠在同一格里撑出宽度，离开视口暂停；滚动逐词显色按字（中文）或按词（其他文字）拆分，进度映射到 opacity；跑马灯按内容尺寸与速度换算时长，复制组对读屏隐藏；阅读进度条用 `SPRING_PROGRESS` 平滑后写 `scaleX`；吸顶滚动联动用容器查询切换单列与双栏，只在跨过分段时更新状态；共享变形弹层用 `layoutId` 把卡片变形为居中对话框，带焦点循环、Esc 关闭与焦点归还。同步 `motion-previews.tsx`、`preload-preview.ts` 与 MCP 场景词（跑马灯、滚动、文字、阅读进度等）。处理问题：用例里用假计时器替换 `requestAnimationFrame` 会让 motion 的帧循环停住，改为只模拟定时器；jsdom 无法完成共享 `layoutId` 的退出过渡，弹层用例改为检查关闭状态与焦点归还，卸载在浏览器中确认；显色演示初始就越过起点，加高上方留白；新组件详情页一开始显示未找到，补跑 `npm run registry:build` 后正常。 | `npm run writing:check` 零命中；`npm run registry:verify` 通过（146 个组件）；`npx tsc --noEmit` 无错误；`npm run lint` 零错误零警告；`npm test` 399 条通过；`npm run test:a11y` 146 条通过；`npm run mcp:smoke` 通过；副本中 `npm run build` 退出码 0；浏览器中确认弹层打开、Esc 关闭后卸载且焦点回到卡片，逐词显色随滚动从 0.44 提到 1，吸顶面板随滚动切到第三段 | 衔接 `P12-4`：光效容器、交互控件与转化漏斗图 |
| `2026-12-01` | `P12-4` | `[-]` | 开始新增 `M.42`–`M.49`：边界追光卡片、边框流光轨、磁吸交互容器、设备展示样机、动态事件队列、花瓣展开菜单、拖拽任务看板、交互转化漏斗图，并把漏斗图加入图表集合。 | 开工，待测试与构建验收 | 写完后做 `P12-5` |
| `2026-12-01` | `P12-4` | `[x]` | 新增 `src/registry/motion/{spotlight-card,border-beam,magnetic-button,device-mockup,animated-list,bloom-menu,kanban-board,funnel-chart}` 三件套。追光卡片在指针移动时只写 `--mx`、`--my`，边框层用 mask 的 exclude 合成只露出 1px，用例确认移动指针时不重渲染、触屏不响应。边框流光沿 `offset-path` 的圆角矩形绕行，只改 `offset-distance`，减弱动效时隐藏。磁吸容器用两个 `useSpring`（`SPRING_SNAPPY`）驱动位移，最大 8px。设备样机有浏览器、手机、终端三种外框，全部用语义色。动态事件队列数据受控，新条目从顶部压入，另提供 `useAnimatedListStepper` 做演示步进。花瓣菜单按角度区间排布，错峰展开，收起时整组 `inert`，方向键、Home/End、Esc 都可用。看板支持鼠标拖放、卡片上的左右按钮与 Alt+方向键三种移动方式，`applyKanbanMove` 单独导出，每次移动写入 status 区域。漏斗图为零依赖 SVG，宽度按数值比例，右侧每步是按钮，聚焦时显示较上一步与累计转化率。`src/data/catalog.ts` 的 `CHART_COLLECTION` 加入 `funnel-chart`；同步 `motion-previews.tsx`、`preload-preview.ts` 与 MCP 场景词（漏斗、转化、样机、光效、磁吸、拖拽、动态等）。处理问题：边框流光原用 padding-box 与 border-box 求交的遮罩写法不够确定，改为与追光卡片一致的 exclude 合成；手机样机屏幕原为可滚动，会触发无障碍的可滚动区域检查，改为不滚动；看板卡片与根节点补齐 listitem 与 group 角色，避免在无角色元素上使用 aria-label。 | `npm run writing:check` 零命中；`npm run registry:verify` 通过（154 个组件）；`npx tsc --noEmit` 无错误；`npm run lint` 零错误零警告；`npm test` 426 条通过；`npm run test:a11y` 154 条通过；`npm run mcp:smoke` 通过；副本中 `npm run build` 退出码 0；浏览器中确认流光沿边框移动、漏斗图各层比例与转化率、看板三列与卡片渲染、`/charts` 出现漏斗图 | 衔接 `P12-5`：AI 代理打底原语与东方雅集免费原子件 |
| `2026-12-01` | `P12-5` | `[-]` | 开始新增 `A.20`–`A.25`：上下文用量表、流式思考折叠条、工具调用瀑布流、消息分支切换、快捷指令卡片、MCP 服务状态卡；以及 `E.23`–`E.26`：卷轴展开容器、宣纸印款分割线、竖排题跋卡、绢本装裱画框。 | 开工，待测试与构建验收 | 写完后做阶段 12 收口 |
| `2026-12-01` | `P12-5` | `[x]` | 新增 `src/registry/agents/{token-usage-meter,chain-of-thought,tool-call-timeline,branch-switcher,prompt-suggestions,mcp-server-card}` 与 `src/registry/oriental/{scroll-roller,xuan-divider,vertical-colophon,gongbi-frame}` 三件套。用量表为 `role=meter`，条形按累计占比叠层 `scaleX`，环形只改 `strokeDashoffset`，超过 70% 与 90% 换警示色与危险色。思考折叠条按 idle、streaming、done、error 四态自动展开或收起，流式计时每 100ms 直接改写文字。瀑布流按相对耗时排布，条形用 `clipPath` 裁出区间并保留圆角，展开后并排显示输入输出。分支切换默认停在最新版本，组内方向键切换，切换结果通过 aria-live 播报。快捷指令卡片用容器查询切换列数，点击回传完整提示词。MCP 状态卡有四种连接状态、可折叠工具清单、重连与配置复制，演示配置使用真实包名 `@linyi-ui/mcp`。卷轴画心用 `clipPath` 从中缝展开，木轴只做 x 位移；分割线支持朱文与白文印款和三种墨线；题跋卡按自身宽度在竖排与横排之间切换，也可手动切换；装裱画框按立轴、册页、横披比例留出绫边。新增 `tests/oriental/atoms.test.tsx`，并在 `tests/agents-blocks/core.test.tsx` 追加 6 组用例；同步 `agent-previews.tsx`、`oriental-previews.tsx`、`preload-preview.ts`、MCP 场景词（用量、思考、工具调用、分支、卷轴、题跋、装裱等）、`README.md` 与 `tests/README.md`。另把阶段 12 演示中的安装命令统一为真实命名空间 `@linyi-ui/`。处理问题：题跋卡在详情页里宽度刚好不足 `@md`，自动模式显示为横排，把门槛降到 `@sm`；深色预设下分割线墨线几乎看不见，默认墨色改为回退到主题的次要文字色；竖排正文和工具调用的输入输出块可滚动，补上键盘焦点。阶段收口：在 375 与 768 两档宽度下逐页检查阶段 12 全部 36 个详情页及 `/charts`、`/components`，共 56 次加载均无横向溢出且无未找到页面；在端砚黑漆与中性深色预设下抽查状态卡、扫光文字、分割线、装裱画框、漏斗图与用量表显示正常，检查后已把浏览器恢复为浅色与东方素宣。 | `npm run writing:check` 零命中；`npm run registry:verify` 通过（164 个组件）；`npx tsc --noEmit` 无错误；`npm run lint` 零错误零警告；`npm test` 457 条通过；`npm run test:a11y` 164 条通过；`npm run mcp:smoke` 通过；最终副本 `npm run build` 退出码 0（204 个页面）；`out/r` 中 15 个 Pro 条目均无源码，新增免费组件带完整源码 | 阶段 12 完成，衔接 `P13-1`：营销动效区块 |
| `2026-12-01` | `P13-1` | `[-]` | 开工：按 `docs/品类扩充与UI方案.md` 5.1 节在 `src/registry/blocks/` 下新增 `hero-showcase-scroll`、`hero-interactive-terminal`、`logo-marquee-wall`、`feature-scroll-story`、`comparison-table-block`、`cta-ambient-banner`、`site-footer-matrix` 七个 Pro 营销区块（`B.21`–`B.27`），复用阶段 12 的样机、跑马灯、吸顶联动与流光轨；区块预览在 iframe 内按内容撑高且页面不滚动，两个滚动驱动的区块在演示中自带滚动容器 | 进行中 | 完成七个区块后同步预览注册、预热映射、MCP 场景词与测试 |
| `2026-12-01` | `P13-1` | `[x]` | 新增 `src/registry/blocks/{hero-showcase-scroll,hero-interactive-terminal,logo-marquee-wall,feature-scroll-story,comparison-table-block,cta-ambient-banner,site-footer-matrix}` 三件套，全部 `tier: "pro"`、`blockCategory: "marketing"`、`stageWidth: "wide"`。视差首屏用 `useScroll` + `useTransform` 只驱动样机的俯仰、缩放与下沉；命令行首屏按间隔逐条点亮命令，点击某步停止自动播放，每条命令可复制并播报结果，演示命令与站内安装写法一致；标识墙两轨反向滚动，数量不少于 6 个时自动分轨；叙事节组合 `sticky-scroll-reveal`，顶部章节导航点击后滚到容器中部；对比表宽屏吸顶分组并标出与左侧方案不同的格子，“只看差异”可受控，窄屏切换为单方案聚焦并逐行标注变化；转化横幅提供宣纸与曜石两种表面，追光与流光可单独关闭；页脚含品牌区、四列链接、订阅表单、服务状态点、合规与社交链接，底部留安全区。同步 `block-previews.tsx`（横幅接入表面与光效参数）、`preload-preview.ts`、MCP 场景词（首屏、落地页、终端、页脚、订阅、对比、方案、横幅等）、`README.md` 与 `tests/README.md`。处理问题：终端组件的 `onCopy` 与原生剪贴板事件同名，改为从继承属性中排除；页脚 `brand` 写成内联对象类型时属性契约生成的最小示例无法通过类型检查，抽成 `FooterBrand` 接口后 171 个全部通过；终端演示原先写了未发布到 npm 的 MCP 包名，改为站内使用的本地路径写法；横幅演示原先写了与站内授权不一致的购买说法，改为虚构产品的试用文案。浏览器检查：在构建副本的静态产物上逐个打开 7 个独立预览，抽查东方素宣、端砚黑漆、中性浅色、中性深色四套组合，订阅表单的格式错误与提交成功都正常；375 与 768 两档宽度共 14 次加载均无横向溢出。 | `npm run writing:check` 零命中；`npm run registry:verify` 通过（171 个组件）；`npx tsc --noEmit` 无错误；`npm run lint` 零错误零警告；`npm test` 483 条通过；`npm run test:a11y` 171 条通过；`npm run mcp:smoke` 通过；副本 `npm run build` 退出码 0（224 个页面），两条 CSS 优化警告来自 `ROADMAP.md` 中被扫描到的示例类名，与本次改动无关 | 衔接 `P13-2`：SaaS 应用与控制台区块 |
