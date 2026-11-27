# UI 库设计与工程规范

本文档定义 Linyi UI 在文案、视觉、动效、音效、性能与工程实现上的基础约束。所有页面、组件、文档及编码代理（Claude Code / Codex / Gemini / Grok）在新增或修改代码时均必须遵循以下标准，防止回退。

---

## 一、文案与语言规范

- 使用自然、日常的中文表达，避免过度拟人化或网络化过强的动词。
- 禁止使用身体感过强的动词表达：`吃`（参考图/输入）、`吐`（结果/输出）、`盯`（功能/特性）、`画面撞`、`筛`（结果/图片）、`喂`、`啃`、`喷`。
- 描述流程与操作时使用中性词汇：`读取`、`生成`、`输入`、`输出`、`筛选`、`匹配`、`冲突`、`切换`、`复制`。
- 整体语气保持清晰、平实，不追求刻意生动、营销口吻或种草感。

---

## 二、产品与设计原则

1. **极致克制**：坚持简单目的、简单架构、简单设计、简单实现，克制视觉噪声与非必要装饰。
2. **布局自解释**：删除多余标语、装饰性角标与冗余方向箭头。组件展示卡片与 Pro 主入口禁止堆砌多余 `ArrowUpRight` 箭头；首页 Bento 组件名称胶囊默认隐藏，悬停（或触屏/键盘聚焦）时轻柔浮现。
3. **三端一致提升（UX / DX / AX）**：每个设计与实现决策应同时改善用户体验（UX）、开发者体验（DX）和代理体验（AX），不引入破坏性变更或额外复杂度。

---

## 三、视觉与材质基线

- **画布底色**：唯一原生东方素宣浅色（`#EFECE4` / `#F9F7F1`）与端砚黑漆深色（`#12110F` / `#1A1815`），辅以极轻楮纸棉纤微肌理。层级依靠 1px 细描边与微弱明度差建立，不使用重投影。
- **按钮材质与触感**：默认按钮（`Button` / `.ui-btn`）保持平面 1px 细描边与微弱明度差，悬停平滑色阶过渡，按压必须提供克制的物理微收缩（`scale(0.975)`，禁止完全无形变的死板点击，也禁止夸张弹跳与上浮）。薄液态玻璃（`LiquidGlassButton` / `.lg-btn`）与 1px 边框流光（`.btn-beam`）仅用于每页 1–2 处核心主按钮；旗舰折射透镜采用 WebGL 1 Snell 曲面折射着色器。
- **强调色克制**：主体保持暖墨中性灰阶，仅在关键状态、主操作与聚焦指示上使用单一强调色（朱砂印泥 `#C23B26`，暗色 `#DA523B`；辅助正向色松石黛绿 `#2C6B5E`）。
- **圆角与结构**：遵循同心圆角关系（容器外圆角 `20px`、内嵌槽 `12px`），保留组件直接可交互展示与 `P` 键演播态录屏视图。

---

## 四、动效、微交互与性能工程规范（防回退红线）

以下规则基于实际排查出的流畅度与交互问题沉淀，新增或修改任何组件时必须逐条遵守：

### 1. 统一物理曲线与低质量弹簧（禁止“发沉/拖沓”参数）
- 必须统一引用 `@/lib/motion` 中校准过的令牌，禁止在组件内随意写死缓慢的 `0.5s+` 线性/默认过渡：
  - `EASE_OUT`: `duration: 0.22, ease: [0.16, 1, 0.3, 1]`（瞬间加速、长尾丝滑制动）
  - `EASE_EXIT`: `duration: 0.16, ease: [0.55, 0, 1, 0.45]`（干脆收尾）
  - `SPRING_SNAPPY`: `stiffness: 500, damping: 30, mass: 0.55`（开关、标签、弹窗、图标切换）
  - `SPRING_SMOOTH`: `stiffness: 360, damping: 32, mass: 0.6`（卡片、抽屉、面板展开）
  - `SPRING_PROGRESS`: `stiffness: 700, damping: 50, mass: 0.5`（进度填充、滑块跟随）
  - `SPRING_KEYCAP`: `stiffness: 200, damping: 15, mass: 0.3`（拟物机械按键物理回弹）
- **禁止** `mass > 0.7` 的粘滞弹簧；**禁止**页面首屏或区块 `Reveal` 超过 `0.4s`（统一 `0.38s` + `[0.16, 1, 0.3, 1]`）。

### 2. 连续手势与高频进度必须绕过 React 渲染
- 拖拽、滑块、长按蓄力、鼠标磁吸、进度条等高频更新（`pointermove` / `requestAnimationFrame`）：
  - **必须**使用 Motion `useMotionValue` + `useSpring` + `useTransform` 直驱 GPU 属性（`transform`、`clipPath`、`opacity`）。
  - **禁止**在 `onPointerMove` 或 `requestAnimationFrame` 中每帧调用 `setState` 驱动视觉坐标，避免整个组件子树重渲染掉帧。

### 3. 只动画合成层属性，杜绝 Layout Thrashing（布局重排）
- **优先使用**：`transform`（`translate` / `scale` / `scaleX` / `rotate`）、`opacity`、`clipPath`。
- **禁止**用 JS 动画驱动进度条 `width`（应改用 `scaleX` + `origin-left` 或 `clipPath: inset(...)`）。
- **禁止**在同一元素上同时写 `layout` 与手动 `animate={{ width }}`（两者会互相抢占测量导致抖动）；需要物理位移共享元素时，仅对轻量指示条或字符使用 `layoutId`。
- **禁止**在用 Framer Motion 驱动 `y` / `scale` 的元素上，于 CSS 中叠加冲突的 `:active { transform: translateY(...) }`。

### 4. 全局合成层与多组件展示墙性能隔离
- **禁止**在全屏 `position: fixed` 伪元素（如 `body::before` 肌理层）上使用 `mix-blend-mode: multiply / screen`：在 Safari 与高分屏滚动时会强制整屏每帧重混合，严重拖慢帧率。应改用低不透明度普通合成 + `contain: strict` + `transform: translateZ(0)`。
- **强制视口懒挂载与重绘隔离**：首页 Bento 展示墙与任何一屏包含 6 个以上实时交互组件（WebGL、SVG 滤镜、定时器、复杂动画）的区域，每个卡片舞台**必须**：
  1. 使用 `useInView(ref, { once: true, margin: "200px 0px" })` 延迟挂载重组件；
  2. 为舞台容器设置 `[contain:paint]`（`contain: paint`）隔离内部重绘，避免单卡动画波及整页。
  - 站点内统一使用 `@/components/ui/lazy-stage` 的 `LazyStage`（已内置上述两条），首屏可见区域传 `eager` 直接挂载。
- **按需拆分代码块**：`src/components/previews/*-previews.tsx` 中的每个演示、`src/components/templates/*-template.tsx` 中的每套模板都必须通过 `next/dynamic` 单独引入，禁止在分发器中静态导入整区演示，避免详情页与定价页一次性下载整类组件。
- **资源释放**：WebGL 组件卸载时除删除着色器、纹理与缓冲外，还须延迟一拍调用 `WEBGL_lose_context.loseContext()` 释放上下文（同一画布重新挂载时撤销释放，兼容严格模式二次执行）；离屏或标签页隐藏时停止 `requestAnimationFrame` 循环；提示复位类 `setTimeout` 须保存句柄，重复触发与卸载时清除。

### 5. 多模态交互音效规范（Web Audio API 零外部资产）
- 交互音效统一通过 `@/lib/sound` 的 Web Audio API 实时合成（`tap`、`type`、`keyup`、`toggle`、`stamp`、`downloadStart`、`success`、`pop`、`chime`、`bubble`、`wood`），**禁止引入外部 `.mp3` / `.wav` 网络请求**，保证零首屏加载成本与 Registry 一键源码自包含。
- 必须在顶栏提供全局静音开关（持久化至 `localStorage`），并遵循浏览器手势激活规则自动 `AudioContext.resume()`；高频连续拖拽禁止每帧发声，仅在离散刻度或状态切换点触发。
- 所有动画组件与音效容器必须尊重 `prefers-reduced-motion: reduce`（通过全局 `MotionConfig reducedMotion="user"` 与 CSS 媒体查询自动降级）。

---

## 五、代码反模式自查清单（提交前必核）

| 反模式（禁止） | 正确做法（必须） |
| --- | --- |
| `onPointerMove` 内直接 `setState(pct)` 更新滑块位置 | `useMotionValue` + `useSpring` + `useTransform` 直驱 `clipPath` / `transform` |
| 进度条 `animate={{ width: `${p}%` }}` | `style={{ scaleX }}`（`origin-left`）或 `clipPath: inset(0 ... 0 0)` |
| `body::before` 全屏 `fixed` + `mix-blend-mode` | 低 `opacity` + `contain: strict` + `transform: translateZ(0)` |
| 首页一次性同步挂载 15+ 活组件（含 WebGL / 定时器） | `useInView({ once: true, margin: "200px 0px" })` + `[contain:paint]` |
| 默认按钮完全无按压形变、或弹簧 `mass >= 0.8` | 统一 `@/lib/motion` 低质量弹簧 + 克制按压 `scale(0.975)` |
| 展示卡片底部常驻厚重胶囊 + `ArrowUpRight`、Pro 按钮带箭头 | 悬停浮现纯文字胶囊，清除卡片与 Pro 入口多余箭头 |
| 新增组件后忘记同步预览与 Registry | 同步 `meta.ts`/`component.tsx`/`demo.tsx`、`*-previews.tsx`，执行 `npm run build` 验证 `registry.json` 与静态导出 |
