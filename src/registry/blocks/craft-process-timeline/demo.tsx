"use client";

import { CraftProcessTimeline, type CraftStep } from "./component";

const STEPS: CraftStep[] = [
  {
    id: "select",
    title: "选泥",
    tone: "select",
    summary: "取陈腐后的瓷石泥，拣出砂粒。",
    specs: [
      { label: "含水", value: "22%" },
      { label: "陈腐", value: "90 天" },
    ],
  },
  {
    id: "throw",
    title: "拉坯",
    tone: "throw",
    summary: "慢轮拉出洗的腹壁，口沿留厚。",
    specs: [
      { label: "转速", value: "80 rpm" },
      { label: "壁厚", value: "4 mm" },
    ],
  },
  {
    id: "trim",
    title: "修坯",
    tone: "trim",
    summary: "半干后修足，底心留支钉位。",
    specs: [{ label: "含水", value: "14%" }],
  },
  {
    id: "glaze",
    title: "施釉",
    tone: "glaze",
    summary: "浸釉一次，口沿刮出一圈露胎。",
    specs: [
      { label: "釉厚", value: "0.6 mm" },
      { label: "遍数", value: "1" },
    ],
  },
  {
    id: "fire",
    title: "烧成",
    tone: "fire",
    summary: "还原焰烧到温，保温后缓冷。",
    specs: [
      { label: "窑温", value: "1280°C" },
      { label: "时长", value: "14 小时" },
    ],
  },
  {
    id: "open",
    title: "开窑",
    tone: "open",
    summary: "冷至可手触再取出，核对开片。",
    specs: [{ label: "出窑", value: "80°C" }],
  },
];

export function CraftProcessTimelineDemo({ compact = false }: { compact?: boolean }) {
  return <CraftProcessTimeline steps={compact ? STEPS.slice(0, 4) : STEPS} />;
}
