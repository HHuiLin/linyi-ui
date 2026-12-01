"use client";

import * as React from "react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  type ResizableDirection,
} from "./component";

export interface ResizablePanelsDemoProps {
  direction?: ResizableDirection;
  withGrip?: boolean;
  compact?: boolean;
}

function PanelLabel({ title, size }: { title: string; size: number | undefined }) {
  return (
    <div className="flex h-full flex-col justify-between gap-2 p-3">
      <span className="text-xs font-medium text-fg">{title}</span>
      <span className="font-mono-num text-[10px] text-fg-muted">{size === undefined ? "—" : `${Math.round(size)}%`}</span>
    </div>
  );
}

export function ResizablePanelsDemo({
  direction = "horizontal",
  withGrip = true,
  compact = false,
}: ResizablePanelsDemoProps) {
  const [layout, setLayout] = React.useState<number[]>([28, 44, 28]);
  const [nested, setNested] = React.useState<number[]>([60, 40]);

  return (
    <div className="w-full space-y-2">
      <div className={compact ? "h-44 w-full" : "h-60 w-full"}>
        <ResizablePanelGroup
          key={direction}
          direction={direction}
          defaultLayout={[28, 44, 28]}
          onLayout={setLayout}
          className="rounded-well border border-line bg-surface"
        >
          <ResizablePanel minSize={15} maxSize={45} className="bg-well">
            <PanelLabel title="文件" size={layout[0]} />
          </ResizablePanel>
          <ResizableHandle withGrip={withGrip} aria-label="调整文件栏宽度" />
          <ResizablePanel minSize={30}>
            <ResizablePanelGroup
              direction={direction === "horizontal" ? "vertical" : "horizontal"}
              defaultLayout={[60, 40]}
              onLayout={setNested}
            >
              <ResizablePanel minSize={25}>
                <PanelLabel title="编辑区" size={nested[0]} />
              </ResizablePanel>
              <ResizableHandle withGrip={withGrip} aria-label="调整终端高度" />
              <ResizablePanel minSize={20} className="bg-well">
                <PanelLabel title="终端" size={nested[1]} />
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
          <ResizableHandle withGrip={withGrip} aria-label="调整预览栏宽度" />
          <ResizablePanel minSize={15} maxSize={45}>
            <PanelLabel title="预览" size={layout[2]} />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
      {!compact && (
        <p className="text-center text-[11px] text-fg-muted">拖动分隔线或聚焦后按方向键调整，双击分隔线恢复初始比例。</p>
      )}
    </div>
  );
}
