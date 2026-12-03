import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "butterfly-folio",
  section: "oriental",
  code: "E.10",
  name: "宋版蝴蝶装对页",
  summary: "还原宋刻善本版心、黑鱼尾与中缝纸页弧面折影的双叶对开阅读器，翻叶平滑柔润。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion"],
  params: [
    {
      key: "paperTone",
      label: "善本纸色",
      type: "select",
      options: [
        { value: "xuan", label: "素宣净皮" },
        { value: "bamboo", label: "古籍竹纸" },
        { value: "inkstone", label: "磁青暗页" },
      ],
      defaultValue: "xuan",
    },
  ],
  specs: [
    { label: "装帧光学", content: "双页中缝通过柔顺纸面弧度明暗渐变模拟真实摊开厚度，版心保留极简黑鱼尾坐标。" },
    { label: "翻页微动效", content: "点击左右半叶或按钮平滑过渡至下一对页，支持键盘左右方向键浏览。" },
    { label: "应用场景", content: "品牌手册、典藏目录、长文双栏精读器与数字图录翻阅。" },
  ],
};
