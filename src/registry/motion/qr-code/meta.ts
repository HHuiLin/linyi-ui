import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "qr-code",
  section: "motion",
  code: "M.58",
  name: "动态二维码",
  summary: "编码真实内容的二维码，模块从中心一圈圈出现，或随一道亮线从上往下落定。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["qrcode-generator", "motion", "lucide-react"],
  registryDependencies: ["cn", "linyi-theme"],
  params: [
    {
      key: "animation",
      label: "画出方式",
      type: "select",
      options: [
        { value: "ripple", label: "涟漪" },
        { value: "scan", label: "扫描" },
      ],
      defaultValue: "ripple",
    },
    { key: "seal", label: "朱砂定位角", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "真实可扫",
      content: "按 UTF-8 编码，中文链接也能扫出来。纠错等级可选，内容为空或过长时显示说明，不会画出一张扫不出的码。",
    },
    {
      label: "过渡交给 CSS",
      content: "用 SVG 画，每个模块只带一段带延迟的过渡，显示与收回都不逐帧重画。收回按 1.6 倍速度倒放。",
    },
    {
      label: "读屏与减弱动效",
      content: "读屏名称默认是「二维码」，不念编码内容。减弱动效时整张在 200ms 内淡入。",
    },
  ],
};
