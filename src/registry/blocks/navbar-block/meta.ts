import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "navbar-block",
  section: "blocks",
  code: "B.53",
  name: "营销导航栏",
  summary: "官网顶部导航：桌面带下拉大菜单，窄屏收进抽屉，页面往下滚时变窄并加底色。",
  tier: "pro",
  since: "2026-12-06",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: ["navigation-menu", "sheet", "button"],
  specs: [
    { label: "滚动收窄", content: "滚过阈值后高度收窄、加半透明底色和底边线；可传滚动容器，不传就跟着页面滚动。" },
    { label: "下拉大菜单", content: "桌面用 navigation-menu，每项带图标、标题和一句说明；Esc 收起并回到触发项。" },
    { label: "窄屏抽屉", content: "按容器宽度切换；窄屏只留品牌和「打开导航」，抽屉里下拉菜单折叠展开，操作按钮排在底部。" },
  ],
};
