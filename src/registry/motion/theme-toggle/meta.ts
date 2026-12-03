import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "theme-toggle",
  section: "motion",
  code: "M.24",
  name: "三态主题切换",
  summary: "浅色、深色、跟随系统三态分段切换器。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion", "lucide-react"],
  registryDependencies: [],
  specs: [
    {
      label: "三态模式",
      content: "支持 paper（浅色）、obsidian（深色）与 system（跟随系统）三种主题态。",
    },
    {
      label: "滑移胶囊",
      content: "共享 layoutId 驱动激活滑块在三个选项间弹性滑移，支持纯图标或图文双态。",
    },
    {
      label: "键盘可达",
      content: "采用 radiogroup/radio 与 roving tabindex，支持左右方向键及 Home/End 切换。",
    },
  ],
};
