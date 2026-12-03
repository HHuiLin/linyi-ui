import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "morphing-dialog",
  section: "motion",
  code: "M.41",
  name: "共享变形弹层",
  summary: "点击卡片后，卡片本身放大成居中的详情浮层，封面和标题沿原位置过渡，适合作品集与展品详情。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    {
      label: "共享元素",
      content: "触发卡片与浮层共用 layoutId，MorphingDialogShared 让封面、标题等子元素各自对应变形，过渡用 SPRING_SMOOTH。",
    },
    {
      label: "对话框语义",
      content: "浮层为 role=dialog 且 aria-modal，标题与描述自动关联；打开时锁定滚动并把焦点移入，Tab 在浮层内循环。",
    },
    {
      label: "关闭",
      content: "Esc、遮罩与关闭按钮都能关闭，关闭后焦点回到触发卡片；开启减弱动效时直接切换不做变形。",
    },
  ],
};
