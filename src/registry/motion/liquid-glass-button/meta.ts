import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "liquid-glass-button",
  section: "motion",
  code: "M.02",
  name: "液态玻璃按钮",
  summary: "5 层光学 CSS 结构，低模糊高通透与对角菲涅尔亮边。",
  tier: "free",
  featuredHome: true,
  dependencies: [],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "材质",
      type: "select",
      options: [
        { value: "clear", label: "清透原玻" },
        { value: "dark", label: "曜石暗玻" },
        { value: "accent", label: "朱砂琉璃" },
      ],
      defaultValue: "clear",
    },
    { key: "radius", label: "圆角", type: "range", min: 6, max: 32, step: 2, unit: "px", defaultValue: 32 },
    { key: "blur", label: "模糊", type: "range", min: 0, max: 14, step: 0.5, unit: "px", defaultValue: 2.5 },
    { key: "sheen", label: "跟手高光", type: "toggle", defaultValue: true },
  ],
  specs: [
    { label: "光学层级", content: "低模糊高饱和透底、1.25px 对角菲涅尔描边、顶部折射高光与指针光斑。" },
    { label: "物理反馈", content: "悬停微抬升，按压瞬时横向微延展并沿弹性曲线回弹，禁用态保持静止。" },
    { label: "主题适配", content: "清透原玻、曜石暗玻与朱砂琉璃三态均在浅/深双主题下保持清晰对比度。" },
  ],
};
