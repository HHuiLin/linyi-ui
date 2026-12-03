import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "wallet-card",
  section: "blocks",
  code: "B.51",
  name: "钱包资产卡",
  summary: "钱包首页的总览卡：账户切换、总余额与涨跌、四个主要操作和可搜索的资产列表。",
  tier: "free",
  since: "2026-12-03",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "touch", "linyi-theme"],
  specs: [
    {
      label: "从按钮长出面板",
      content: "账户切换和搜索都从各自的按钮长成面板，同一时间只开一个，Esc 或点外面关闭，焦点回到按钮。账户菜单里每行可以复制地址，图标收成对勾。",
    },
    {
      label: "余额逐字换",
      content: "切换账户时余额逐字级联换，资产列表整体换一页；隐藏余额时数字换成圆点，资产金额一起隐藏，读屏只说「余额已隐藏」。",
    },
    {
      label: "搜索直接筛选",
      content: "搜索文字直接筛选下方资产，行的进出按位置补位。有未读通知时铃铛圆点轻微脉动，减弱动效时只显示圆点。",
    },
  ],
};
