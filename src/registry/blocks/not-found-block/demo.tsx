"use client";

import * as React from "react";
import { NotFoundBlock, type NotFoundVariant } from "./component";

export interface NotFoundBlockDemoProps {
  variant?: NotFoundVariant;
  compact?: boolean;
}

export function NotFoundBlockDemo({ variant = "scramble", compact = false }: NotFoundBlockDemoProps) {
  const [searched, setSearched] = React.useState("");

  return (
    <div className="w-full max-w-3xl">
      <NotFoundBlock
        key={variant}
        variant={variant}
        homeHref="#"
        onSearch={compact ? undefined : setSearched}
        links={
          compact
            ? []
            : [
                { label: "组件总览", href: "#overview" },
                { label: "安装指南", href: "#install" },
                { label: "更新记录", href: "#changelog" },
              ]
        }
        className={compact ? "py-8" : "border border-line"}
      />
      {!compact && (
        <p className="mt-3 min-h-4 text-center text-xs text-fg-muted" aria-live="polite">
          {searched ? `将搜索：${searched}` : ""}
        </p>
      )}
    </div>
  );
}
