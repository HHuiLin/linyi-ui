import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "kbd",
  section: "ui",
  code: "U.48",
  name: "按键",
  summary: "画出一枚键盘按键，能嵌进列表行和按钮，自己不接收点击。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "narrow",
  dependencies: [],
  registryDependencies: ["cn", "linyi-theme"],
  specs: [
    {
      label: "按键外形",
      content: "1px 细边和浅底，高度约 20px。指针事件关掉，避免挡住外层按钮。",
    },
    {
      label: "成组",
      content: "KbdGroup 把多枚按键排在一行，中间留出小间隙。",
    },
    {
      label: "嵌套",
      content: "放进按钮或列表行时，外层仍可 Tab 聚焦，回车或空格照常触发。",
    },
  ],
};
