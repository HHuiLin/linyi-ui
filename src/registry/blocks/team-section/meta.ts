import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "team-section",
  section: "blocks",
  code: "B.58",
  name: "团队分节",
  summary: "成员卡按部门筛选；悬停、聚焦或点按时展开简介和链接，只撑高这一张卡；没有头像图时用姓名首字。",
  tier: "pro",
  since: "2026-12-06",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: ["avatar"],
  specs: [
    { label: "部门筛选", content: "部门胶囊筛选成员，空部门写「这个部门还没有成员」并给出「查看全部」。" },
    { label: "三种展开", content: "悬停和键盘聚焦时简介淡入；触屏点按卡片切换；每张卡右下角的简介按钮带 aria-expanded，键盘也能开合。" },
    { label: "首字头像", content: "不传头像图时 avatar 显示姓名第一个字，演示里一律不用真人照片。" },
  ],
};
