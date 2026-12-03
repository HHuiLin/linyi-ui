import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "avatar-group",
  section: "motion",
  code: "M.16",
  name: "头像叠组",
  summary: "悬停平滑散开并显示成员标识。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion"],
  registryDependencies: [],
  specs: [
    {
      label: "弹性散开",
      content: "指针悬停或键盘聚焦任意头像时，相邻间距以弹性曲线平滑展开并抬升当前节点。",
    },
    {
      label: "溢出折叠",
      content: "通过 max 控制最大显示数量，超出成员自动聚合为 +N 胶囊并展示剩余名单。",
    },
    {
      label: "双端可达",
      content: "同时响应 hover 与 focus/blur，键盘 Tab 遍历即可逐项浮现成员标识。",
    },
  ],
};
