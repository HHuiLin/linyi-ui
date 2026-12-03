import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "border-beam",
  section: "motion",
  code: "M.43",
  name: "边框流光轨",
  summary: "一小段光沿容器边框循环绕行，可叠两条错开相位，用来标出页面上唯一的主推卡片。",
  tier: "free",
  since: "2026-12-01",
  dependencies: [],
  registryDependencies: ["linyi-theme"],
  params: [
    { key: "size", label: "光束长度", type: "range", min: 32, max: 160, step: 8, unit: "px", defaultValue: 72 },
    { key: "duration", label: "绕行时长", type: "range", min: 2, max: 12, step: 1, unit: "s", defaultValue: 6 },
    { key: "dual", label: "双光束", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "即插即用",
      content: "放进任意 relative 且有圆角的容器，自动继承圆角，只占边框宽度，不挡内容点击。",
    },
    {
      label: "CSS 绕行",
      content: "光束沿 offset-path 的圆角矩形移动，动画只改 offset-distance；delay 与 reverse 用于多条光束错开。",
    },
    {
      label: "克制使用",
      content: "按规范每页只放在 1–2 处主操作上；开启减弱动效时直接隐藏。",
    },
  ],
};
