import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "tea-whisk-ripple",
  section: "oriental",
  code: "E.09",
  name: "茶百戏点茶涟漪台",
  summary: "宋代建窑黑盏与点茶沫饽流体交互，指针划过茶汤激起柔和茶沫涟漪并随液体阻尼散开。",
  tier: "free",
  since: "2026-11-27",
  dependencies: [],
  registryDependencies: ["cn"],
  params: [
    {
      key: "brew",
      label: "茶汤质感",
      type: "select",
      options: [
        { value: "foam", label: "击拂沫饽" },
        { value: "clear", label: "静盏茶汤" },
        { value: "ink", label: "墨茶云纹" },
      ],
      defaultValue: "foam",
    },
    {
      key: "viscosity",
      label: "液体阻尼",
      type: "range",
      min: 0.4,
      max: 1,
      step: 0.1,
      defaultValue: 0.7,
    },
  ],
  specs: [
    { label: "流体材质", content: "外圈为建窑兔毫深釉盏沿，盏内以 Canvas 实时绘制柔和茶沫扩散与茶汤微光。" },
    { label: "微交互", content: "指针划过或轻点盏面激起多层渐隐涟漪，三种茶汤态呈现截然不同的液体明度与沫饽密度。" },
    { label: "应用场景", content: "冥想与专注态指示、音频与氛围控制、茶酒香氛品牌互动展陈。" },
  ],
};
