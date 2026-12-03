"use client";

import * as React from "react";
import { TreemapChart, type TreemapNode } from "./component";

const DATA: TreemapNode[] = [
  {
    id: "compute",
    label: "计算",
    colorIndex: 1,
    children: [
      { id: "vm", label: "云主机", value: 4200 },
      { id: "container", label: "容器服务", value: 2600 },
      { id: "fn", label: "函数计算", value: 900 },
      { id: "gpu", label: "GPU 实例", value: 3100 },
    ],
  },
  {
    id: "storage",
    label: "存储",
    colorIndex: 3,
    children: [
      { id: "object", label: "对象存储", value: 1800 },
      { id: "block", label: "云盘", value: 1200 },
      { id: "archive", label: "归档", value: 300 },
    ],
  },
  {
    id: "network",
    label: "网络",
    colorIndex: 2,
    children: [
      { id: "cdn", label: "内容分发", value: 1500 },
      { id: "lb", label: "负载均衡", value: 600 },
      { id: "egress", label: "公网流量", value: 1100 },
    ],
  },
  {
    id: "data",
    label: "数据库",
    colorIndex: 4,
    children: [
      { id: "rds", label: "关系型", value: 2100 },
      { id: "cache", label: "缓存", value: 700 },
    ],
  },
  { id: "monitor", label: "监控告警", value: 420, colorIndex: 5 },
  { id: "dns", label: "域名解析", value: 160, colorIndex: 6 },
];

export function TreemapChartDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "w-full max-w-[320px]" : "w-full max-w-[560px]"}>
      <TreemapChart
        title="本月云支出"
        data={DATA}
        height={compact ? 180 : 300}
        valueFormatter={(v) => `¥${v.toLocaleString("zh-CN")}`}
      />
    </div>
  );
}
