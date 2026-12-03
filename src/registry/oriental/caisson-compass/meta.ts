import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "caisson-compass",
  section: "oriental",
  code: "E.08",
  name: "藻井同心罗盘",
  summary: "源自敦煌与唐构斗八藻井的叠层穹顶罗盘，方、八角与圆三层以不同角速度精密对位旋锁。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion"],
  params: [
    {
      key: "elevated",
      label: "穹顶进深暗影",
      type: "toggle",
      defaultValue: true,
    },
  ],
  specs: [
    { label: "建筑层次", content: "由外方承重框、中层斜叠八角与中心圆井构成，依靠层间明度差与柔和穹顶投影营造纵深。" },
    { label: "差速旋锁", content: "切换四时或模块节点时，外中内三层以 0.25x / -0.5x / 1x 角速度平滑旋转对位。" },
    { label: "应用场景", content: "多维模式切换器、空间导航枢纽、节气与氛围控制中枢。" },
  ],
};
