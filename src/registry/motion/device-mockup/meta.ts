import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "device-mockup",
  section: "motion",
  code: "M.45",
  name: "设备展示样机",
  summary: "浏览器、手机和终端三种外框，把截图或实时组件放进去展示，常用在首屏和功能介绍里。",
  tier: "free",
  since: "2026-12-01",
  stageWidth: "wide",
  dependencies: ["class-variance-authority", "lucide-react"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "外框",
      type: "select",
      options: [
        { value: "browser", label: "浏览器" },
        { value: "mobile", label: "手机" },
        { value: "terminal", label: "终端" },
      ],
      defaultValue: "browser",
    },
  ],
  specs: [
    {
      label: "放实时内容",
      content: "屏幕区域就是普通容器，可以放截图，也可以直接放可交互的组件；screenClassName 调整屏幕内边距与背景。",
    },
    {
      label: "语义变量",
      content: "外框、地址栏和窗口按钮全部取语义色与 1px 描边，浅色和深色下都协调。",
    },
    {
      label: "语义",
      content: "整体是带名称的 figure，读屏读出「浏览器窗口预览」或自定义 label，装饰性的窗口按钮对读屏隐藏。",
    },
  ],
};
