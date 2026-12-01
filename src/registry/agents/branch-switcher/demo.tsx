"use client";

import * as React from "react";
import { BranchSwitcher } from "./component";

export interface BranchSwitcherDemoProps {
  showDiff?: boolean;
  compact?: boolean;
}

const VERSIONS = [
  { text: "可以用抽屉面板实现，右侧滑出，适合桌面端。", diff: "初版" },
  { text: "移动端更适合底部抽屉，支持 45% 与 90% 两档停靠，下拉关闭。", diff: "改写了第 1 句，补充移动端方案" },
  { text: "建议桌面用右侧抽屉、移动端用底部抽屉，两者共用同一份表单内容。", diff: "合并两种方案" },
];

export function BranchSwitcherDemo({ showDiff = true, compact = false }: BranchSwitcherDemoProps) {
  const [versions, setVersions] = React.useState(VERSIONS);
  const [index, setIndex] = React.useState(VERSIONS.length - 1);
  const [busy, setBusy] = React.useState(false);
  const timer = React.useRef<number | null>(null);

  React.useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  const regenerate = () => {
    setBusy(true);
    timer.current = window.setTimeout(() => {
      setVersions((v) => {
        const next = [...v, { text: `第 ${v.length + 1} 版：保留抽屉方案，补充键盘操作说明。`, diff: "新增键盘说明" }];
        setIndex(next.length - 1);
        return next;
      });
      setBusy(false);
    }, 900);
  };

  return (
    <div className="w-full max-w-[400px] space-y-2 rounded-well border border-line bg-surface p-3">
      <p className="text-xs leading-relaxed text-fg">{versions[index].text}</p>
      <BranchSwitcher
        count={versions.length}
        activeIndex={index}
        onChange={setIndex}
        onRegenerate={compact ? undefined : regenerate}
        regenerating={busy}
        diffHint={showDiff ? versions[index].diff : undefined}
      />
    </div>
  );
}
