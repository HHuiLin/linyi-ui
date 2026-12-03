import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "bloom-menu",
  section: "motion",
  code: "M.47",
  name: "花瓣展开菜单",
  summary: "圆形按钮点开后，几个操作沿圆弧或整圈错峰弹出，适合移动端的添加附件、快捷发布入口。",
  tier: "free",
  since: "2026-12-01",
  stageWidth: "narrow",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  params: [
    {
      key: "layout",
      label: "展开方式",
      type: "select",
      options: [
        { value: "arc", label: "上半圆" },
        { value: "circle", label: "整圈" },
      ],
      defaultValue: "arc",
    },
    { key: "radius", label: "半径", type: "range", min: 56, max: 110, step: 2, unit: "px", defaultValue: 76 },
  ],
  specs: [
    {
      label: "错峰展开",
      content: "花瓣按 startAngle 到 endAngle 排布，每片延迟 30ms 用 SPRING_SNAPPY 弹出，只动 transform 与 opacity。",
    },
    {
      label: "菜单语义",
      content: "触发按钮带 aria-expanded 与 aria-haspopup，花瓣为 menuitem；方向键移动，Home/End 跳首尾，Esc 收起并还焦点。",
    },
    {
      label: "收起状态",
      content: "收起时整组设为 inert，退出动画照常播放但不可聚焦；点击外部收起，open 可受控。",
    },
  ],
};
