import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "target-fan-chart",
  section: "motion",
  code: "M.99",
  name: "目标价扇形图",
  summary: "历史价格之后接上最高、平均、最低三个目标价，从当前点展开成扇形区间；点目标价签选中，投射线由虚变实。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "trend",
      label: "涨跌配色",
      type: "select",
      options: [
        { value: "red-up", label: "红涨绿跌" },
        { value: "green-up", label: "绿涨红跌" },
      ],
      defaultValue: "red-up",
    },
  ],
  specs: [
    {
      label: "先画历史再展开扇形",
      content: "历史线先从左往右画出，画完后扇形从当前点向右展开，三条投射线和价签依次出现；当前价圆点外圈呼吸，离开视口即停。",
    },
    {
      label: "目标可选中",
      content: "三个目标价签是按钮，名称里写明较当前的涨跌幅和分析师人数；选中后投射线由虚变实，其余变淡，再点取消。",
    },
    {
      label: "不合法时不崩页面",
      content: "缺历史或缺目标时在开发环境给出警告并显示空状态。历史线是滑块，左右键逐点读价，Home、End 到两端，Escape 收起。",
    },
  ],
};
