"use client";

import { useEffect, useState } from "react";
import { VoiceAssistantStage, type TranscriptLine, type VoiceDevice, type VoiceStageStatus } from "./component";

const DEVICES: VoiceDevice[] = [
  { id: "mac", label: "MacBook 麦克风" },
  { id: "usb", label: "桌面麦克风" },
];

const SCRIPT: TranscriptLine[] = [
  { id: "l1", role: "user", text: "这件釉洗适合放在第三厅吗？" },
  { id: "l2", role: "assistant", text: "可以。第三厅是宋代，天青釉洗放在靠窗的低柜。" },
];

export function VoiceAssistantStageDemo({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<VoiceStageStatus>("listening");
  const [muted, setMuted] = useState(false);
  const [deviceId, setDeviceId] = useState(DEVICES[0].id);
  const [lines, setLines] = useState<TranscriptLine[]>(compact ? SCRIPT.slice(0, 1) : SCRIPT);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timers = [
      window.setTimeout(() => setStatus("thinking"), 400),
      window.setTimeout(() => {
        setLines((prev) => [...prev, { id: "live", role: "assistant", text: "我先查一下展线。", partial: true }]);
        setStatus("speaking");
      }, 900),
      window.setTimeout(() => {
        setLines((prev) => prev.map((line) => (line.id === "live" ? { ...line, text: "放在第三厅靠窗的低柜，和汝窑盘同一组。", partial: false } : line)));
        setStatus("idle");
        setRunning(false);
      }, 1600),
    ];
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [running]);

  return (
    <div className="space-y-3">
      <div className="flex justify-center">
        <button type="button" className="ui-btn ui-btn-default h-8 px-3 text-xs" onClick={() => setRunning(true)} disabled={running}>
          播放一轮
        </button>
      </div>
      <VoiceAssistantStage
        status={status}
        onStatusChange={setStatus}
        muted={muted}
        onMutedChange={setMuted}
        devices={DEVICES}
        deviceId={deviceId}
        onDeviceChange={setDeviceId}
        lines={lines}
        onInterrupt={() => {
          setStatus("idle");
          setRunning(false);
          setLines((prev) => prev.map((line) => (line.partial ? { ...line, partial: false } : line)));
        }}
      />
    </div>
  );
}
