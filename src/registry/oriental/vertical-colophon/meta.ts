import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "vertical-colophon",
  section: "oriental",
  code: "E.25",
  name: "竖排题跋卡",
  summary: "按古籍习惯自右向左竖排的题跋卡片，带落款与印章位置；卡片变窄时自动改为横排，也能手动切换。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["lucide-react"],
  registryDependencies: ["linyi-theme"],
  params: [
    {
      key: "direction",
      label: "阅读方向",
      type: "select",
      options: [
        { value: "auto", label: "自动" },
        { value: "vertical", label: "竖排" },
        { value: "horizontal", label: "横排" },
      ],
      defaultValue: "auto",
    },
  ],
  specs: [
    {
      label: "竖排版心",
      content: "竖排时用 writing-mode: vertical-rl，标题、正文、落款自右向左排列，版心高度由 height 控制。",
    },
    {
      label: "按宽度切换",
      content: "auto 模式用容器查询判断，卡片足够宽才竖排，放进窄侧栏或手机上自动横排，不会挤成一列一字。",
    },
    {
      label: "插槽与切换",
      content: "signature 与 seal 是落款和印章插槽；切换按钮带 aria-pressed，direction 可受控。",
    },
  ],
};
