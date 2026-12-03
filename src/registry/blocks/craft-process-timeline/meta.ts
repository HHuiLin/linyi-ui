import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "craft-process-timeline",
  section: "blocks",
  code: "B.41",
  name: "工艺工序长卷",
  summary: "左侧工序目录，右侧材质肌理和等宽规格，可逐步切换。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "oriental",
  stageWidth: "wide",
  dependencies: [],
  registryDependencies: [],
  specs: [
    { label: "逐步切换", content: "目录、上一道和下一道都改当前工序，方向键也能移动。当前项可受控。" },
    { label: "肌理色", content: "每道工序用可覆盖的器物色变量铺底，未知编号回退到表面色。" },
    { label: "窄屏横滑", content: "窄屏时工序目录横向滚动，规格表保持在下方，页面不被撑宽。" },
  ],
};
