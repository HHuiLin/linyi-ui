import type { Metadata } from "next";
import { ComponentsShell } from "@/components/components-shell";
import { SoundsClient } from "./sounds-client";

export const metadata: Metadata = {
  title: "交互音效",
  description:
    "Linyi UI 零外部音频文件的 Web Audio API 交互音效引擎：11 种实时合成音在线试听、CLI 安装与 6 个集成音效反馈的组件。",
};

export default function SoundsPage() {
  return (
    <ComponentsShell>
      <SoundsClient />
    </ComponentsShell>
  );
}
