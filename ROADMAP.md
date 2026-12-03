# Linyi UI 分阶段演进与落地执行手册

> 这是迭代的唯一执行真源。开工只读「一、当前执行指针」和「四、未完成的任务」里的第一张未完成卡片。
> 做过的阶段从 [历程目录](docs/历程/README.md) 进入。任务卡写明要对照旧实现时再打开归档。
> 做完按 [回填说明](docs/规范/09-回填.md) 回填。没回填，任务就不算做完。

---

## 一、当前执行指针（代理首读区）

| 字段 | 当前值 |
| --- | --- |
| **当前阶段** | 阶段 18 |
| **下一待执行任务** | `P18-3` 首页随更新变、更新记录与代码面板 |
| **总进度** | `72 / 95` 项已完成（阶段 0 至阶段 17 已完成，阶段 18 完成 2 项；还剩 23 项） |
| **基线提交记录** | 阶段 10 已把免费与 Pro 边界改完，公开清单不再带 Pro 实现 |
| **当前组件总数** | `216`（基础原语 `ui: 51 [U.01–U.51]` / 动效组件 `motion: 70 [M.01–M.70]` / 东方雅集 `oriental: 26 [E.01–E.26]` / AI 代理 `agents: 27 [A.01–A.27]` / 业务区块 `blocks: 42 [B.01–B.42]`；其中免费 `179`、Pro `37`，Pro 全部在区块） |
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
| 阶段 18 | 动效底座与站点表达 | 动效配方与触控工具对齐 beUI，修触屏误触，首页随更新变，重做详情页代码面板 | `2 / 4` | `[-]` |
| 阶段 19 | 微交互 | 重写点赞、收藏、投票、礼花等 16 个图标动作 | `0 / 4` | `[ ]` |
| 阶段 20 | 图表 | 重写折线、桑基、K 线、订单簿等 13 项免费图表 | `0 / 4` | `[ ]` |
| 阶段 21 | AI 代理与音效 | 新增 3 项代理组件，音效补到 40 个左右 | `0 / 4` | `[ ]` |
| 阶段 22 | 交互区块 | 新增搜索面板、反馈、预测市场、钱包、兑换等 10 个免费区块 | `0 / 4` | `[ ]` |
| 阶段 23 | 存量复查与收口 | 全库按动效配方分四批复查，含原 12 处补表达，全量终检并更新全站数字 | `0 / 5` | `[ ]` |

---

## 四、未完成的任务

从第一张 `[ ]` 卡片做起。清单、分层和拆解流程见 [参照重写方案](docs/参照重写方案.md)。

阶段 19 起每个阶段的验收都另加三条，卡片里不再重复写：新组件用 `@/lib/motion` 的进出配方和 `@/lib/touch`，组件里不手写进出初值和弹簧参数；和 beUI 演示并排录屏对照，手感不输参照；手机尺寸下竖向滑过组件不触发。

### 阶段 18：动效底座与站点表达

动效观感以 beUI 为最终标准。拆解和清单见 [底座与站点表达](docs/参照拆解/底座与站点表达.md)，规则见 [动效](docs/规范/04-动效.md) 第 1.1 节、第 8 节和 [参照与表达](docs/规范/12-参照与表达.md) 第 5 节。

- [x] **`P18-1` 动效配方、触控工具与对照基准**
  - **执行内容**：在 `@/lib/motion` 加进出配方（换字、换图标、上卷、面板、伸出标签）、虚化阶梯和错峰封顶；新增 `@/lib/touch`（方向锁定、长按起手、按位移判定点击、拖完不触发点击）和 `useHoverCapable`。把 beUI 的换态按钮、连体标签页、展开控件、滑动列表演示和本库对应组件并排录屏，记下手感差距，按差距回调令牌。阶段 17 这四个组件改用配方和触控工具。
  - **涉及文件**：`src/lib/motion.ts`、`src/lib/touch.ts`、`src/registry/motion/{action-swap,morphing-tabs,expandable-control,swipeable-list}/`、`tests/`
  - **验收标准**：并排录屏对照写进日志，四个组件手感不输参照；配方和触控工具有单测；`npm test` 通过。
  - **完成**：`2026-12-03`。`@/lib/motion` 加换字、换图标、上卷、面板、伸出标签五组配方，以及虚化阶梯、错峰封顶、减速离场、连续弹簧和归位弹簧；新增 `@/lib/touch`，作为注册表公共件发布。换态按钮、展开控件、连体标签页、滑动操作列表改用配方和触控工具。展开控件的回弹比例对上 beUI（约 8%）。顺手修好四个组件装出去后缺 `fine-pointer` 文件的问题。

- [x] **`P18-2` 修触屏误触**
  - **执行内容**：按拆解第五章清单，改整块 `touch-none` 的 7 个组件、没声明 `touch-action` 的 5 个组件，复查已是 `pan-y` 的 7 个的起手阈值；`PreviewFit interactive` 在触屏上滑过不交手势，点按后才交。每个可拖组件补「竖向滑过不触发」用例。
  - **涉及文件**：拆解第五章列出的组件目录、`src/components/previews/`、`src/components/home/live-bento-wall.tsx`、`tests/`
  - **验收标准**：手机尺寸预览下，从首页展示墙、目录卡和详情页任意组件上竖向滑动都能滚动页面、不触发组件；`npm test`、`npm run test:a11y` 通过。
  - **完成**：`2026-12-03`。`@/lib/touch` 新增手势闸门 `useDragGate`（鼠标按下即起手；触屏长按或按方向起手，起手后拦住这次触摸的页面滚动）。滚轮选择、排序手柄、拓印、茶筅、工作流画布、取色区改为 `manipulation` 加长按起手，取色滑轨和滑卡堆改为 `pan-y`；液态开关、折射程序坞、预览刻度、音效面板、下拉刷新补上 `touch-action`，音效面板触屏松手才响，下拉刷新默认长按才拉（`holdToPull`）。对比滑块、玉石透光盘、走势图、面积图改走闸门，竖滑不再跳值、不弹读数；圆柱轮播竖滑不再停住惯性；灯箱翻页先定方向。`PreviewFit interactive` 在触屏上加透明挡板，点可操作处才交手势并替这一下点击生效。规则表改写进 [动效](docs/规范/04-动效.md) 第 8 节。

- [ ] **`P18-3` 首页随更新变、更新记录与代码面板**
  - **执行内容**：`meta.ts` 加上线日期 `since`，去掉手写 `isNew`，「新」由日期算；首页展示墙改为前排门面加后排最新上线；新增 `/changelog`，按天分组，标新增、改进、修复；详情页代码面板按拆解第四章重做（主题变量、用法在前、折叠渐隐、展开胶囊、圆形复制钮、切换不重挂外框）。
  - **涉及文件**：`src/registry/types.ts`、`src/registry/*/*/meta.ts`、`src/data/catalog.ts`、`src/components/home/live-bento-wall.tsx`、`src/app/changelog/`、`src/app/components/[section]/[slug]/component-detail-client.tsx`、`src/components/ui/code-viewer.tsx`
  - **验收标准**：把一个组件的 `since` 改成当天，首页后排和更新记录都出现它；代码面板浅深色下都没有裸色值；`npm run registry:verify`、`npm run build` 通过。

- [ ] **`P18-4` 对照并收口阶段 18**
  - **执行内容**：首页、代码面板和四个组件和 beUI 并排看，结果写进日志。跑全套命令，回填，归档到 `docs/历程/阶段-18.md`。
  - **涉及文件**：`ROADMAP.md`、`docs/历程/阶段-18.md`
  - **验收标准**：`npm run writing:check`、`npm run registry:verify`、`npm run lint`、`npm test`、`npm run test:a11y`、`npm run build` 退出码都为 0；四处回填完成。

### 阶段 19：微交互

- [ ] **`P19-1` 拆解阶段 19 的参照组件**
  - **执行内容**：按 [参照重写方案](docs/参照重写方案.md) 第一章，读 beUI 组件页、演示和原始源码，为 方案第二章阶段 19 表里的 16 个图标动作 各写一张行为卡。标出每项是新增、补表达还是合并；定中文名。
  - **涉及文件**：`docs/参照拆解/阶段-19.md`
  - **验收标准**：每项一张行为卡，「共同规则」「本库改动」两栏都有内容，行为卡里没有贴参照源码；`node scripts/check-writing.mjs docs/参照拆解/阶段-19.md` 零命中。

- [ ] **`P19-2` 重写 `like-button`、`bookmark-button`、`upvote-button`、`follow-button`、`cart-button`、`delete-button`、`refresh-button`、`share-button`**
  - **执行内容**：只看行为卡和本库规范实现，不打开参照源码。补三件套、预览、测试和 MCP 场景词。图标做完动作后回到静止，可以再点一次。
  - **涉及文件**：`src/registry/motion/` 下对应目录、`src/components/previews/motion-previews.tsx`、`tests/`
  - **验收标准**：键盘可用，减弱动效有回退；`npm run registry:verify`、`npm test`、`npm run test:a11y` 通过；本地预览逐个走一遍。

- [ ] **`P19-3` 重写 `mute-toggle`、`lock-toggle`、`status-icon`、`message-status`、`reaction-picker`、`poll-vote`、`confetti-burst`、`click-burst`**
  - **执行内容**：只看行为卡和本库规范实现，不打开参照源码。补三件套、预览、测试和 MCP 场景词。图标做完动作后回到静止，可以再点一次。
  - **涉及文件**：`src/registry/motion/` 下对应目录、`src/components/previews/motion-previews.tsx`、`tests/`
  - **验收标准**：键盘可用，减弱动效有回退；`npm run registry:verify`、`npm test`、`npm run test:a11y` 通过；本地预览逐个走一遍。

- [ ] **`P19-4` 对照参照并收口阶段 19**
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

阶段 18 进行中。`2026-12-03` 插入阶段 18（动效底座与站点表达），原阶段 18–22 顺延为 19–23，阶段 23 扩为五张卡，依据见 [底座与站点表达](docs/参照拆解/底座与站点表达.md)。阶段 17 的记录在 [阶段 17](docs/历程/阶段-17.md)。

| 日期 | 任务编号 | 当前状态 | 过程性进展与实际改动 | 验证结果 | 下一步衔接 |
| --- | --- | :---: | --- | --- | --- |
| `2026-12-03` | `P18-1` | `[-]` | 开工：写动效配方和触控工具，阶段 17 四个组件改用，和 beUI 并排采样对照。 | 进行中 | 写完配方、工具和单测后对照 |
| `2026-12-03` | `P18-1` | `[x]` | `@/lib/motion` 新增 `EASE_LEAVE`（减速曲线，0.16 秒）、`EASE_LEAVE_PANEL`（0.12 秒）、减弱动效进出、`SPRING_CONTINUITY`（220/17/0.85）、`SPRING_SETTLE`（560/48/0.82）、虚化阶梯 `BLUR`、五组进出配方、`staggerDelay` 封顶错峰和按压比例。新增 `@/lib/touch`：拖动起手 5px、点按位移 8px、长按 300ms、速度封顶 1500、方向锁定、速度采样、指针捕获、点按守卫、`useHoverCapable`。`touch` 作为注册表公共件发布，组件引用时自动带上。原来四个组件引用的 `@/lib/fine-pointer` 没有随注册表发布，装出去会找不到模块，并入 `touch` 后修好。换态按钮离场从加速曲线改为减速曲线，图标从 0.25 长出，逐字错峰封顶。展开控件的外框、按钮和文字从 `SPRING_MORPH` 改为连续弹簧，文字用伸出标签配方。连体标签页面板改用面板配方（进场虚化 6px、离场 5px，离场 0.12 秒），离场方向按离场那一刻取；长按未到时，任一方向移动超过 5px 就放开交给页面。滑动列表阈值改为 beUI 的数字：起手 5px，打开距离至少 34px 或轨道 46%，快甩 720，打开后推回 72% 以内收起，归位用 `SPRING_SETTLE`。对照：Chrome 扩展未连上，改用内置浏览器逐帧采样 beUI 展开控件：展开 46→143px，冲过终点 8px（约 8%），约 165ms 走完九成、550ms 停稳；本库改后冲过终点约为行程的 8%，改前几乎不回弹。本库开发构建的标签页每帧约 100ms，时长只比了比例；面板换内容实测进场 `blur(6px)` 加 14px 横移，最后停在清晰。 | `npm run registry:verify` 通过（216 个组件）；`npm test` 693 项通过（新增配方与触控单测 9 项、滑动列表竖滑不触发 1 项）；`npm run test:a11y` 216 项通过；`npm run writing:check` 零命中；`npm run mcp:smoke` 通过；改动文件 lint 零错误 | 衔接 `P18-2` |
| `2026-12-03` | `P18-2` | `[-]` | 开工：按拆解第五章清单改 19 个组件的触屏手势，`PreviewFit` 加触屏闸门。 | 进行中 | 写完闸门和组件改动后补用例、手机尺寸实测 |
| `2026-12-03` | `P18-2` | `[x]` | 新增 `useDragGate`：`hold` 模式按住 300ms 不动才起手，没到时间移动超过 5px 放给页面；`x`/`y` 模式移够 5px 按方向起手；起手后在元素上用非被动 `touchmove` 拦滚动。拆解表里纵向拖写的 `pan-x` 会让竖滑时页面不动，和长按起手冲突，改为 `manipulation` 加长按，规范第 8 节同步改写。整块 `touch-none` 的 7 个：滑卡堆的类名改 `pan-y`（Motion 横向拖本来就内联 `pan-y`，类名误导）；滚轮选择、排序手柄、拓印、茶筅、工作流画布（节点和画布平移）、取色区改长按起手，轻点照常生效（拓一笔、击拂、选中节点、取色）；取色滑轨改 `pan-y` 加横向闸门。未声明的 5 个补 `manipulation`：音效面板改为鼠标按下响、触屏点击响；折射程序坞触屏标签改松手露出；下拉刷新触屏默认长按才拉，新增 `holdToPull` 供整页容器关掉。已是 `pan-y` 的 7 个：对比滑块、玉石透光盘按下即跳值，走势图、面积图按下即弹读数，改走横向闸门，轻点仍可跳点；圆柱轮播起手前停惯性，竖滑会停在半路，改为横向起手才停，阈值改用 `lockAxis`；灯箱翻页补方向锁定和取消复位；滑动列表 `P18-1` 已对齐。站点层：`PreviewFit interactive` 在不能悬停的设备上盖透明挡板，点击时临时让开挡板用 `elementFromPoint` 找手指下的元素，可点控件直接替点一下、输入框聚焦、拖动区只交手势，空白处照常冒泡；点到外面或滚出视口收回。实测（内置浏览器 375×812 手机模拟）：首页走势图卡片点一下「90d」即切换并描出强调色框，未跳页；目录卡点预览空白处进入详情页；详情页滚轮计算后 `touch-action` 为 `manipulation`。内置浏览器只能发鼠标点击，真实手指竖滑由单测覆盖，真机未测。 | `npm test` 708 项通过（新增 `touch-scroll-18` 15 项：闸门 3 项、组件竖滑不触发 11 项、预览闸门 1 项）；`npm run test:a11y` 216 项通过；`npm run registry:verify` 通过；`npm run registry:build` 重建 216 项，改动组件的依赖自动带上 `touch`；`npm run writing:check` 零命中；`tsc --noEmit` 零错误；改动文件 lint 零错误 | 衔接 `P18-3` |
