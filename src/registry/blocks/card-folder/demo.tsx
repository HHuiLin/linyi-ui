"use client";

import * as React from "react";
import { CardFolder } from "./component";

export interface CardFolderDemoProps {
  compact?: boolean;
}

export function CardFolderDemo({ compact = false }: CardFolderDemoProps) {
  const [note, setNote] = React.useState("");

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <CardFolder
        title="出行卡"
        cardNumber="6200 1234 5678 4242"
        expiry="08/29"
        cvv="317"
        onAction={compact ? undefined : () => setNote("已打开出行卡的更多操作：冻结、换卡、设置限额")}
      />
      {!compact && (
        <p className="min-h-4 text-xs text-fg-muted" aria-live="polite">
          {note || "点卡套抽出卡片，或者按住往上拖"}
        </p>
      )}
    </div>
  );
}
