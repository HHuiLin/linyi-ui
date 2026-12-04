import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "calendar",
  section: "ui",
  code: "U.32",
  name: "日历网格",
  summary: "零第三方日期库依赖的日历原语，支持单选、区间选择、中文周一首列、年月快切与方向键网格导航。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["class-variance-authority", "lucide-react", "motion"],
  registryDependencies: ["cn", "linyi-theme"],
  params: [
    {
      key: "mode",
      label: "选择模式",
      type: "select",
      options: [
        { value: "single", label: "单日选择" },
        { value: "range", label: "日期范围" },
      ],
      defaultValue: "range",
    },
    {
      key: "weekStartsOn",
      label: "周首日",
      type: "select",
      options: [
        { value: "1", label: "周一首列" },
        { value: "0", label: "周日首列" },
      ],
      defaultValue: "1",
    },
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
  ],
  specs: [
    {
      label: "键盘网格导航",
      content: "支持方向键跨周跨月移动焦点、PageUp/PageDown 翻月、Home/End 跳周首尾及回车选中。",
    },
    {
      label: "单日与范围双模式",
      content: "原生支持单日与起止范围双态选择，范围态提供悬停预览与自动序位归一化。",
    },
    {
      label: "年月快切与边界",
      content: "顶栏内置年月快捷切换与返回今日按钮，支持最小/最大日期及自定义禁用断言。",
    },
  ],
};
