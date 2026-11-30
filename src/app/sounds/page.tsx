import type { Metadata } from "next";
import { ComponentsShell } from "@/components/components-shell";
import { SoundsClient } from "./sounds-client";

export const metadata: Metadata = {
  title: "交互音效",
  description: "Linyi UI 用 Web Audio API 实时合成的交互音效，可在线试听，也可通过 CLI 安装。",
};

export default function SoundsPage() {
  return (
    <ComponentsShell>
      <SoundsClient />
    </ComponentsShell>
  );
}
