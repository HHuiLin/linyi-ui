import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "bookshelf",
  section: "motion",
  code: "M.03",
  name: "3D 书架",
  summary: "点击书脊平滑抽出，支持键盘左右切换。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion"],
  registryDependencies: [],
  specs: [
    { label: "弹性抽拉", content: "选中书脊沿弹簧曲线平滑展开封面并轻抬高度，相邻书脊自动让位。" },
    { label: "键盘导航", content: "采用 tablist / tab 语义与漫游 tabindex，支持左右方向键与 Home / End 同步移动焦点。" },
    { label: "信息联动", content: "完整模式下在书架下方同步切换当前书目的摘要与元数据，支持受控与非受控状态。" },
  ],
};
