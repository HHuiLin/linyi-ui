"use client";

import { XuanDivider, type XuanDividerProps } from "./component";

export interface XuanDividerDemoProps {
  line?: XuanDividerProps["line"];
  sealType?: XuanDividerProps["sealType"];
  compact?: boolean;
}

export function XuanDividerDemo({ line = "brush", sealType = "zhu", compact = false }: XuanDividerDemoProps) {
  return (
    <div className="w-full max-w-[420px] space-y-1 font-serif-ed text-sm leading-relaxed text-fg-secondary">
      <p>窑址在宝丰清凉寺，烧造时间不过二十年，传世品不足百件。</p>
      <XuanDivider seal="汝窑" sealType={sealType} line={line} />
      <p>釉中含玛瑙末，色如雨过天青，开片细如蝉翼。</p>
      {!compact && (
        <>
          <XuanDivider label="卷二" line={line === "brush" ? "dashed" : line} />
          <p>宋人以为「汝窑为魁」，清宫旧藏多配紫檀座。</p>
        </>
      )}
    </div>
  );
}
