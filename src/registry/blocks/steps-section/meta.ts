import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "steps-section",
  section: "blocks",
  code: "B.56",
  name: "使用步骤分节",
  summary: "左边竖排步骤列表，右边跟着换演示面板；点步骤或按方向键切换，进度线连到当前步。",
  tier: "pro",
  since: "2026-12-06",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "竖向标签页", content: "步骤是竖向 tablist，上下方向键、Home、End 切换并移焦点；读屏名字写成「第 N 步 标题」。" },
    { label: "进度线", content: "左侧竖线按当前步填充，已完成的步骤换成对勾；减弱动效时不做过渡。" },
    { label: "不自动轮播", content: "只在点击或按键时切换，读者正在看的面板不会被切走；窄屏步骤在上、面板在下。" },
  ],
};
