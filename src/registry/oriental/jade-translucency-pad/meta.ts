import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "jade-translucency-pad",
  section: "oriental",
  code: "E.12",
  name: "和田玉透光触控盘",
  summary: "模拟羊脂白玉、碧玉与墨玉的油脂温润光泽与按压内部次表面透光，可连续拖滑调节数值。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion"],
  params: [
    {
      key: "jade",
      label: "玉石品种",
      type: "select",
      options: [
        { value: "mutton", label: "羊脂白玉" },
        { value: "spinach", label: "和田碧玉" },
        { value: "inkjade", label: "青花墨玉" },
      ],
      defaultValue: "mutton",
    },
    {
      key: "translucency",
      label: "透光深度",
      type: "range",
      min: 0.3,
      max: 1,
      step: 0.1,
      defaultValue: 0.8,
    },
  ],
  specs: [
    { label: "次表面散射", content: "触控按压或滑过玉盘时，玉石内部泛出温润暖玉透光晕，松手后如实体玉料缓缓归于沉静。" },
    { label: "温润微交互", content: "支持拖拽或点按连续调节 0–100% 参数读数，适合替代冰冷的机械旋钮或滑块。" },
    { label: "应用场景", content: "氛围灯光调节、音频响度控制、专注时长微调与高端智能硬件伴侣面板。" },
  ],
};
