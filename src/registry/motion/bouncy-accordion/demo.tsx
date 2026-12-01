"use client";

import { CalendarClock, FileText, PackageCheck, ShieldCheck } from "lucide-react";
import { BouncyAccordion } from "./component";

const ITEMS = [
  {
    id: "brief",
    title: "发布说明",
    description: "把这次改动、负责人和需要留意的地方收在同一行里。",
    icon: <FileText className="size-4" />,
  },
  {
    id: "check",
    title: "上线核对",
    description: "核对文案、链接和回退步骤，完成后再离开这一列。",
    icon: <ShieldCheck className="size-4" />,
  },
  {
    id: "calendar",
    title: "发布时间",
    description: "把预告、检查和安静时段排在同一条时间上。",
    icon: <CalendarClock className="size-4" />,
  },
  {
    id: "ship",
    title: "交付构建",
    description: "记下当前产物和最后一次确认，再标成完成。",
    icon: <PackageCheck className="size-4" />,
  },
];

export interface BouncyAccordionDemoProps {
  collapsible?: boolean;
  compact?: boolean;
}

export function BouncyAccordionDemo({ collapsible = true, compact = false }: BouncyAccordionDemoProps) {
  return (
    <BouncyAccordion
      className="w-full max-w-sm"
      items={compact ? ITEMS.slice(0, 3) : ITEMS}
      defaultValue="calendar"
      collapsible={collapsible}
    />
  );
}
