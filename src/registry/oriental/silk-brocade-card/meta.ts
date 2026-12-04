import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "silk-brocade-card",
  section: "oriental",
  code: "E.13",
  name: "苏绣经纬光泽卡",
  summary: "以正交双轴各向异性丝光模拟江南素绢与织锦，随指针角度变化呈现柔和经纬游光。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch"],
  params: [
    {
      key: "fabric",
      label: "织物色相",
      type: "select",
      options: [
        { value: "raw", label: "素绢本白" },
        { value: "rosy", label: "烟霞藕荷" },
        { value: "ink", label: "墨绫暗纹" },
        { value: "indigo", label: "黛青织锦" },
      ],
      defaultValue: "raw",
    },
    {
      key: "anisotropy",
      label: "丝光流转",
      type: "range",
      min: 0.3,
      max: 1,
      step: 0.1,
      defaultValue: 0.8,
    },
  ],
  specs: [
    { label: "织物光学", content: "由微米级经纬编织底纹与双轴正交光泽带组成，指针横向与纵向移动分别激发不同丝光折射。" },
    { label: "质感切换", content: "点击或通过参数切换素绢、烟霞、墨绫、黛青四种织物，呈现完整明暗色域变化。" },
    { label: "应用场景", content: "高定礼卡、品牌会员凭据、织造/美妆/时尚类视觉卡片与典藏封面。" },
  ],
};
