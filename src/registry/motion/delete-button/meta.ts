import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "delete-button",
  section: "motion",
  code: "M.76",
  name: "删除按钮",
  summary: "单枚胶囊内展开取消与确认双圆钮，支持异步加载与画勾完成，再自动回到原位。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [],
  specs: [
    {
      label: "四态胶囊",
      content: "在原位依次走垃圾桶、取消与确认双圆钮、危险色旋转弧、画勾已删除四个阶段，容器按当前面实测宽度弹簧伸缩，完成后自动复位。",
    },
    {
      label: "防误删护栏",
      content: "展开确认态默认把焦点放到更安全的取消钮上；按 Escape、焦点移出胶囊或点击外部空白都自动收起，异步回调拒绝时退回静止并播报失败。",
    },
    {
      label: "触控与回退",
      content: "挂点按守卫与防误失焦处理，手机端竖滑不触发；减弱动效时跳过宽度弹簧、圆钮张开与旋转，直接以短促淡入呈现各阶段。",
    },
  ],
};
