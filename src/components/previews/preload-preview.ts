"use client";

import type { CatalogSection } from "@/data/catalog";
import { preloadPage } from "@/components/pages/page-renderer";
import { preloadTemplate } from "@/components/templates/template-renderer";

export { preloadPage, preloadTemplate };

type DemoLoader = () => Promise<unknown>;

const warmedKeys = new Set<string>();

/**
 * 轻量按需预热映射：与各 `*-previews.tsx` 指向完全相同的动态导入目标，
 * 打包器复用已有按需代码块，仅在悬停或键盘聚焦时提前触发下载，不增加首屏执行成本。
 */
const DEMO_LOADERS: Record<string, DemoLoader> = {
  // ui
  "ui/button": () => import("@/registry/ui/button/demo"),
  "ui/input": () => import("@/registry/ui/input/demo"),
  "ui/badge": () => import("@/registry/ui/badge/demo"),
  "ui/switch": () => import("@/registry/ui/switch/demo"),
  "ui/tabs": () => import("@/registry/ui/tabs/demo"),
  "ui/slider": () => import("@/registry/ui/slider/demo"),
  "ui/dialog": () => import("@/registry/ui/dialog/demo"),
  "ui/dropdown-menu": () => import("@/registry/ui/dropdown-menu/demo"),
  "ui/select": () => import("@/registry/ui/select/demo"),
  "ui/tooltip": () => import("@/registry/ui/tooltip/demo"),
  "ui/checkbox": () => import("@/registry/ui/checkbox/demo"),
  "ui/radio-group": () => import("@/registry/ui/radio-group/demo"),
  "ui/textarea": () => import("@/registry/ui/textarea/demo"),
  "ui/field": () => import("@/registry/ui/field/demo"),
  "ui/number-field": () => import("@/registry/ui/number-field/demo"),
  "ui/popover": () => import("@/registry/ui/popover/demo"),
  "ui/alert-dialog": () => import("@/registry/ui/alert-dialog/demo"),
  "ui/hover-card": () => import("@/registry/ui/hover-card/demo"),
  "ui/sheet": () => import("@/registry/ui/sheet/demo"),
  "ui/context-menu": () => import("@/registry/ui/context-menu/demo"),
  "ui/accordion": () => import("@/registry/ui/accordion/demo"),
  "ui/toggle-group": () => import("@/registry/ui/toggle-group/demo"),
  "ui/scroll-area": () => import("@/registry/ui/scroll-area/demo"),
  "ui/card": () => import("@/registry/ui/card/demo"),
  "ui/avatar": () => import("@/registry/ui/avatar/demo"),
  "ui/progress": () => import("@/registry/ui/progress/demo"),
  "ui/separator": () => import("@/registry/ui/separator/demo"),
  "ui/skeleton": () => import("@/registry/ui/skeleton/demo"),
  "ui/empty-state": () => import("@/registry/ui/empty-state/demo"),
  "ui/combobox": () => import("@/registry/ui/combobox/demo"),
  "ui/tag-input": () => import("@/registry/ui/tag-input/demo"),
  "ui/calendar": () => import("@/registry/ui/calendar/demo"),
  "ui/date-picker": () => import("@/registry/ui/date-picker/demo"),
  "ui/toast": () => import("@/registry/ui/toast/demo"),
  "ui/drawer": () => import("@/registry/ui/drawer/demo"),
  "ui/navigation-menu": () => import("@/registry/ui/navigation-menu/demo"),
  "ui/tree-view": () => import("@/registry/ui/tree-view/demo"),
  "ui/resizable-panels": () => import("@/registry/ui/resizable-panels/demo"),
  "ui/password-input": () => import("@/registry/ui/password-input/demo"),
  "ui/formatted-input": () => import("@/registry/ui/formatted-input/demo"),
  "ui/rating": () => import("@/registry/ui/rating/demo"),
  "ui/copy-field": () => import("@/registry/ui/copy-field/demo"),
  "ui/color-picker": () => import("@/registry/ui/color-picker/demo"),
  "ui/mention-input": () => import("@/registry/ui/mention-input/demo"),
  "ui/button-group": () => import("@/registry/ui/button-group/demo"),
  "ui/input-group": () => import("@/registry/ui/input-group/demo"),
  "ui/item": () => import("@/registry/ui/item/demo"),
  "ui/kbd": () => import("@/registry/ui/kbd/demo"),
  "ui/spinner": () => import("@/registry/ui/spinner/demo"),
  "ui/native-select": () => import("@/registry/ui/native-select/demo"),
  "ui/aspect-ratio": () => import("@/registry/ui/aspect-ratio/demo"),
  // motion
  "motion/liquid-glass-lens": () => import("@/registry/motion/liquid-glass-lens/demo"),
  "motion/liquid-glass-button": () => import("@/registry/motion/liquid-glass-button/demo"),
  "motion/bookshelf": () => import("@/registry/motion/bookshelf/demo"),
  "motion/before-after-slider": () => import("@/registry/motion/before-after-slider/demo"),
  "motion/anodized-metal-card": () => import("@/registry/motion/anodized-metal-card/demo"),
  "motion/refraction-dock": () => import("@/registry/motion/refraction-dock/demo"),
  "motion/segmented-control": () => import("@/registry/motion/segmented-control/demo"),
  "motion/dropdown-menu": () => import("@/registry/motion/dropdown-menu/demo"),
  "motion/timeline": () => import("@/registry/motion/timeline/demo"),
  "motion/animated-alert": () => import("@/registry/motion/animated-alert/demo"),
  "motion/collapsible": () => import("@/registry/motion/collapsible/demo"),
  "motion/arc-picker": () => import("@/registry/motion/arc-picker/demo"),
  "motion/tilt-card": () => import("@/registry/motion/tilt-card/demo"),
  "motion/color-selector": () => import("@/registry/motion/color-selector/demo"),
  "motion/pagination": () => import("@/registry/motion/pagination/demo"),
  "motion/avatar-group": () => import("@/registry/motion/avatar-group/demo"),
  "motion/breadcrumb": () => import("@/registry/motion/breadcrumb/demo"),
  "motion/stepper": () => import("@/registry/motion/stepper/demo"),
  "motion/number-ticker": () => import("@/registry/motion/number-ticker/demo"),
  "motion/toast-stack": () => import("@/registry/motion/toast-stack/demo"),
  "motion/range-slider": () => import("@/registry/motion/range-slider/demo"),
  "motion/animated-badge": () => import("@/registry/motion/animated-badge/demo"),
  "motion/liquid-switch": () => import("@/registry/motion/liquid-switch/demo"),
  "motion/theme-toggle": () => import("@/registry/motion/theme-toggle/demo"),
  "motion/sound-pad": () => import("@/registry/motion/sound-pad/demo"),
  "motion/hold-to-confirm": () => import("@/registry/motion/hold-to-confirm/demo"),
  "motion/sparkline-chart": () => import("@/registry/motion/sparkline-chart/demo"),
  "motion/morphing-text": () => import("@/registry/motion/morphing-text/demo"),
  "motion/swipe-card-stack": () => import("@/registry/motion/swipe-card-stack/demo"),
  "motion/bar-chart": () => import("@/registry/motion/bar-chart/demo"),
  "motion/area-chart": () => import("@/registry/motion/area-chart/demo"),
  "motion/donut-chart": () => import("@/registry/motion/donut-chart/demo"),
  "motion/download-button": () => import("@/registry/motion/download-button/demo"),
  "motion/text-shimmer": () => import("@/registry/motion/text-shimmer/demo"),
  "motion/text-scramble": () => import("@/registry/motion/text-scramble/demo"),
  "motion/word-rotate": () => import("@/registry/motion/word-rotate/demo"),
  "motion/scroll-text-reveal": () => import("@/registry/motion/scroll-text-reveal/demo"),
  "motion/marquee": () => import("@/registry/motion/marquee/demo"),
  "motion/scroll-progress": () => import("@/registry/motion/scroll-progress/demo"),
  "motion/sticky-scroll-reveal": () => import("@/registry/motion/sticky-scroll-reveal/demo"),
  "motion/morphing-dialog": () => import("@/registry/motion/morphing-dialog/demo"),
  "motion/spotlight-card": () => import("@/registry/motion/spotlight-card/demo"),
  "motion/border-beam": () => import("@/registry/motion/border-beam/demo"),
  "motion/magnetic-button": () => import("@/registry/motion/magnetic-button/demo"),
  "motion/device-mockup": () => import("@/registry/motion/device-mockup/demo"),
  "motion/animated-list": () => import("@/registry/motion/animated-list/demo"),
  "motion/bloom-menu": () => import("@/registry/motion/bloom-menu/demo"),
  "motion/kanban-board": () => import("@/registry/motion/kanban-board/demo"),
  "motion/funnel-chart": () => import("@/registry/motion/funnel-chart/demo"),
  "motion/wheel-picker": () => import("@/registry/motion/wheel-picker/demo"),
  "motion/sortable-stack": () => import("@/registry/motion/sortable-stack/demo"),
  "motion/pull-to-refresh": () => import("@/registry/motion/pull-to-refresh/demo"),
  "motion/bouncy-accordion": () => import("@/registry/motion/bouncy-accordion/demo"),
  "motion/copy-button": () => import("@/registry/motion/copy-button/demo"),
  "motion/send-button": () => import("@/registry/motion/send-button/demo"),
  "motion/notification-bell": () => import("@/registry/motion/notification-bell/demo"),
  "motion/image-viewer": () => import("@/registry/motion/image-viewer/demo"),
  "motion/qr-code": () => import("@/registry/motion/qr-code/demo"),
  "motion/preview-rail": () => import("@/registry/motion/preview-rail/demo"),
  "motion/cylinder-carousel": () => import("@/registry/motion/cylinder-carousel/demo"),
  "motion/shader-background": () => import("@/registry/motion/shader-background/demo"),
  "motion/wave-reveal": () => import("@/registry/motion/wave-reveal/demo"),
  "motion/action-swap": () => import("@/registry/motion/action-swap/demo"),
  "motion/expandable-control": () => import("@/registry/motion/expandable-control/demo"),
  "motion/arrow-cta-button": () => import("@/registry/motion/arrow-cta-button/demo"),
  "motion/morphing-tabs": () => import("@/registry/motion/morphing-tabs/demo"),
  "motion/bounce-sidebar": () => import("@/registry/motion/bounce-sidebar/demo"),
  "motion/swipeable-list": () => import("@/registry/motion/swipeable-list/demo"),
  "motion/overflow-actions": () => import("@/registry/motion/overflow-actions/demo"),
  "motion/card-dealer": () => import("@/registry/motion/card-dealer/demo"),
  "motion/like-button": () => import("@/registry/motion/like-button/demo"),
  "motion/bookmark-button": () => import("@/registry/motion/bookmark-button/demo"),
  "motion/upvote-button": () => import("@/registry/motion/upvote-button/demo"),
  "motion/follow-button": () => import("@/registry/motion/follow-button/demo"),
  "motion/cart-button": () => import("@/registry/motion/cart-button/demo"),
  "motion/delete-button": () => import("@/registry/motion/delete-button/demo"),
  "motion/refresh-button": () => import("@/registry/motion/refresh-button/demo"),
  "motion/share-button": () => import("@/registry/motion/share-button/demo"),
  "motion/mute-toggle": () => import("@/registry/motion/mute-toggle/demo"),
  "motion/lock-toggle": () => import("@/registry/motion/lock-toggle/demo"),
  "motion/status-icon": () => import("@/registry/motion/status-icon/demo"),
  "motion/message-status": () => import("@/registry/motion/message-status/demo"),
  "motion/reaction-picker": () => import("@/registry/motion/reaction-picker/demo"),
  "motion/poll-vote": () => import("@/registry/motion/poll-vote/demo"),
  "motion/confetti-burst": () => import("@/registry/motion/confetti-burst/demo"),
  "motion/click-burst": () => import("@/registry/motion/click-burst/demo"),
  "motion/uptime-bar": () => import("@/registry/motion/uptime-bar/demo"),
  "motion/candlestick-chart": () => import("@/registry/motion/candlestick-chart/demo"),
  "motion/order-book": () => import("@/registry/motion/order-book/demo"),
  "motion/depth-heatmap": () => import("@/registry/motion/depth-heatmap/demo"),
  "motion/volume-profile": () => import("@/registry/motion/volume-profile/demo"),
  "motion/target-fan-chart": () => import("@/registry/motion/target-fan-chart/demo"),
  "motion/line-chart": () => import("@/registry/motion/line-chart/demo"),
  "motion/sankey-chart": () => import("@/registry/motion/sankey-chart/demo"),
  "motion/treemap-chart": () => import("@/registry/motion/treemap-chart/demo"),
  "motion/heat-calendar": () => import("@/registry/motion/heat-calendar/demo"),
  "motion/returns-calendar": () => import("@/registry/motion/returns-calendar/demo"),
  "motion/bump-chart": () => import("@/registry/motion/bump-chart/demo"),
  "motion/composition-chart": () => import("@/registry/motion/composition-chart/demo"),
  // oriental
  "oriental/ru-kiln-surface": () => import("@/registry/oriental/ru-kiln-surface/demo"),
  "oriental/lattice-aperture": () => import("@/registry/oriental/lattice-aperture/demo"),
  "oriental/inlay-stele": () => import("@/registry/oriental/inlay-stele/demo"),
  "oriental/cinnabar-seal": () => import("@/registry/oriental/cinnabar-seal/demo"),
  "oriental/rubbing-reveal": () => import("@/registry/oriental/rubbing-reveal/demo"),
  "oriental/bamboo-slips-ledger": () => import("@/registry/oriental/bamboo-slips-ledger/demo"),
  "oriental/nacre-mirror-stage": () => import("@/registry/oriental/nacre-mirror-stage/demo"),
  "oriental/caisson-compass": () => import("@/registry/oriental/caisson-compass/demo"),
  "oriental/tea-whisk-ripple": () => import("@/registry/oriental/tea-whisk-ripple/demo"),
  "oriental/butterfly-folio": () => import("@/registry/oriental/butterfly-folio/demo"),
  "oriental/song-mist-hero": () => import("@/registry/oriental/song-mist-hero/demo"),
  "oriental/jade-translucency-pad": () => import("@/registry/oriental/jade-translucency-pad/demo"),
  "oriental/silk-brocade-card": () => import("@/registry/oriental/silk-brocade-card/demo"),
  "oriental/carved-lacquer-card": () => import("@/registry/oriental/carved-lacquer-card/demo"),
  "oriental/duobaoge-bento": () => import("@/registry/oriental/duobaoge-bento/demo"),
  "oriental/dynasty-palette-studio": () => import("@/registry/oriental/dynasty-palette-studio/demo"),
  "oriental/ink-tones": () => import("@/registry/oriental/ink-tones/demo"),
  "oriental/ink-button": () => import("@/registry/oriental/ink-button/demo"),
  "oriental/brush-reveal": () => import("@/registry/oriental/brush-reveal/demo"),
  "oriental/seal-badge": () => import("@/registry/oriental/seal-badge/demo"),
  "oriental/ink-ring": () => import("@/registry/oriental/ink-ring/demo"),
  "oriental/ink-paper": () => import("@/registry/oriental/ink-paper/demo"),
  "oriental/scroll-roller": () => import("@/registry/oriental/scroll-roller/demo"),
  "oriental/xuan-divider": () => import("@/registry/oriental/xuan-divider/demo"),
  "oriental/vertical-colophon": () => import("@/registry/oriental/vertical-colophon/demo"),
  "oriental/gongbi-frame": () => import("@/registry/oriental/gongbi-frame/demo"),
  // agents
  "agents/voice-orb": () => import("@/registry/agents/voice-orb/demo"),
  "agents/dot-matrix-loader": () => import("@/registry/agents/dot-matrix-loader/demo"),
  "agents/prompt-input": () => import("@/registry/agents/prompt-input/demo"),
  "agents/approval-card": () => import("@/registry/agents/approval-card/demo"),
  "agents/file-diff": () => import("@/registry/agents/file-diff/demo"),
  "agents/tool-result": () => import("@/registry/agents/tool-result/demo"),
  "agents/streaming-response": () => import("@/registry/agents/streaming-response/demo"),
  "agents/todo-list": () => import("@/registry/agents/todo-list/demo"),
  "agents/message-bubble": () => import("@/registry/agents/message-bubble/demo"),
  "agents/code-block": () => import("@/registry/agents/code-block/demo"),
  "agents/citations": () => import("@/registry/agents/citations/demo"),
  "agents/agent-activity": () => import("@/registry/agents/agent-activity/demo"),
  "agents/reasoning-tree": () => import("@/registry/agents/reasoning-tree/demo"),
  "agents/model-selector": () => import("@/registry/agents/model-selector/demo"),
  "agents/artifact-split": () => import("@/registry/agents/artifact-split/demo"),
  "agents/rag-panel": () => import("@/registry/agents/rag-panel/demo"),
  "agents/agent-kanban": () => import("@/registry/agents/agent-kanban/demo"),
  "agents/prompt-library": () => import("@/registry/agents/prompt-library/demo"),
  "agents/markdown-renderer": () => import("@/registry/agents/markdown-renderer/demo"),
  "agents/token-usage-meter": () => import("@/registry/agents/token-usage-meter/demo"),
  "agents/chain-of-thought": () => import("@/registry/agents/chain-of-thought/demo"),
  "agents/tool-call-timeline": () => import("@/registry/agents/tool-call-timeline/demo"),
  "agents/branch-switcher": () => import("@/registry/agents/branch-switcher/demo"),
  "agents/prompt-suggestions": () => import("@/registry/agents/prompt-suggestions/demo"),
  "agents/mcp-server-card": () => import("@/registry/agents/mcp-server-card/demo"),
  "agents/message-scroller": () => import("@/registry/agents/message-scroller/demo"),
  "agents/voice-note": () => import("@/registry/agents/voice-note/demo"),
  "agents/agent-wait-states": () => import("@/registry/agents/agent-wait-states/demo"),
  "agents/assistant-sidebar": () => import("@/registry/agents/assistant-sidebar/demo"),
  "agents/image-generation": () => import("@/registry/agents/image-generation/demo"),
  // blocks
  "blocks/ai-workspace": () => import("@/registry/blocks/ai-workspace/demo"),
  "blocks/dual-pricing": () => import("@/registry/blocks/dual-pricing/demo"),
  "blocks/bento-metrics": () => import("@/registry/blocks/bento-metrics/demo"),
  "blocks/dynamic-island": () => import("@/registry/blocks/dynamic-island/demo"),
  "blocks/command-palette-block": () => import("@/registry/blocks/command-palette-block/demo"),
  "blocks/notification-stack": () => import("@/registry/blocks/notification-stack/demo"),
  "blocks/project-folder": () => import("@/registry/blocks/project-folder/demo"),
  "blocks/floating-action-bar": () => import("@/registry/blocks/floating-action-bar/demo"),
  "blocks/file-upload": () => import("@/registry/blocks/file-upload/demo"),
  "blocks/otp-input": () => import("@/registry/blocks/otp-input/demo"),
  "blocks/pricing-matrix": () => import("@/registry/blocks/pricing-matrix/demo"),
  "blocks/roi-calculator": () => import("@/registry/blocks/roi-calculator/demo"),
  "blocks/hero-split": () => import("@/registry/blocks/hero-split/demo"),
  "blocks/feature-bento": () => import("@/registry/blocks/feature-bento/demo"),
  "blocks/auth-card": () => import("@/registry/blocks/auth-card/demo"),
  "blocks/settings-panel": () => import("@/registry/blocks/settings-panel/demo"),
  "blocks/testimonials-wall": () => import("@/registry/blocks/testimonials-wall/demo"),
  "blocks/changelog-feed": () => import("@/registry/blocks/changelog-feed/demo"),
  "blocks/beam-flow": () => import("@/registry/blocks/beam-flow/demo"),
  "blocks/data-table": () => import("@/registry/blocks/data-table/demo"),
  "blocks/hero-showcase-scroll": () => import("@/registry/blocks/hero-showcase-scroll/demo"),
  "blocks/hero-interactive-terminal": () => import("@/registry/blocks/hero-interactive-terminal/demo"),
  "blocks/logo-marquee-wall": () => import("@/registry/blocks/logo-marquee-wall/demo"),
  "blocks/security-section": () => import("@/registry/blocks/security-section/demo"),
  "blocks/contact-section": () => import("@/registry/blocks/contact-section/demo"),
  "blocks/newsletter-section": () => import("@/registry/blocks/newsletter-section/demo"),
  "blocks/team-section": () => import("@/registry/blocks/team-section/demo"),
  "blocks/integrations-section": () => import("@/registry/blocks/integrations-section/demo"),
  "blocks/steps-section": () => import("@/registry/blocks/steps-section/demo"),
  "blocks/stats-section": () => import("@/registry/blocks/stats-section/demo"),
  "blocks/faq-section": () => import("@/registry/blocks/faq-section/demo"),
  "blocks/navbar-block": () => import("@/registry/blocks/navbar-block/demo"),
  "blocks/feature-scroll-story": () => import("@/registry/blocks/feature-scroll-story/demo"),
  "blocks/comparison-table-block": () => import("@/registry/blocks/comparison-table-block/demo"),
  "blocks/cta-ambient-banner": () => import("@/registry/blocks/cta-ambient-banner/demo"),
  "blocks/site-footer-matrix": () => import("@/registry/blocks/site-footer-matrix/demo"),
  "blocks/app-shell-sidebar": () => import("@/registry/blocks/app-shell-sidebar/demo"),
  "blocks/analytics-dashboard-block": () => import("@/registry/blocks/analytics-dashboard-block/demo"),
  "blocks/billing-subscription-block": () => import("@/registry/blocks/billing-subscription-block/demo"),
  "blocks/onboarding-wizard": () => import("@/registry/blocks/onboarding-wizard/demo"),
  "blocks/team-rbac-panel": () => import("@/registry/blocks/team-rbac-panel/demo"),
  "blocks/audit-log-timeline": () => import("@/registry/blocks/audit-log-timeline/demo"),
  "blocks/agent-chat-shell": () => import("@/registry/blocks/agent-chat-shell/demo"),
  "blocks/workflow-node-canvas": () => import("@/registry/blocks/workflow-node-canvas/demo"),
  "blocks/eval-benchmark-matrix": () => import("@/registry/blocks/eval-benchmark-matrix/demo"),
  "blocks/knowledge-base-manager": () => import("@/registry/blocks/knowledge-base-manager/demo"),
  "blocks/voice-assistant-stage": () => import("@/registry/blocks/voice-assistant-stage/demo"),
  "blocks/oriental-exhibition-hero": () => import("@/registry/blocks/oriental-exhibition-hero/demo"),
  "blocks/artifact-collection-wall": () => import("@/registry/blocks/artifact-collection-wall/demo"),
  "blocks/craft-process-timeline": () => import("@/registry/blocks/craft-process-timeline/demo"),
  "blocks/atelier-editorial-split": () => import("@/registry/blocks/atelier-editorial-split/demo"),
  "blocks/not-found-block": () => import("@/registry/blocks/not-found-block/demo"),
  "blocks/fixtures-board": () => import("@/registry/blocks/fixtures-board/demo"),
  "blocks/prediction-market": () => import("@/registry/blocks/prediction-market/demo"),
  "blocks/wallet-card": () => import("@/registry/blocks/wallet-card/demo"),
  "blocks/token-swap": () => import("@/registry/blocks/token-swap/demo"),
  "blocks/morphing-search": () => import("@/registry/blocks/morphing-search/demo"),
  "blocks/card-folder": () => import("@/registry/blocks/card-folder/demo"),
  "blocks/feedback-widget": () => import("@/registry/blocks/feedback-widget/demo"),
  "blocks/infinite-masonry": () => import("@/registry/blocks/infinite-masonry/demo"),
  "blocks/availability-scheduler": () => import("@/registry/blocks/availability-scheduler/demo"),
};

export type PreloadSectionTarget = CatalogSection | "all" | "charts" | "sounds";

const SECTION_TOP_KEYS: Record<PreloadSectionTarget, readonly string[]> = {
  all: [
    "ui/button",
    "ui/input",
    "ui/badge",
    "ui/switch",
    "ui/tabs",
    "ui/slider",
  ],
  ui: [
    "ui/button",
    "ui/input",
    "ui/badge",
    "ui/switch",
    "ui/tabs",
    "ui/slider",
  ],
  motion: [
    "motion/liquid-glass-lens",
    "motion/liquid-glass-button",
    "motion/bookshelf",
    "motion/before-after-slider",
    "motion/anodized-metal-card",
    "motion/refraction-dock",
  ],
  oriental: [
    "oriental/ru-kiln-surface",
    "oriental/lattice-aperture",
    "oriental/inlay-stele",
    "oriental/cinnabar-seal",
    "oriental/rubbing-reveal",
    "oriental/bamboo-slips-ledger",
  ],
  agents: [
    "agents/voice-orb",
    "agents/dot-matrix-loader",
    "agents/prompt-input",
    "agents/approval-card",
    "agents/file-diff",
    "agents/tool-result",
  ],
  blocks: [
    "blocks/ai-workspace",
    "blocks/dual-pricing",
    "blocks/bento-metrics",
    "blocks/dynamic-island",
    "blocks/command-palette-block",
    "blocks/notification-stack",
  ],
  charts: [
    "motion/sparkline-chart",
    "motion/bar-chart",
    "motion/area-chart",
    "motion/donut-chart",
    "blocks/bento-metrics",
  ],
  sounds: [
    "motion/sound-pad",
    "motion/sparkline-chart",
    "motion/swipe-card-stack",
    "motion/download-button",
    "agents/voice-orb",
    "blocks/beam-flow",
  ],
};

function warmKey(key: string) {
  if (warmedKeys.has(key)) return;
  const loader = DEMO_LOADERS[key];
  if (!loader) return;
  warmedKeys.add(key);
  loader().catch(() => {
    warmedKeys.delete(key);
  });
}

export function preloadPreview(section: CatalogSection, slug: string) {
  warmKey(`${section}/${slug}`);
}

export function preloadSectionPreviews(target: PreloadSectionTarget) {
  const keys = SECTION_TOP_KEYS[target];
  if (!keys) return;
  for (const key of keys) {
    warmKey(key);
  }
}

export function preloadRoutePreviews(href: string) {
  const normalized = (href.split("#")[0]?.split("?")[0] ?? href).replace(/\/+$/, "") || "/";
  if (normalized === "/templates") {
    preloadTemplate("ai-landing");
  } else if (normalized.startsWith("/templates/")) {
    const slug = normalized.slice("/templates/".length).split("/")[0] ?? "";
    if (slug) preloadTemplate(slug);
  } else if (normalized.startsWith("/pages/")) {
    const slug = normalized.slice("/pages/".length).split("/")[0] ?? "";
    if (slug) preloadPage(slug);
  }
  if (normalized === "/components") {
    preloadSectionPreviews("all");
  } else if (normalized === "/blocks") {
    preloadSectionPreviews("blocks");
  } else if (normalized === "/charts") {
    preloadSectionPreviews("charts");
  } else if (normalized === "/sounds") {
    preloadSectionPreviews("sounds");
  } else if (normalized.startsWith("/components/")) {
    const rest = normalized.slice("/components/".length).split("/");
    const section = rest[0] as CatalogSection;
    if (rest.length === 1 && section in SECTION_TOP_KEYS) {
      preloadSectionPreviews(section);
    } else if (rest.length >= 2) {
      preloadPreview(section, rest[1]);
    }
  }
}
