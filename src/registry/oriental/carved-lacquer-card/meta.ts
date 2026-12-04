import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "carved-lacquer-card",
  section: "oriental",
  code: "E.14",
  name: "漆器堆朱质感层卡",
  summary: "多层推光大漆阶梯包浆容器，支持朱漆、推光黑漆与犀皮斑漆三态温润镜面漆光切换。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch"],
  params: [
    {
      key: "lacquer",
      label: "髹漆工艺",
      type: "select",
      options: [
        { value: "cinnabar", label: "剔红朱漆" },
        { value: "black", label: "黑推光漆" },
        { value: "xipi", label: "犀皮斑漆" },
      ],
      defaultValue: "cinnabar",
    },
    {
      key: "polish",
      label: "推光润度",
      type: "range",
      min: 0.3,
      max: 1,
      step: 0.1,
      defaultValue: 0.85,
    },
  ],
  specs: [
    { label: "堆漆阶梯", content: "通过外漆框、中阶包浆倒角与内槽多层同心深度，模拟手工反复髹漆打磨的厚重漆胎。" },
    { label: "推光反射", content: "悬停时漆面泛起如古漆盒般极深邃克制的柔润反光，点击平滑切换三种大漆工艺。" },
    { label: "应用场景", content: "旗舰权益卡、高客单价商品主推卡、奢华暗色主题内容容器。" },
  ],
};
