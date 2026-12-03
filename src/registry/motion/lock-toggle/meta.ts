import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "lock-toggle",
  section: "motion",
  code: "M.80",
  name: "锁定开关",
  summary: "上锁时锁梁落位并带动锁体轻顿与钥匙拧转，解锁时反向弹起摆开。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    { key: "showLabel", label: "显示文字", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "锁梁起落与锁体轻顿",
      content: "上锁时锁梁回正下落并微过冲，落位瞬间带动锁体轻顿回弹，同时锁体填满实色并让钥匙孔拧转回正；解锁时按相反顺序弹出摆开。",
    },
    {
      label: "独立遮罩与前校验",
      content: "钥匙孔通过带唯一编号的 SVG 遮罩镂空，多实例并排不串罩；支持传入同步或异步切换前校验，拒绝时保持原态。",
    },
    {
      label: "防误触与无障碍",
      content: "按钮名称固定为锁定并通过 aria-pressed 报态，支持纯图标与带文字两态，接入点按守卫与减弱动效回退。",
    },
  ],
};
