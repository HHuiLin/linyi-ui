import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "agent-wait-states",
  section: "agents",
  code: "A.28",
  name: "代理等待态",
  summary: "思考、检索、调用工具、写作四种等待，各有一种节奏，带状态文字和已用时。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["class-variance-authority", "motion"],
  registryDependencies: ["cn", "motion", "text-scramble", "linyi-theme"],
  params: [
    {
      key: "phase",
      label: "等待状态",
      type: "select",
      options: [
        { value: "auto", label: "自动轮播" },
        { value: "thinking", label: "思考" },
        { value: "searching", label: "检索" },
        { value: "calling", label: "调用工具" },
        { value: "writing", label: "写作" },
      ],
      defaultValue: "auto",
    },
    {
      key: "transition",
      label: "换字方式",
      type: "select",
      options: [
        { value: "swap", label: "淡换" },
        { value: "scramble", label: "逐字乱码" },
        { value: "cascade", label: "逐字弹入" },
      ],
      defaultValue: "swap",
    },
  ],
  specs: [
    {
      label: "四种节奏",
      content: "思考是扫光文字加呼吸圆点，检索是来回扫的五根竖条，调用工具是错开起伏的点阵加计时，写作是依次伸长的横线加闪烁插入符。",
    },
    {
      label: "只在换状态时播报",
      content: "外层是礼貌播报区，切换状态时读一次「正在检索，已找到 3 个来源」。同一状态里轮换短语、计时跳秒都不播报。",
    },
    {
      label: "离屏暂停与减弱动效",
      content: "离开视口或页面隐藏时停掉循环和计时，回来按时间戳接着算。减弱动效时扫光停掉，点阵和横线只留透明度起伏，换字只淡入。",
    },
  ],
};
