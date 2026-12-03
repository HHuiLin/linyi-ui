import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "notification-bell",
  section: "motion",
  code: "M.56",
  name: "通知铃铛",
  summary: "未读变多时从铃铛顶部摆一下，角标数字滚进来，点一下清零。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "narrow",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  specs: [
    {
      label: "未读才摆",
      content: "未读数变大时，铃铛以顶部为轴摆一下，角标从肩部弹出，数字按位滚入。变小或清零时不摆。",
    },
    {
      label: "点一下清零",
      content: "按下后把未读数交给 onCountChange(0)。受控时只回调，角标等外部把 count 改成 0 再收回。",
    },
    {
      label: "减弱动效",
      content: "减少动态效果时铃铛不旋转，角标只改透明度，数字直接换成新的。按钮名字会带上未读条数。",
    },
  ],
};
