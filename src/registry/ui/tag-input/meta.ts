import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "tag-input",
  section: "ui",
  code: "U.31",
  name: "标签输入",
  summary: "支持回车与中英文逗号分词、去重校验、数量上限及键盘焦点切换的标签输入框。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["class-variance-authority", "lucide-react"],
  registryDependencies: ["cn", "linyi-theme"],
  params: [
    {
      key: "variant",
      label: "表面材质",
      type: "select",
      options: [
        { value: "surface", label: "宣纸平面" },
        { value: "well", label: "内嵌浅槽" },
      ],
      defaultValue: "surface",
    },
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "sm", label: "小" },
        { value: "md", label: "中" },
        { value: "lg", label: "大" },
      ],
      defaultValue: "md",
    },
    {
      key: "invalid",
      label: "错误态",
      type: "toggle",
      defaultValue: false,
    },
    {
      key: "disabled",
      label: "禁用态",
      type: "toggle",
      defaultValue: false,
    },
  ],
  specs: [
    {
      label: "中文输入法防护",
      content: "监听组合输入状态，中文选词确认按回车不会误拆分为无效半成品标签。",
    },
    {
      label: "快捷分词与粘贴",
      content: "支持回车、英文逗号、中文逗号及批量粘贴自动拆分，默认去重并高亮提示重复项。",
    },
    {
      label: "键盘闭环管理",
      content: "空输入按退格或左右方向键可在已录入标签间切换焦点，直接按退格或 Delete 删除。",
    },
  ],
};
