import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "dropdown-menu",
  registryName: "motion-dropdown-menu",
  section: "motion",
  code: "M.08",
  name: "液态玻璃下拉菜单",
  summary: "可组合液态玻璃弹出菜单，带清晰快捷键分组。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion", "lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "跟手高亮", content: "菜单项悬停与键盘聚焦共享 layoutId 滑块，高亮层沿弹簧曲线在条目间连续过渡。" },
    { label: "快捷键分组", content: "自动按分组渲染 1px 细分隔线，右侧展示等宽字体快捷键与朱砂色勾选标记。" },
    { label: "键盘闭环", content: "支持上下方向键、Home / End、回车确认、Esc 关闭并自动还原焦点至触发按钮。" },
  ],
};
