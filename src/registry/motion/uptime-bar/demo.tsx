"use client";

import * as React from "react";
import { UptimeBar, type UptimeDay } from "./component";

const END = Date.parse("2026-12-02T00:00:00Z");

function build(): UptimeDay[] {
  const days: UptimeDay[] = [];
  for (let i = 89; i >= 0; i--) {
    const d = new Date(END - i * 86_400_000);
    const label = `${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日`;
    let status: UptimeDay["status"] = "operational";
    let note: string | undefined;
    if (i === 61) [status, note] = ["outage", "数据库主节点切换，写入中断 23 分钟"];
    else if (i === 40 || i === 39) [status, note] = ["degraded", "接口延迟升高，排队任务积压"];
    else if (i === 25) [status, note] = ["maintenance", "计划内升级，提前三天通知"];
    else if (i === 12) [status, note] = ["degraded", "部分地区解析变慢"];
    else if (i > 86) status = "none";
    days.push({ id: d.toISOString().slice(0, 10), label, status, note });
  }
  return days;
}

const DATA = build();

export function UptimeBarDemo({ showCounts = false, compact = false }: { showCounts?: boolean; compact?: boolean }) {
  const [data, setData] = React.useState(DATA);
  const incident = data[data.length - 1].status === "outage";
  return (
    <div className={compact ? "w-full max-w-[320px]" : "w-full max-w-[560px]"}>
      <UptimeBar title="接口服务 · 近 90 天" data={compact ? data.slice(-40) : data} showCounts={showCounts} />
      {!compact && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() =>
              setData((prev) =>
                prev.map((d, i) =>
                  i === prev.length - 1
                    ? incident
                      ? { ...d, status: "operational", note: undefined }
                      : { ...d, status: "outage", note: "演示：今天发生一次故障" }
                    : d
                )
              )
            }
            className="rounded-control border border-line bg-surface-2 px-3 py-1.5 text-xs text-fg-secondary transition-colors hover:text-fg touch-manipulation"
          >
            {incident ? "恢复今天" : "模拟今天故障"}
          </button>
        </div>
      )}
    </div>
  );
}
