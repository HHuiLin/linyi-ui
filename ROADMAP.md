# Linyi UI 分阶段演进与落地执行手册

> 这是迭代的唯一执行真源。开工只读「一、当前执行指针」和「四、未完成的任务」里的第一张未完成卡片。
> 做过的阶段从 [历程目录](docs/历程/README.md) 进入。任务卡写明要对照旧实现时再打开归档。
> 做完按 [回填说明](docs/规范/09-回填.md) 回填。没回填，任务就不算做完。

---

## 一、当前执行指针（代理首读区）

| 字段 | 当前值 |
| --- | --- |
| **当前阶段** | 阶段 19 |
| **下一待执行任务** | `P19-4` 对照参照并收口阶段 19 |
| **总进度** | `77 / 95` 项已完成（阶段 0 至阶段 18 已完成，阶段 19 已完成 3 / 4；还剩 18 项） |
| **基线提交记录** | 阶段 10 已把免费与 Pro 边界改完，公开清单不再带 Pro 实现 |
| **当前组件总数** | `232`（基础原语 `ui: 51 [U.01–U.51]` / 动效组件 `motion: 86 [M.01–M.86]` / 东方雅集 `oriental: 26 [E.01–E.26]` / AI 代理 `agents: 27 [A.01–A.27]` / 业务区块 `blocks: 42 [B.01–B.42]`；其中免费 `195`、Pro `37`，Pro 全部在区块） |
| **最后同步日期** | `2026-12-03` |

标记：`[ ]` 未开始，`[-]` 进行中，`[x]` 已完成，`[!]` 已阻塞。开始改代码前先标成 `[-]`。回填步骤见 [回填说明](docs/规范/09-回填.md)。

---

## 二、怎么读

开工只读上面的执行指针，和下面第一张未完成的任务卡。进度表里的阶段名可以点开，里面是该阶段已经做过的任务卡和过程记录。

---

## 三、阶段进度总览

| 阶段 | 主题 | 核心目标 | 进度 | 状态 |
| --- | --- | --- | :---: | :---: |
| [阶段 0](docs/历程/阶段-0.md) | 漂移止血与依赖对齐 | 统一文档、提示词与组件数量，补齐源码清单对主题样式的显式依赖 | `3 / 3` | `[x]` |
| [阶段 1](docs/历程/阶段-1.md) | 长期可扩展样式架构 | 拆分 `globals.css`，解耦中性语义底座与东方预设，补齐密度与图表色板 | `5 / 5` | `[x]` |
| [阶段 2](docs/历程/阶段-2.md) | 补齐基础交互原语 | 基于 `@base-ui/react` 将 `ui` 目录从 10 个扩充至 26 个以上生产级基础原语 | `6 / 6` | `[x]` |
| [阶段 3](docs/历程/阶段-3.md) | 业务复合组件与可视化 | 补齐中后台与智能体刚需：搜索选择、日期选择、数据表格、全局通知、图表与文档渲染 | `5 / 5` | `[x]` |
| [阶段 4](docs/历程/阶段-4.md) | 存量生产化、多端适配与性能加固 | 解除演示写死耦合，补齐无障碍与键盘导航，完成手机/平板/电脑宽窄屏适配与全站性能优化 | `6 / 6` | `[x]` |
| [阶段 5](docs/历程/阶段-5.md) | 代理接入与工程化防线 | 落地原生 MCP 服务、增强 `llms.txt` 接口契约、建立自动化测试与无障碍校验 | `3 / 3` | `[x]` |
| [阶段 6](docs/历程/阶段-6.md) | 终检验收与仓库同步 | 全量复核所有阶段验收标准，执行端到端构建与测试，整理提交并同步推送至 GitHub 仓库 | `2 / 2` | `[x]` |
| [阶段 7](docs/历程/阶段-7.md) | 规范整合与跨项目复用 | 把阶段 0 至阶段 6 沉淀的做法与写作规范并入设计规范，导出跨项目通用版，并把写作词表接入构建；清偿 `oriental/` 材质裸色值基线；增补阶段 8 与后续修复沉淀的规范 | `3 / 3` | `[x]` |
| [阶段 8](docs/历程/阶段-8.md) | 官网路由架构、加载体验与全站口径校准 | 对照 `beui.dev` 解决跳转卡顿、双层动态加载闪烁、分类胶囊错指单页、首屏文案照抄失真与全站过时数字/重复页面问题 | `5 / 5` | `[x]` |
| [阶段 9](docs/历程/阶段-9.md) | 首页真实可操作与微交互收口 | 去掉首页上只模仿参考站、切换时整墙重挂的筛选，让卡片里的组件按真实尺寸可操作，并收紧滑块与按压反馈 | `1 / 1` | `[x]` |
| [阶段 10](docs/历程/阶段-10.md) | 源码门禁、分层重划与全站口径收口 | 免费与 Pro 边界重划，公开清单去掉 Pro 实现，定价收成三档，密度改为组件级 | `3 / 3` | `[x]` |
| [阶段 11](docs/历程/阶段-11.md) | 区块全宽舞台与官网 UI 升级 | 区块页改为单列全宽舞台，首页补区块实景与模板横览，定价页收成 5 块 | `2 / 2` | `[x]` |
| [阶段 12](docs/历程/阶段-12.md) | 免费打底组件扩充 | 新增 36 个免费组件：基础原语 10、动效 16、AI 代理 6、东方雅集 4 | `5 / 5` | `[x]` |
| [阶段 13](docs/历程/阶段-13.md) | Pro 动效区块与完整单页 | 新增 22 个 Pro 区块和 6 套完整单页 | `4 / 4` | `[x]` |
| [阶段 14](docs/历程/阶段-14.md) | 整站模板与终检验收 | 新增 4 套整站模板，并做全阶段终检 | `3 / 3` | `[x]` |
| [阶段 15](docs/历程/阶段-15.md) | 参照源码与状态表达 | 按 shadcn 与 beui 的源码扩大参照范围，先补已有控件的交互表达，再按组补新组件 | `6 / 6` | `[x]` |
| [阶段 16](docs/历程/阶段-16.md) | 媒体与舞台 | 按 [参照重写方案](docs/参照重写方案.md) 拆解并重写灯箱、二维码、圆柱轮播等 7 项免费组件 | `4 / 4` | `[x]` |
| [阶段 17](docs/历程/阶段-17.md) | 变形与手势 | 按 [参照重写方案](docs/参照重写方案.md) 拆解并重写换态按钮、弹跳导航、滑动操作列表等 8 项免费动效 | `4 / 4` | `[x]` |
| [阶段 18](docs/历程/阶段-18.md) | 动效底座与站点表达 | 动效配方与触控工具对齐 beUI，修触屏误触，首页随更新变，重做详情页代码面板 | `4 / 4` | `[x]` |
| 阶段 19 | 微交互 | 重写点赞、收藏、投票、礼花等 16 个图标动作 | `3 / 4` | `[-]` |
| 阶段 20 | 图表 | 重写折线、桑基、K 线、订单簿等 13 项免费图表 | `0 / 4` | `[ ]` |
| 阶段 21 | AI 代理与音效 | 新增 3 项代理组件，音效补到 40 个左右 | `0 / 4` | `[ ]` |
| 阶段 22 | 交互区块 | 新增搜索面板、反馈、预测市场、钱包、兑换等 10 个免费区块 | `0 / 4` | `[ ]` |
| 阶段 23 | 存量复查与收口 | 全库按动效配方分四批复查，含原 12 处补表达，全量终检并更新全站数字 | `0 / 5` | `[ ]` |

---

## 四、未完成的任务

从第一张 `[ ]` 卡片做起。清单、分层和拆解流程见 [参照重写方案](docs/参照重写方案.md)。

阶段 19 起每个阶段的验收都另加三条，卡片里不再重复写：新组件用 `@/lib/motion` 的进出配方和 `@/lib/touch`，组件里不手写进出初值和弹簧参数；和 beUI 演示并排录屏对照，手感不输参照；手机尺寸下竖向滑过组件不触发。

### 阶段 19：微交互

- [x] **`P19-1` 拆解阶段 19 的参照组件**
  - **执行内容**：按 [参照重写方案](docs/参照重写方案.md) 第一章，读 beUI 组件页、演示和原始源码，为 方案第二章阶段 19 表里的 16 个图标动作 各写一张行为卡。标出每项是新增、补表达还是合并；定中文名。
  - **涉及文件**：`docs/参照拆解/阶段-19.md`
  - **验收标准**：每项一张行为卡，「共同规则」「本库改动」两栏都有内容，行为卡里没有贴参照源码；`node scripts/check-writing.mjs docs/参照拆解/阶段-19.md` 零命中。
  - **完成记录**：`2026-12-03` 完成，产出 [阶段-19.md](docs/参照拆解/阶段-19.md)（16 张微交互行为卡，全部为 `motion` 分区新增，中文名全库唯一，校准 `cart-button`、`delete-button`、`status-icon`、`message-status` 四项形态）。

- [x] **`P19-2` 重写 `like-button`、`bookmark-button`、`upvote-button`、`follow-button`、`cart-button`、`delete-button`、`refresh-button`、`share-button`**
  - **执行内容**：只看行为卡和本库规范实现，不打开参照源码。补三件套、预览、测试和 MCP 场景词。图标做完动作后回到静止，可以再点一次。
  - **涉及文件**：`src/registry/motion/` 下对应目录、`src/components/previews/motion-previews.tsx`、`tests/`
  - **验收标准**：键盘可用，减弱动效有回退；`npm run registry:verify`、`npm test`、`npm run test:a11y` 通过；本地预览逐个走一遍。
  - **完成记录**：`2026-12-03` 完成，新增 `M.71–M.78` 共 8 项免费微交互组件三件套（均接入 `@/lib/motion` 配方、`@/lib/touch` 点按守卫与悬停判定、语义变量与可选 `@/lib/sound`），完成 `motion-previews.tsx`、`preload-preview.ts`、MCP 场景词、`tests/motion/micro-actions-19.test.tsx` 与本地预览逐项交互走查。

- [x] **`P19-3` 重写 `mute-toggle`、`lock-toggle`、`status-icon`、`message-status`、`reaction-picker`、`poll-vote`、`confetti-burst`、`click-burst`**
  - **执行内容**：只看行为卡和本库规范实现，不打开参照源码。补三件套、预览、测试和 MCP 场景词。图标做完动作后回到静止，可以再点一次。
  - **涉及文件**：`src/registry/motion/` 下对应目录、`src/components/previews/motion-previews.tsx`、`tests/`
  - **验收标准**：键盘可用，减弱动效有回退；`npm run registry:verify`、`npm test`、`npm run test:a11y` 通过；本地预览逐个走一遍。
  - **完成记录**：`2026-12-03` 完成，新增 `M.79–M.86` 共 8 项免费微交互组件三件套（全部接入 `@/lib/motion` 配方、`@/lib/touch` 点按守卫与悬停判定、语义变量与可选 `@/lib/sound`），完成 `motion-previews.tsx`、`preload-preview.ts`、MCP 场景词、`tests/motion/micro-actions-19-part2.test.tsx` 与本地预览逐项交互走查，并修复 `poll-vote` 中 `<legend>` 骑压顶边框的排版细节。

- [-] **`P19-4` 对照参照并收口阶段 19**
  - **执行内容**：本库预览和参照演示并排看，核对行为卡的共同规则和本库改动，结果写进日志。跑全套命令，回填，归档到 `docs/历程/阶段-19.md`。
  - **涉及文件**：`ROADMAP.md`、`docs/历程/阶段-19.md`
  - **验收标准**：`npm run writing:check`、`npm run registry:verify`、`npm run lint`、`npm test`、`npm run test:a11y`、`npm run build` 退出码都为 0；四处回填完成。

### 阶段 20：图表

- [ ] **`P20-1` 拆解阶段 20 的参照组件**
  - **执行内容**：按 [参照重写方案](docs/参照重写方案.md) 第一章，读 beUI 组件页、演示和原始源码，为 方案第二章阶段 20 表里的 13 个图表 各写一张行为卡。标出每项是新增、补表达还是合并；定中文名。
  - **涉及文件**：`docs/参照拆解/阶段-20.md`
  - **验收标准**：每项一张行为卡，「共同规则」「本库改动」两栏都有内容，行为卡里没有贴参照源码；`node scripts/check-writing.mjs docs/参照拆解/阶段-20.md` 零命中。

- [ ] **`P20-2` 重写 `line-chart`、`sankey-chart`、`treemap-chart`、`heat-calendar`、`returns-calendar`、`bump-chart`、`composition-chart`**
  - **执行内容**：只看行为卡和本库规范实现，不打开参照源码。补三件套、预览、测试和 MCP 场景词。读 `--chart-1..8`，加入 `CHART_COLLECTION.refs`；交易类演示用虚构数据。
  - **涉及文件**：`src/registry/motion/` 下对应目录、`src/data/catalog.ts`、`src/components/previews/motion-previews.tsx`、`tests/`
  - **验收标准**：键盘可用，减弱动效有回退；`npm run registry:verify`、`npm test`、`npm run test:a11y` 通过；本地预览逐个走一遍。

- [ ] **`P20-3` 重写 `uptime-bar`、`candlestick-chart`、`order-book`、`depth-heatmap`、`volume-profile`、`target-fan-chart`**
  - **执行内容**：只看行为卡和本库规范实现，不打开参照源码。补三件套、预览、测试和 MCP 场景词。读 `--chart-1..8`，加入 `CHART_COLLECTION.refs`；交易类演示用虚构数据。
  - **涉及文件**：`src/registry/motion/` 下对应目录、`src/data/catalog.ts`、`src/components/previews/motion-previews.tsx`、`tests/`
  - **验收标准**：键盘可用，减弱动效有回退；`npm run registry:verify`、`npm test`、`npm run test:a11y` 通过；本地预览逐个走一遍。

- [ ] **`P20-4` 对照参照并收口阶段 20**
  - **执行内容**：本库预览和参照演示并排看，核对行为卡的共同规则和本库改动，结果写进日志。跑全套命令，回填，归档到 `docs/历程/阶段-20.md`。
  - **涉及文件**：`ROADMAP.md`、`docs/历程/阶段-20.md`
  - **验收标准**：`npm run writing:check`、`npm run registry:verify`、`npm run lint`、`npm test`、`npm run test:a11y`、`npm run build` 退出码都为 0；四处回填完成。

### 阶段 21：AI 代理与音效

- [ ] **`P21-1` 拆解阶段 21 的参照组件**
  - **执行内容**：按 [参照重写方案](docs/参照重写方案.md) 第一章，读 beUI 组件页、演示和原始源码，为 `agent-wait-states`、`assistant-sidebar`、`image-generation`，以及方案里列出的音效用途 各写一张行为卡。标出每项是新增、补表达还是合并；定中文名。
  - **涉及文件**：`docs/参照拆解/阶段-21.md`
  - **验收标准**：每项一张行为卡，「共同规则」「本库改动」两栏都有内容，行为卡里没有贴参照源码；`node scripts/check-writing.mjs docs/参照拆解/阶段-21.md` 零命中。

- [ ] **`P21-2` 重写 `agent-wait-states`、`assistant-sidebar`、`image-generation`**
  - **执行内容**：只看行为卡和本库规范实现，不打开参照源码。补三件套、预览、测试和 MCP 场景词。
  - **涉及文件**：`src/registry/agents/` 下对应目录、`src/components/previews/agents-previews.tsx`、`tests/`
  - **验收标准**：键盘可用，减弱动效有回退；`npm run registry:verify`、`npm test`、`npm run test:a11y` 通过；本地预览逐个走一遍。

- [ ] **`P21-3` 重写 音效约 30 个**
  - **执行内容**：只看行为卡和本库规范实现，不打开参照源码。补三件套、预览、测试和 MCP 场景词。
  - **涉及文件**：`src/lib/sound.ts`、`src/app/sounds/sounds-client.tsx`、`tests/`
  - **验收标准**：键盘可用，减弱动效有回退；`npm run registry:verify`、`npm test`、`npm run test:a11y` 通过；本地预览逐个走一遍。

- [ ] **`P21-4` 对照参照并收口阶段 21**
  - **执行内容**：本库预览和参照演示并排看，核对行为卡的共同规则和本库改动，结果写进日志。跑全套命令，回填，归档到 `docs/历程/阶段-21.md`。
  - **涉及文件**：`ROADMAP.md`、`docs/历程/阶段-21.md`
  - **验收标准**：`npm run writing:check`、`npm run registry:verify`、`npm run lint`、`npm test`、`npm run test:a11y`、`npm run build` 退出码都为 0；四处回填完成。

### 阶段 22：交互区块

- [ ] **`P22-1` 拆解阶段 22 的参照组件**
  - **执行内容**：按 [参照重写方案](docs/参照重写方案.md) 第一章，读 beUI 组件页、演示和原始源码，为 方案第二章阶段 22 表里的 10 个区块 各写一张行为卡。标出每项是新增、补表达还是合并；定中文名。
  - **涉及文件**：`docs/参照拆解/阶段-22.md`
  - **验收标准**：每项一张行为卡，「共同规则」「本库改动」两栏都有内容，行为卡里没有贴参照源码；`node scripts/check-writing.mjs docs/参照拆解/阶段-22.md` 零命中。

- [ ] **`P22-2` 重写 `morphing-search`、`card-folder`、`feedback-widget`、`infinite-masonry`、`availability-scheduler`**
  - **执行内容**：只看行为卡和本库规范实现，不打开参照源码。补三件套、预览、测试和 MCP 场景词。全部 `tier: "free"`、`stageWidth: "wide"`；演示数据虚构。
  - **涉及文件**：`src/registry/blocks/` 下对应目录、`src/components/previews/blocks-previews.tsx`、`tests/`
  - **验收标准**：键盘可用，减弱动效有回退；`npm run registry:verify`、`npm test`、`npm run test:a11y` 通过；本地预览逐个走一遍。

- [ ] **`P22-3` 重写 `not-found-block`、`fixtures-board`、`prediction-market`、`wallet-card`、`token-swap`**
  - **执行内容**：只看行为卡和本库规范实现，不打开参照源码。补三件套、预览、测试和 MCP 场景词。全部 `tier: "free"`、`stageWidth: "wide"`；演示数据虚构。
  - **涉及文件**：`src/registry/blocks/` 下对应目录、`src/components/previews/blocks-previews.tsx`、`tests/`
  - **验收标准**：键盘可用，减弱动效有回退；`npm run registry:verify`、`npm test`、`npm run test:a11y` 通过；本地预览逐个走一遍。

- [ ] **`P22-4` 对照参照并收口阶段 22**
  - **执行内容**：本库预览和参照演示并排看，核对行为卡的共同规则和本库改动，结果写进日志。跑全套命令，回填，归档到 `docs/历程/阶段-22.md`。
  - **涉及文件**：`ROADMAP.md`、`docs/历程/阶段-22.md`
  - **验收标准**：`npm run writing:check`、`npm run registry:verify`、`npm run lint`、`npm test`、`npm run test:a11y`、`npm run build` 退出码都为 0；四处回填完成。

### 阶段 23：存量复查与收口

按 [底座与站点表达](docs/参照拆解/底座与站点表达.md) 第六章的线索分四批。每批先打开预览手测，把体检结果写进 `docs/参照拆解/阶段-23.md`，再按动效配方改，最后和 beUI 演示并排录屏对照。不新增 slug。

- [ ] **`P23-1` 基础原语复查**
  - **执行内容**：51 个原语补 `data-slot`、`data-variant`、`data-size`、`data-orientation`；焦点、校验、禁用各收成一套工具类；选择、下拉、提示、气泡从触发器长出，当前行高亮条滑过去；`rating` 星星依次点亮，`number-field` 数值按位滚动。
  - **涉及文件**：`src/registry/ui/`、`src/styles/primitives.css`、`docs/参照拆解/阶段-23.md`、`tests/`
  - **验收标准**：`grep -L data-slot src/registry/ui/*/component.tsx` 无输出；并排录屏写进日志；`npm test`、`npm run test:a11y` 通过。

- [ ] **`P23-2` 动效分区复查**
  - **执行内容**：补按压反馈、自己的减弱动效分支、离场提速和 `popLayout` 让位；组件里写死的弹簧收进令牌或写明理由。原方案第二章阶段 23 表里的 12 处补表达在这一批做完。
  - **涉及文件**：`src/registry/motion/`、`docs/参照拆解/阶段-23.md`、`tests/`
  - **验收标准**：12 处在预览里能看出补上的反馈；开减弱动效逐个走一遍直接到位；并排录屏写进日志；`npm test` 通过。

- [ ] **`P23-3` AI 代理与东方雅集复查**
  - **执行内容**：长于 0.4 秒的时长和无限循环补减弱处理，或在规格里写明例外原因；材质卡片悬停收成只换颜色和光泽，位移只给精确指针。
  - **涉及文件**：`src/registry/agents/`、`src/registry/oriental/`、`docs/参照拆解/阶段-23.md`
  - **验收标准**：开减弱动效时没有持续运动；并排录屏写进日志；`npm test` 通过。

- [ ] **`P23-4` 区块复查**
  - **执行内容**：`dynamic-island`、`floating-action-bar`、`notification-stack`、`command-palette-block`、`project-folder` 等按配方重调外形和文字的进出。
  - **涉及文件**：`src/registry/blocks/`、`docs/参照拆解/阶段-23.md`
  - **验收标准**：并排录屏写进日志；`npm run writing:check`、`npm run registry:verify`、`npm run lint`、`npm test`、`npm run test:a11y`、`npm run build` 退出码都为 0。

- [ ] **`P23-5` 全量终检与全站数字**
  - **执行内容**：更新 README、首页、定价页、MCP 和 `llms.txt` 里的组件数；跑全套命令；按回填说明收口并推送。
  - **涉及文件**：`README.md`、`ROADMAP.md`、`src/` 里写组件数的位置、`packages/mcp/`
  - **验收标准**：全套命令和 `npm run mcp:smoke` 退出码为 0；全站数字与 `public/r/registry.json` 一致。

## 五、过程性进展与执行回填日志（强制全中文）

> 已完成阶段的记录在 `docs/历程/`，按阶段分文件保存。本表只追加还没做完的阶段。
> 过程列写改了什么、遇到什么问题。验证结果列写命令和结果。最后一列用一句话写下一步。长的经过写进该阶段的归档。归档里的旧记录保留。

阶段 19 进行中（`P19-1`、`P19-2`、`P19-3` 已完成）。阶段 18 的记录在 [阶段 18](docs/历程/阶段-18.md)。

| 日期 | 任务编号 | 当前状态 | 过程性进展与实际改动 | 验证结果 | 下一步衔接 |
| --- | --- | :---: | --- | --- | --- |
| 2026-12-03 | `P19-1` | `[-]` | 开工拆解阶段 19 的 16 个微交互参照组件，开始拉取 beUI 目录与原始源码。 | 待验证 | 读完 16 项参照源码并写入 `docs/参照拆解/阶段-19.md`。 |
| 2026-12-03 | `P19-1` | `[x]` | 完整读取 beUI 16 项微交互文档与原始源码，核对本库已有组件确认均不重合、全部为 `motion` 分区新增；定全库唯一中文名，校准 `cart-button`（参照 `add-to-cart` 步进器形变）、`delete-button`（单胶囊分步确认）、`status-icon`（五态惯性滑行）与 `message-status`（四态叠层圆徽）形态，并写入 `docs/参照拆解/阶段-19.md`。 | `node scripts/check-writing.mjs docs/参照拆解/阶段-19.md` 零命中；16 张行为卡栏目齐全、零参照源码粘贴、中文名零冲突。 | 只看行为卡与本库规范，开工 `P19-2` 重写前 8 个微交互组件。 |
| 2026-12-03 | `P19-2` | `[-]` | 开工重写阶段 19 前 8 个微交互组件：`like-button`、`bookmark-button`、`upvote-button`、`follow-button`、`cart-button`、`delete-button`、`refresh-button`、`share-button`。 | 待验证 | 完成 8 项组件三件套、预览注册、MCP 场景词与自动化测试，并在本地逐个走查。 |
| 2026-12-03 | `P19-2` | `[x]` | 仅按行为卡与本库规范实现 `M.71–M.78` 八项微交互组件三件套（全部接入 `@/lib/motion` 配方、`@/lib/touch` 点按守卫与悬停判定、`@/lib/sound` 可选音效与全语义变量）；注册 `motion-previews.tsx` 与 `preload-preview.ts`；在 `packages/mcp/src/server.mjs` 补充点赞、收藏、赞同、关注、加购、删除、同步、分享等场景同义词；新增 `tests/motion/micro-actions-19.test.tsx` 16 条用例，并修复 `cart-button` 触顶禁用加号时的键盘焦点交接与 `share-button` 退场 `inert` 时机。 | `npm run writing:check`（907 文件零命中）、`npm run registry:verify`（224 组件通过）、`npm run lint`（0 错）、`npm test`（30 文件全过含新增 16 条）、`npm run test:a11y`（224/224 通过）、`npm run build`（309 静态页导出通过）、`npm run mcp:smoke` 通过；本地预览逐个走查 8 项均无报错、无裁切且可反复触发。 | 继续开工 `P19-3`，只看行为卡重写后 8 个微交互组件。 |
| 2026-12-03 | `P19-3` | `[-]` | 开工重写阶段 19 后 8 个微交互组件：`mute-toggle`、`lock-toggle`、`status-icon`、`message-status`、`reaction-picker`、`poll-vote`、`confetti-burst`、`click-burst`。 | 待验证 | 完成 `M.79–M.86` 三件套、预览注册、MCP 场景词、测试校验与本地预览走查。 |
| 2026-12-03 | `P19-3` | `[x]` | 仅按行为卡与本库规范实现 `M.79–M.86` 八项微交互组件三件套（`mute-toggle`、`lock-toggle`、`status-icon`、`message-status`、`reaction-picker`、`poll-vote`、`confetti-burst`、`click-burst`，全部接入 `@/lib/motion` 配方、`@/lib/touch` 点按守卫与悬停判定、`@/lib/sound` 可选音效与全语义变量）；注册 `motion-previews.tsx` 与 `preload-preview.ts`；在 `packages/mcp/src/server.mjs` 补充静音、锁定、状态图标、消息回执、表情回应、快捷投票、礼花与点击爆点场景同义词；新增 `tests/motion/micro-actions-19-part2.test.tsx` 15 条用例；修复 `LockToggleProps` 与 React 19 原生 `onBeforeToggle` 类型冲突、参数元数据 `range` 类型及本地走查中发现的 `poll-vote` `<legend>` 骑压顶边框排版问题。 | `npm run writing:check`（932 文件零命中）、`npm run registry:verify`（232 组件通过）、`npm run lint`（0 错）、`npm test`（31 文件全过含新增 15 条）、`npm run test:a11y`（232/232 通过）、`npm run build`（317 静态页导出通过）、`npm run mcp:smoke` 通过；本地预览逐项走查 8 个页面均零报错、无裁切且可反复交互。 | 推进 `P19-4`，与参照演示并排核对行为卡并收口归档阶段 19。 |
| 2026-12-03 | `P19-4` | `[-]` | 开工：核查阶段 19 全部 16 个微交互组件的 `@/lib/motion` 配方与 `@/lib/touch` 接入，与 beUI 演示并排对照并做手机端触屏防误触验证，最后跑全套命令并归档收口。 | 进行中 | 完成 16 项代码合规核查与浏览器并排对照。 |
