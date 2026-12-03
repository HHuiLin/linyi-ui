import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "tree-view",
  section: "ui",
  code: "U.37",
  name: "层级目录树",
  summary: "泛型节点的层级树，用于文件目录、文档大纲与权限分组，展开和选中都可以受控。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["class-variance-authority", "lucide-react"],
  registryDependencies: [],
  params: [
    {
      key: "selectionMode",
      label: "选择模式",
      type: "select",
      options: [
        { value: "single", label: "单选" },
        { value: "multiple", label: "多选" },
        { value: "none", label: "不选择" },
      ],
      defaultValue: "single",
    },
    {
      key: "size",
      label: "行高",
      type: "select",
      options: [
        { value: "sm", label: "紧凑" },
        { value: "md", label: "标准" },
      ],
      defaultValue: "sm",
    },
    { key: "showBadges", label: "状态徽章", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "树形语义",
      content: "输出 role=tree / treeitem / group，带层级、序号与展开状态，读屏可以读出节点位置。",
    },
    {
      label: "键盘操作",
      content: "上下移动，右键展开或进入子级，左键收起或回到父级，Home/End 跳首尾，输入首字母跳转。",
    },
    {
      label: "插槽",
      content: "renderIcon 与 renderBadge 按展开、选中与叶子状态返回图标和徽章，onActivate 用于打开文件。",
    },
  ],
};
