import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { createDataSource } from "./data-source.mjs";

export const SERVER_NAME = "linyi-ui";
export const SERVER_VERSION = "0.1.0";

const SECTION_LABEL = {
  ui: "基础原语",
  motion: "动效组件",
  oriental: "东方雅集",
  agents: "AI 代理",
  blocks: "业务区块",
};

/** 场景同义词：中文业务说法与组件英文命名互相扩展，弥补中文无分词带来的漏检 */
const SYNONYMS = {
  合规: ["security-section", "audit-log-timeline"],
  安全: ["security-section"],
  联系我们: ["contact-section"],
  联系: ["contact-section"],
  邮件订阅: ["newsletter-section"],
  成员介绍: ["team-section", "avatar"],
  团队: ["team-section"],
  插件目录: ["integrations-section"],
  接入: ["integrations-section"],
  集成: ["integrations-section"],
  上手流程: ["steps-section"],
  步骤: ["steps-section", "onboarding-wizard"],
  使用步骤: ["steps-section"],
  数字: ["stats-section", "number-ticker"],
  指标分节: ["stats-section"],
  数据统计: ["stats-section", "number-ticker"],
  FAQ: ["faq-section"],
  问答: ["faq-section", "accordion"],
  常见问题: ["faq-section"],
  官网导航: ["navbar-block"],
  顶栏: ["navbar-block"],
  导航栏: ["navbar-block", "navigation-menu"],
  弹窗: ["dialog", "sheet", "alert-dialog", "popover", "morphing-dialog", "drawer"],
  弹框: ["dialog", "alert-dialog"],
  对话框: ["dialog", "alert-dialog"],
  抽屉: ["sheet", "drawer"],
  下拉: ["dropdown", "select", "menu", "combobox", "native-select"],
  菜单: ["menu", "dropdown", "context-menu", "command", "navigation-menu", "bloom-menu"],
  表单: ["field", "form", "input", "textarea", "checkbox", "radio", "contact-section"],
  输入: ["input", "textarea", "otp", "prompt", "tag-input", "number-field", "password-input", "formatted-input", "mention-input", "input-group"],
  通知: ["toast", "notification", "alert", "notification-bell"],
  提示: ["tooltip", "toast", "alert", "hover-card", "prompt-suggestions"],
  图表: ["chart", "bar-chart", "area-chart", "donut-chart", "funnel-chart", "line-chart", "sankey-chart", "treemap-chart", "heat-calendar", "returns-calendar", "bump-chart", "composition-chart", "uptime-bar", "candlestick-chart", "order-book", "depth-heatmap", "volume-profile", "target-fan-chart"],
  折线: ["line-chart", "area-chart", "sparkline-chart"],
  走势: ["line-chart", "sparkline-chart", "area-chart"],
  桑基: ["sankey-chart"],
  流向: ["sankey-chart"],
  树图: ["treemap-chart"],
  矩形树图: ["treemap-chart"],
  下钻: ["treemap-chart"],
  热力: ["heat-calendar", "returns-calendar"],
  热力图: ["heat-calendar", "returns-calendar"],
  贡献图: ["heat-calendar"],
  打卡: ["heat-calendar"],
  收益: ["returns-calendar"],
  回测: ["returns-calendar"],
  排名: ["bump-chart"],
  榜单: ["bump-chart"],
  构成: ["composition-chart", "donut-chart"],
  占比: ["composition-chart", "donut-chart", "treemap-chart"],
  份额: ["composition-chart", "donut-chart"],
  可用率: ["uptime-bar"],
  在线率: ["uptime-bar"],
  状态页: ["uptime-bar"],
  K线: ["candlestick-chart"],
  蜡烛图: ["candlestick-chart"],
  行情: ["candlestick-chart", "order-book", "depth-heatmap"],
  股票: ["candlestick-chart", "order-book", "target-fan-chart", "returns-calendar"],
  盘口: ["order-book"],
  买卖盘: ["order-book"],
  订单簿: ["order-book"],
  深度: ["order-book", "depth-heatmap"],
  流动性: ["depth-heatmap"],
  挂单: ["depth-heatmap", "order-book"],
  成交量: ["volume-profile", "candlestick-chart"],
  筹码: ["volume-profile"],
  分价: ["volume-profile"],
  目标价: ["target-fan-chart"],
  研报: ["target-fan-chart"],
  预测区间: ["target-fan-chart"],
  表格: ["table", "data-table"],
  上传: ["upload", "file-upload"],
  日期: ["date", "calendar", "date-picker"],
  日历: ["calendar", "date-picker", "availability-scheduler"],
  对话: ["message", "prompt", "chat", "agent-chat-shell", "message-scroller"],
  聊天: ["message", "prompt", "chat", "streaming", "agent-chat-shell", "message-scroller"],
  登录: ["auth"],
  注册: ["auth"],
  定价: ["pricing"],
  价格: ["pricing"],
  加载: ["loader", "skeleton", "progress", "spinner", "agent-wait-states"],
  进度: ["progress", "timeline"],
  搜索: ["search", "combobox", "command", "morphing-search"],
  命令: ["command"],
  代理: ["agent", "agents"],
  智能体: ["agent", "agents"],
  代码: ["code", "diff", "code-block", "file-diff"],
  标签: ["tabs", "tag", "badge"],
  开关: ["switch", "toggle"],
  按钮: ["button", "button-group"],
  按钮组: ["button-group"],
  输入组: ["input-group"],
  列表行: ["item"],
  按键: ["kbd"],
  快捷键: ["kbd"],
  加载指示: ["spinner"],
  原生选择: ["native-select"],
  头像: ["avatar"],
  分页: ["pagination"],
  面包屑: ["breadcrumb", "app-shell-sidebar"],
  折叠: ["accordion", "collapsible", "tree-view", "bouncy-accordion"],
  滚轮: ["wheel-picker", "arc-picker"],
  排序: ["sortable-stack", "kanban-board", "morphing-tabs"],
  刷新: ["pull-to-refresh", "refresh-button"],
  下拉刷新: ["pull-to-refresh"],
  同步: ["refresh-button", "status-icon"],
  点赞: ["like-button", "reaction-picker"],
  红心: ["like-button"],
  收藏: ["bookmark-button"],
  书签: ["bookmark-button"],
  赞同: ["upvote-button"],
  投票: ["upvote-button", "poll-vote"],
  单选投票: ["poll-vote"],
  关注: ["follow-button"],
  加购: ["cart-button"],
  购物车: ["cart-button"],
  删除: ["delete-button", "swipeable-list", "hold-to-confirm"],
  二次确认: ["delete-button", "hold-to-confirm", "alert-dialog"],
  分享: ["share-button", "bloom-menu"],
  静音: ["mute-toggle"],
  声音开关: ["mute-toggle"],
  扬声器: ["mute-toggle"],
  锁定: ["lock-toggle"],
  解锁: ["lock-toggle"],
  挂锁: ["lock-toggle"],
  状态图标: ["status-icon"],
  消息状态: ["message-status"],
  已读回执: ["message-status"],
  双勾: ["message-status"],
  表情回应: ["reaction-picker"],
  表情: ["reaction-picker"],
  礼花: ["confetti-burst"],
  撒花: ["confetti-burst"],
  庆祝: ["confetti-burst"],
  点击爆点: ["click-burst"],
  点击火花: ["click-burst"],
  导航: ["navigation-menu", "breadcrumb", "tabs", "preview-rail", "bounce-sidebar"],
  目录: ["tree-view", "preview-rail"],
  定位: ["preview-rail"],
  锚点: ["preview-rail"],
  图片: ["image-viewer", "aspect-ratio"],
  灯箱: ["image-viewer"],
  相册: ["image-viewer"],
  画廊: ["image-viewer"],
  二维码: ["qr-code"],
  扫码: ["qr-code"],
  比例: ["aspect-ratio"],
  画幅: ["aspect-ratio"],
  轮播: ["cylinder-carousel"],
  圆柱: ["cylinder-carousel"],
  旋转木马: ["cylinder-carousel"],
  背景: ["shader-background"],
  着色器: ["shader-background"],
  转场: ["wave-reveal"],
  换屏: ["wave-reveal"],
  波纹: ["wave-reveal"],
  换态: ["action-swap"],
  状态按钮: ["action-swap"],
  展开: ["expandable-control", "overflow-actions"],
  标签移除: ["expandable-control"],
  引导按钮: ["arrow-cta-button"],
  行动按钮: ["arrow-cta-button"],
  箭头: ["arrow-cta-button"],
  浏览器标签: ["morphing-tabs"],
  可关闭标签: ["morphing-tabs"],
  标签排序: ["morphing-tabs"],
  分区导航: ["bounce-sidebar"],
  滑动删除: ["swipeable-list"],
  左滑: ["swipeable-list"],
  收件箱: ["swipeable-list"],
  更多操作: ["overflow-actions"],
  工具栏: ["overflow-actions"],
  发牌: ["card-dealer"],
  卡牌: ["card-dealer"],
  翻牌: ["card-dealer"],
  文件树: ["tree-view"],
  分栏: ["resizable-panels"],
  密码: ["password-input"],
  评分: ["rating"],
  星级: ["rating"],
  取色: ["color-picker", "color-selector"],
  颜色: ["color-picker", "color-selector"],
  复制: ["copy-field", "code-block", "copy-button", "action-swap"],
  发送: ["send-button", "prompt-input"],
  铃铛: ["notification-bell"],
  密钥: ["copy-field"],
  提及: ["mention-input"],
  手机号: ["formatted-input"],
  金额: ["formatted-input"],
  卡号: ["formatted-input"],
  跑马灯: ["marquee"],
  滚动: ["marquee", "scroll-progress", "scroll-text-reveal", "sticky-scroll-reveal", "scroll-area", "message-scroller"],
  文字: ["text-shimmer", "text-scramble", "word-rotate", "scroll-text-reveal", "morphing-text"],
  标题: ["text-shimmer", "text-scramble", "word-rotate"],
  阅读进度: ["scroll-progress"],
  漏斗: ["funnel-chart"],
  转化: ["funnel-chart", "cta-ambient-banner", "sankey-chart"],
  样机: ["device-mockup"],
  光效: ["spotlight-card", "border-beam"],
  流光: ["border-beam", "beam-flow"],
  磁吸: ["magnetic-button"],
  拖拽: ["kanban-board", "resizable-panels", "drawer", "workflow-node-canvas", "sortable-stack", "wheel-picker", "pull-to-refresh"],
  动态: ["animated-list", "agent-activity"],
  用量: ["token-usage-meter"],
  上下文: ["token-usage-meter"],
  思考: ["chain-of-thought", "reasoning-tree"],
  推理: ["chain-of-thought", "reasoning-tree"],
  工具调用: ["tool-call-timeline", "tool-result"],
  分支: ["branch-switcher"],
  重新生成: ["branch-switcher"],
  快捷指令: ["prompt-suggestions", "prompt-library"],
  卷轴: ["scroll-roller", "butterfly-folio"],
  分隔: ["xuan-divider", "separator"],
  竖排: ["vertical-colophon"],
  题跋: ["vertical-colophon"],
  装裱: ["gongbi-frame"],
  画框: ["gongbi-frame", "lattice-aperture"],
  滑块: ["slider"],
  玻璃: ["glass", "liquid"],
  水墨: ["ink", "brush", "shader-background"],
  东方: ["oriental"],
  空状态: ["empty-state"],
  审批: ["approval"],
  看板: ["kanban", "kanban-board"],
  印章: ["seal", "xuan-divider"],
  印鉴: ["seal"],
  首屏: ["hero-showcase-scroll", "hero-interactive-terminal", "hero-split"],
  落地页: ["hero-showcase-scroll", "logo-marquee-wall", "feature-scroll-story", "cta-ambient-banner", "site-footer-matrix"],
  着陆页: ["hero-showcase-scroll", "logo-marquee-wall", "feature-scroll-story", "cta-ambient-banner", "site-footer-matrix"],
  视差: ["hero-showcase-scroll"],
  终端: ["hero-interactive-terminal", "device-mockup"],
  命令行: ["hero-interactive-terminal"],
  客户标识: ["logo-marquee-wall"],
  信任: ["logo-marquee-wall", "testimonials-wall", "security-section"],
  特性: ["feature-scroll-story", "feature-bento"],
  吸顶: ["feature-scroll-story", "sticky-scroll-reveal", "comparison-table-block"],
  对比: ["comparison-table-block", "before-after-slider", "pricing-matrix"],
  方案: ["comparison-table-block", "pricing-matrix", "dual-pricing"],
  横幅: ["cta-ambient-banner"],
  页脚: ["site-footer-matrix"],
  订阅: ["site-footer-matrix", "billing-subscription-block", "newsletter-section"],
  侧栏: ["app-shell-sidebar", "bounce-sidebar", "assistant-sidebar"],
  等待: ["agent-wait-states", "dot-matrix-loader", "spinner"],
  思考中: ["agent-wait-states", "chain-of-thought"],
  检索中: ["agent-wait-states"],
  调用工具: ["agent-wait-states", "tool-call-timeline"],
  助手: ["assistant-sidebar", "ai-workspace", "voice-assistant-stage"],
  助手栏: ["assistant-sidebar"],
  上下文: ["assistant-sidebar", "token-usage-meter"],
  选中文字: ["assistant-sidebar"],
  copilot: ["assistant-sidebar"],
  生图: ["image-generation"],
  文生图: ["image-generation"],
  图片生成: ["image-generation"],
  画图: ["image-generation"],
  搜索框: ["morphing-search", "command-palette-block"],
  展开搜索: ["morphing-search"],
  卡套: ["card-folder"],
  银行卡: ["card-folder"],
  信用卡: ["card-folder"],
  虚拟卡: ["card-folder"],
  反馈: ["feedback-widget", "testimonials-wall"],
  意见反馈: ["feedback-widget"],
  反馈按钮: ["feedback-widget"],
  瀑布流: ["infinite-masonry"],
  无限滚动: ["infinite-masonry"],
  无限加载: ["infinite-masonry"],
  图库: ["infinite-masonry", "image-viewer"],
  虚拟列表: ["infinite-masonry"],
  可约时段: ["availability-scheduler"],
  预约: ["availability-scheduler"],
  排班: ["availability-scheduler"],
  营业时间: ["availability-scheduler"],
  工作时间: ["availability-scheduler"],
  "404": ["not-found-block"],
  找不到页面: ["not-found-block"],
  错误页: ["not-found-block"],
  页面不存在: ["not-found-block"],
  赛程: ["fixtures-board"],
  对阵: ["fixtures-board"],
  对阵图: ["fixtures-board"],
  淘汰赛: ["fixtures-board"],
  比赛: ["fixtures-board"],
  预测市场: ["prediction-market"],
  预测: ["prediction-market"],
  概率: ["prediction-market"],
  下注: ["prediction-market"],
  钱包: ["wallet-card", "token-swap"],
  余额: ["wallet-card"],
  资产: ["wallet-card", "token-swap"],
  兑换: ["token-swap"],
  交换: ["token-swap"],
  换币: ["token-swap"],
  swap: ["token-swap"],
  应用壳: ["app-shell-sidebar"],
  分析看板: ["analytics-dashboard-block"],
  账单: ["billing-subscription-block"],
  配额: ["billing-subscription-block"],
  支付方式: ["billing-subscription-block"],
  引导: ["onboarding-wizard"],
  向导: ["onboarding-wizard"],
  成员: ["team-rbac-panel"],
  权限: ["team-rbac-panel"],
  角色: ["team-rbac-panel"],
  审计: ["audit-log-timeline"],
  操作记录: ["audit-log-timeline"],
  工作流: ["workflow-node-canvas"],
  画布: ["workflow-node-canvas"],
  评测: ["eval-benchmark-matrix"],
  知识库: ["knowledge-base-manager"],
  切片: ["knowledge-base-manager"],
  召回: ["knowledge-base-manager"],
  语音: ["voice-assistant-stage", "voice-orb", "voice-note"],
  录音: ["voice-note"],
  验证码: ["otp-input"],
  转写: ["voice-assistant-stage"],
  展陈: ["oriental-exhibition-hero", "artifact-collection-wall"],
  典藏: ["artifact-collection-wall"],
  器物: ["artifact-collection-wall", "oriental"],
  工序: ["craft-process-timeline"],
  工艺: ["craft-process-timeline"],
  对页: ["atelier-editorial-split"],
};

function normalize(text) {
  return String(text ?? "").toLowerCase();
}

function tokenize(query) {
  return normalize(query)
    .split(/[\s,，。、;；:：/|]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

function cjkBigrams(token) {
  const chars = Array.from(token).filter((ch) => /[㐀-鿿]/.test(ch));
  const grams = [];
  for (let i = 0; i < chars.length - 1; i++) grams.push(chars[i] + chars[i + 1]);
  return grams;
}

function toSummary(item, baseUrl) {
  const meta = item.meta ?? {};
  return {
    name: item.name,
    slug: meta.slug ?? item.name,
    title: item.title,
    description: item.description,
    section: meta.section,
    sectionLabel: SECTION_LABEL[meta.section] ?? meta.section,
    code: meta.code,
    tier: meta.tier,
    exports: meta.exports ?? [],
    docs: meta.section ? `${baseUrl}/components/${meta.section}/${meta.slug}` : undefined,
    install: `npx shadcn@latest add ${baseUrl}/r/${item.name}.json`,
  };
}

/** 对单个组件计算检索得分 */
export function scoreItem(summary, query) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return 1;
  const fields = {
    name: normalize(`${summary.name} ${summary.slug}`),
    title: normalize(summary.title),
    exports: normalize(summary.exports.join(" ")),
    description: normalize(summary.description),
    section: normalize(`${summary.section} ${summary.sectionLabel} ${summary.code}`),
  };
  let score = 0;
  const scoreTerm = (term, weight) => {
    if (!term) return;
    if (fields.name === term || summary.slug === term) score += 20 * weight;
    else if (fields.name.includes(term)) score += 10 * weight;
    if (fields.title.includes(term)) score += 8 * weight;
    if (fields.exports.includes(term)) score += 6 * weight;
    if (fields.section.includes(term)) score += 4 * weight;
    if (fields.description.includes(term)) score += 3 * weight;
  };
  for (const token of tokens) {
    scoreTerm(token, 1);
    for (const [key, synonyms] of Object.entries(SYNONYMS)) {
      if (token.includes(key)) synonyms.forEach((s) => scoreTerm(s, 0.6));
    }
    if (/[㐀-鿿]/.test(token) && Array.from(token).length > 2) {
      for (const gram of cjkBigrams(token)) {
        if (fields.title.includes(gram)) score += 1.5;
        if (fields.description.includes(gram)) score += 1;
      }
    }
  }
  return Math.round(score * 10) / 10;
}

function jsonResult(data) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
  };
}

function errorResult(message) {
  return { isError: true, content: [{ type: "text", text: message }] };
}

/**
 * 创建 Linyi UI MCP 服务实例（未连接传输层）。
 * @param {{ dataSource?: ReturnType<typeof createDataSource>, registryDir?: string, baseUrl?: string }} [options]
 */
export function createServer(options = {}) {
  const source = options.dataSource ?? createDataSource(options);
  const baseUrl = source.baseUrl;
  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    {
      instructions:
        "Linyi UI 组件库的官方 MCP 服务。先用 search_components 按场景或名称检索组件，再用 get_component 获取源码、属性契约与安装命令；生成界面前调用 get_design_rules 遵守设计与文案规范，需要切换主题或密度时调用 list_presets。",
    }
  );

  async function loadSummaries() {
    const registry = await source.readJson("registry.json");
    return registry.items.filter((item) => item.meta?.section).map((item) => toSummary(item, baseUrl));
  }

  server.registerTool(
    "search_components",
    {
      title: "检索组件",
      description:
        "按使用场景、中文或英文名称、导出符号检索 Linyi UI 组件，可按分类与授权筛选。返回组件名、说明、分类、导出符号、文档与安装命令。",
      inputSchema: {
        query: z.string().optional().describe("检索词，如「数据表格」「弹窗确认」「chart」「prompt input」；留空时列出全部"),
        section: z
          .enum(["ui", "motion", "oriental", "agents", "blocks"])
          .optional()
          .describe("分类：ui 基础原语 / motion 动效组件 / oriental 东方雅集 / agents AI 代理 / blocks 业务区块"),
        tier: z.enum(["free", "pro"]).optional().describe("授权：free 免费开源 / pro 付费"),
        limit: z.number().int().min(1).max(50).optional().describe("返回数量上限，默认 10"),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ query, section, tier, limit }) => {
      try {
        const summaries = await loadSummaries();
        const filtered = summaries.filter(
          (s) => (!section || s.section === section) && (!tier || s.tier === tier)
        );
        const ranked = filtered
          .map((s) => ({ ...s, score: scoreItem(s, query ?? "") }))
          .filter((s) => s.score > 0)
          .sort((a, b) => b.score - a.score || a.code.localeCompare(b.code, "en", { numeric: true }));
        const max = limit ?? 10;
        return jsonResult({
          query: query ?? "",
          total: ranked.length,
          results: ranked.slice(0, max),
        });
      } catch (err) {
        return errorResult(`检索失败：${err.message}`);
      }
    }
  );

  server.registerTool(
    "get_component",
    {
      title: "获取组件详情",
      description:
        "按注册名、slug、中文名或编号（如 U.04）获取单个组件的完整源码、属性契约（导出符号、属性类型与默认值）、最小可编译示例、依赖与安装命令。",
      inputSchema: {
        name: z.string().min(1).describe("组件注册名或 slug（如 data-table），也可传中文名或编号"),
        includeSource: z.boolean().optional().describe("是否返回完整源码，默认 true"),
        includeBaseUiProps: z.boolean().optional().describe("属性表是否包含 @base-ui/react 原语属性，默认 true"),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ name, includeSource, includeBaseUiProps }) => {
      try {
        const summaries = await loadSummaries();
        const key = normalize(name).trim();
        const match =
          summaries.find((s) => s.name === key || s.slug === key) ??
          summaries.find((s) => normalize(s.code) === key || normalize(s.title) === key) ??
          summaries.find((s) => normalize(s.title).includes(key));
        if (!match) {
          const suggestions = summaries
            .map((s) => ({ name: s.name, title: s.title, score: scoreItem(s, name) }))
            .filter((s) => s.score >= 5)
            .sort((a, b) => b.score - a.score)
            .slice(0, 5);
          return errorResult(
            `未找到组件「${name}」。${
              suggestions.length
                ? `相近组件：${suggestions.map((s) => `${s.name}（${s.title}）`).join("、")}`
                : "可先调用 search_components 检索。"
            }`
          );
        }
        const item = await source.readJson(`${match.name}.json`);
        const api = item.meta?.api;
        const keepBaseUi = includeBaseUiProps ?? true;
        const components = (api?.components ?? []).map((c) => ({
          ...c,
          props: keepBaseUi ? c.props : c.props.filter((p) => p.source !== "base-ui"),
        }));
        const file = item.files?.[0];
        const isPro = item.meta?.tier === "pro";
        let componentSource;
        if (!isPro) {
          componentSource = includeSource === false ? undefined : file?.content;
        } else if (includeSource !== false && typeof source.readProFile === "function") {
          const privateItem = await source.readProFile(match.name);
          componentSource = privateItem?.files?.[0]?.content;
        }
        const data = {
          ...match,
          specs: item.meta?.specs ?? [],
          dependencies: item.dependencies ?? [],
          registryDependencies: item.registryDependencies ?? [],
          target: file?.target,
          install: isPro
            ? {
                note: "Pro 组件不提供公开源码直链。注册 @linyi-ui-pro 并设置 LINYI_PRO_TOKEN 后，从私有清单安装。",
                registries: {
                  "@linyi-ui-pro": "${LINYI_PRO_REGISTRY_URL}/{name}.json",
                },
                env: ["LINYI_PRO_TOKEN"],
                theme: `npx shadcn@latest add ${baseUrl}/r/linyi-theme.json`,
                importPath: `@/components/linyi/${match.name}`,
              }
            : {
                npm: `npx shadcn@latest add ${baseUrl}/r/${match.name}.json`,
                pnpm: `pnpm dlx shadcn@latest add ${baseUrl}/r/${match.name}.json`,
                bun: `bunx --bun shadcn@latest add ${baseUrl}/r/${match.name}.json`,
                yarn: `yarn dlx shadcn@latest add ${baseUrl}/r/${match.name}.json`,
                theme: `npx shadcn@latest add ${baseUrl}/r/linyi-theme.json`,
                importPath: `@/components/linyi/${match.name}`,
              },
          api: api
            ? {
                primary: api.primary,
                exports: api.exports,
                example: api.example,
                exampleVerified: api.exampleVerified,
                components,
              }
            : null,
          ...(isPro
            ? {
                licenseRequired: true,
                docs: item.meta?.docs ?? match.docs,
              }
            : {}),
          source: componentSource,
        };
        return jsonResult(data);
      } catch (err) {
        return errorResult(`读取组件失败：${err.message}`);
      }
    }
  );

  server.registerTool(
    "get_design_rules",
    {
      title: "获取设计规范",
      description:
        "返回 Linyi UI 的设计、写作与工程规范。正文在 docs/规范，按主题读取：文案、产品原则、视觉、动效、反模式、无障碍、组件契约、测试、回填、踩过的坑、导航口径、写法与状态表达、样式变量及代理接入说明。",
      inputSchema: {
        topic: z
          .enum([
            "all",
            "copy",
            "principles",
            "visual",
            "motion",
            "anti-patterns",
            "a11y",
            "engineering",
            "quality",
            "workflow",
            "pitfalls",
            "content",
            "reference",
            "tokens",
            "agents",
          ])
          .optional()
          .describe("规范主题，默认 all（不含 agents 接入说明）"),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ topic }) => {
      try {
        const rules = await source.readJson("design-rules.json");
        const wanted = topic ?? "all";
        const topics =
          wanted === "all"
            ? rules.topics.filter((t) => t.id !== "agents")
            : rules.topics.filter((t) => t.id === wanted);
        return jsonResult({
          source: rules.source,
          availableTopics: rules.topics.map((t) => ({ id: t.id, title: t.title })),
          topics,
        });
      } catch (err) {
        return errorResult(`读取设计规范失败：${err.message}`);
      }
    }
  );

  server.registerTool(
    "list_presets",
    {
      title: "列出主题预设",
      description:
        "列出浅色东方素宣、深色端砚黑漆，以及组件级信息密度变量。密度由表格或工作区容器上的 data-density 控制，不作为全站开关。",
      inputSchema: {
        mode: z.enum(["light", "dark"]).optional().describe("按明暗筛选"),
        includeVariables: z.boolean().optional().describe("是否返回全部样式变量，默认 false"),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ mode, includeVariables }) => {
      try {
        const presets = await source.readJson("presets.json");
        const themes = presets.themes
          .filter((t) => !mode || t.mode === mode)
          .map(({ variables, ...rest }) => ({
            ...rest,
            variableCount: Object.keys(variables).length,
            ...(includeVariables ? { variables } : {}),
          }));
        return jsonResult({
          install: presets.install,
          usage: presets.usage,
          themes,
          densities: presets.densities,
        });
      } catch (err) {
        return errorResult(`读取主题预设失败：${err.message}`);
      }
    }
  );

  return server;
}
