import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "download-button",
  section: "motion",
  code: "M.33",
  name: "音效下载按钮",
  summary: "高阻尼弹簧驱动 clip-path 进度填充、斜纹流光与 Web Audio 实时合成音效。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "sound"],
  params: [
    {
      key: "sound",
      label: "交互音效",
      type: "toggle",
      defaultValue: true,
    },
    {
      key: "durationMs",
      label: "下载时长",
      type: "range",
      min: 900,
      max: 3200,
      step: 100,
      unit: "ms",
      defaultValue: 2000,
    },
  ],
  specs: [
    {
      label: "弹簧进度驱动",
      content: "通过 useMotionValue 与高刚度低质量弹簧（stiffness 700, damping 50, mass 0.5）直接驱动 clipPath，零布局重排。",
    },
    {
      label: "实时合成音效",
      content: "零外部音频文件，基于 Web Audio API 在点击启动与完成瞬间实时合成触发音与双音玻璃和弦。",
    },
    {
      label: "状态过渡",
      content: "空闲、下载中、完成三态图标与文案使用对称弹性微位移与缩放衔接，支持减少动态偏好。",
    },
  ],
};
