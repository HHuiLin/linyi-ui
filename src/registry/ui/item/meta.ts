import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "item",
  section: "ui",
  code: "U.47",
  name: "列表行",
  summary: "媒体、标题、描述和动作排成一行，可以放进菜单或侧栏。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "card",
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: ["separator", "cn", "linyi-theme"],
  params: [
    {
      key: "variant",
      label: "样式",
      type: "select",
      options: [
        { value: "default", label: "默认" },
        { value: "outline", label: "描边" },
        { value: "muted", label: "浅底" },
      ],
      defaultValue: "default",
    },
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "default", label: "标准" },
        { value: "sm", label: "紧凑" },
        { value: "xs", label: "更小" },
      ],
      defaultValue: "default",
    },
  ],
  specs: [
    {
      label: "一行结构",
      content: "媒体、标题、描述、动作分成槽位。标题和页脚可以各自占满一行。",
    },
    {
      label: "整行链接",
      content: "用 render 把整行换成链接时，链接包在列表项里面，回车可以打开。",
    },
    {
      label: "列表",
      content: "多行放进 ItemGroup，读屏按列表朗读。行与行之间可以用分割线隔开。",
    },
  ],
};
