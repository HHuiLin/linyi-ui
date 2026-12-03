import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "navigation-menu",
  section: "ui",
  code: "U.36",
  name: "多列导航菜单",
  summary: "顶栏用的多列展开菜单，相邻项共用一个浮层，切换时面板宽高过渡、内容按方向平移淡入。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  registryDependencies: [],
  params: [
    {
      key: "size",
      label: "触发器尺寸",
      type: "select",
      options: [
        { value: "sm", label: "小" },
        { value: "md", label: "中" },
      ],
      defaultValue: "sm",
    },
    {
      key: "align",
      label: "面板对齐",
      type: "select",
      options: [
        { value: "start", label: "左对齐" },
        { value: "center", label: "居中" },
      ],
      defaultValue: "start",
    },
  ],
  specs: [
    {
      label: "共享浮层",
      content: "全部项的内容渲染进同一个面板，切换相邻项时面板跟随触发器移动并过渡宽高，不重复开合。",
    },
    {
      label: "键盘导航",
      content: "左右方向键在触发器间移动，回车或下方向键展开，Esc 关闭并把焦点还给触发器。",
    },
    {
      label: "路由接入",
      content: "NavigationMenuLink 通过 render 换成框架路由组件，active 属性标记当前页面。",
    },
  ],
};
