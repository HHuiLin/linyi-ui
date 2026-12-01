"use client";

import * as React from "react";
import { Boxes, Cloud, Compass, Feather, Hexagon, Layers, Mountain, Orbit, Sprout, Waves } from "lucide-react";
import { LogoMarqueeWall, type MarqueeLogo, type TrustMetric } from "./component";

const LOGOS: MarqueeLogo[] = [
  { id: "yunqi", name: "云栖数据", icon: <Cloud /> },
  { id: "beiming", name: "北冥科技", icon: <Waves /> },
  { id: "qingshan", name: "青山工作室", icon: <Mountain /> },
  { id: "liuguang", name: "流光设计", icon: <Feather /> },
  { id: "hengxing", name: "恒星智能", icon: <Orbit /> },
  { id: "moyu", name: "墨隅出版", icon: <Layers /> },
  { id: "zhinan", name: "指南出行", icon: <Compass /> },
  { id: "liubian", name: "六边形实验室", icon: <Hexagon /> },
  { id: "chunya", name: "春芽教育", icon: <Sprout /> },
  { id: "jimu", name: "积木云", icon: <Boxes /> },
];

const METRICS: TrustMetric[] = [
  { id: "teams", value: "3,218", label: "在用团队" },
  { id: "uptime", value: "99.98%", label: "近一年可用性" },
  { id: "deploys", value: "1.2 亿", label: "累计部署次数" },
  { id: "latency", value: "38ms", label: "全球中位延迟", note: "按 P50 统计" },
];

export function LogoMarqueeWallDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <LogoMarqueeWall
        eyebrow="客户与数据"
        title="各行业团队都在用它交付"
        description={compact ? undefined : "从初创工作室到上市公司，产品、设计与工程团队共用一套组件与规范。"}
        logos={LOGOS}
        metrics={METRICS}
      />
    </div>
  );
}
