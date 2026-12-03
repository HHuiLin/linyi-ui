import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "xuan-divider",
  section: "oriental",
  code: "E.24",
  name: "宣纸印款分割线",
  summary: "两段细墨线中间落一方小印或一行题字，用于长文分节、器物说明和页脚。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["class-variance-authority"],
  registryDependencies: ["linyi-theme"],
  params: [
    {
      key: "line",
      label: "墨线",
      type: "select",
      options: [
        { value: "brush", label: "浓淡墨线" },
        { value: "solid", label: "实线" },
        { value: "dashed", label: "虚线" },
      ],
      defaultValue: "brush",
    },
    {
      key: "sealType",
      label: "印款",
      type: "select",
      options: [
        { value: "zhu", label: "朱文" },
        { value: "bai", label: "白文" },
      ],
      defaultValue: "zhu",
    },
  ],
  specs: [
    {
      label: "朱文与白文",
      content: "朱文为红字红框，白文为红底白字；seal 填 1–4 字，三字时按传统排成两行。",
    },
    {
      label: "浓淡墨线",
      content: "brush 墨线从两端渐淡到印章处最浓，也可切换为实线或虚线；印泥与墨色走 --oriental-divider-* 变量。",
    },
    {
      label: "分隔语义",
      content: "整体是 role=separator，印文或题字作为可访问名称，装饰部分对读屏隐藏。",
    },
  ],
};
