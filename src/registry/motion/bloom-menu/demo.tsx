"use client";

import * as React from "react";
import { Camera, FileText, Image as ImageIcon, Link2, Mic } from "lucide-react";
import { BloomMenu } from "./component";

export interface BloomMenuDemoProps {
  layout?: "arc" | "circle";
  radius?: number;
  compact?: boolean;
}

export function BloomMenuDemo({ layout = "arc", radius = 76, compact = false }: BloomMenuDemoProps) {
  const [last, setLast] = React.useState<string | null>(null);
  const items = [
    { id: "photo", label: "相册", icon: <ImageIcon className="size-4" aria-hidden="true" /> },
    { id: "camera", label: "拍照", icon: <Camera className="size-4" aria-hidden="true" /> },
    { id: "voice", label: "语音", icon: <Mic className="size-4" aria-hidden="true" /> },
    { id: "file", label: "文件", icon: <FileText className="size-4" aria-hidden="true" /> },
    { id: "link", label: "链接", icon: <Link2 className="size-4" aria-hidden="true" /> },
  ].map((item) => ({ ...item, onSelect: () => setLast(item.label) }));

  return (
    <div className="flex flex-col items-center gap-3">
      <div className={layout === "circle" ? "flex h-52 items-center" : "flex h-44 items-end pb-2"}>
        <BloomMenu
          label="添加附件"
          items={items}
          radius={radius}
          startAngle={layout === "circle" ? 90 : 0}
          endAngle={layout === "circle" ? 450 : 180}
        />
      </div>
      {!compact && (
        <p className="text-[11px] text-fg-muted" aria-live="polite">
          {last ? `已选择：${last}` : "点击或按方向键展开，Esc 收起"}
        </p>
      )}
    </div>
  );
}
