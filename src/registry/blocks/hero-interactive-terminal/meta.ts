import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "hero-interactive-terminal",
  section: "blocks",
  code: "B.22",
  name: "命令行交互首屏",
  summary: "开发者产品的双栏首屏，右侧多标签终端按安装、配置、运行逐条点亮命令并可单独复制。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["device-mockup"],
  specs: [
    { label: "逐条点亮", content: "切换标签后命令按间隔依次点亮并显示输出，点击任一命令跳到该步并停止自动播放。" },
    { label: "受控标签", content: "标签与命令由属性传入，支持受控当前标签；方向键、Home 与 End 在标签间切换。" },
    { label: "单条复制", content: "每条命令带复制按钮，结果通过 aria-live 播报，复制失败时回调里 ok 为 false。" },
  ],
};
