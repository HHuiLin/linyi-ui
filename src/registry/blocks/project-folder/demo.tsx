"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import { FileText, Clock } from "lucide-react";
import { ProjectFolder, type FolderDocumentCard } from "./component";
import { SPRING_SNAPPY } from "@/lib/motion";

export interface ProjectFolderDemoProps {
  compact?: boolean;
}

const DEMO_DOCS: FolderDocumentCard[] = [
  {
    id: "doc-tokens",
    title: "设计令牌规范",
    tag: "TOKENS",
    updatedAt: "10 分钟前",
    summary: "统一管理浅色宣纸与暖曜石双主题变量、1px 发丝边框与同心圆角阶梯。",
    tone: "accent",
  },
  {
    id: "doc-motion",
    title: "物理弹簧参数",
    tag: "MOTION",
    updatedAt: "2 小时前",
    summary: "封装 SPRING_SNAPPY、SPRING_SMOOTH 与 SPRING_BOUNCY 三组标准弹性曲线。",
    tone: "surface",
  },
  {
    id: "doc-spec",
    title: "无障碍交互清单",
    tag: "A11Y",
    updatedAt: "昨天",
    summary: "规范键盘焦点指示器、ARIA 语义角色及高对比度文本检验标准。",
    tone: "muted",
  },
];

export function ProjectFolderDemo({ compact = false }: ProjectFolderDemoProps) {
  const [selectedDoc, setSelectedDoc] = React.useState<FolderDocumentCard>(DEMO_DOCS[1]);

  if (compact) {
    return (
      <div className="flex w-full items-center justify-center">
        <ProjectFolder title="Linyi UI 资产" itemCount={46} documents={DEMO_DOCS} compact />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5 py-2">
      <ProjectFolder
        title="Linyi UI 资产"
        itemCount={46}
        documents={DEMO_DOCS}
        selectedId={selectedDoc.id}
        onSelectDocument={setSelectedDoc}
        defaultOpen
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={selectedDoc.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={SPRING_SNAPPY}
          className="w-full rounded-well border border-line bg-surface p-4 shadow-panel"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-control bg-accent-soft text-accent">
                <FileText className="h-3.5 w-3.5" />
              </span>
              <div>
                <div className="text-xs font-semibold text-fg">{selectedDoc.title}</div>
                <div className="mt-0.5 flex items-center gap-1.5 font-mono-num text-[10px] text-fg-muted">
                  <span>{selectedDoc.tag}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5">
                    <Clock className="h-2.5 w-2.5" />
                    {selectedDoc.updatedAt}
                  </span>
                </div>
              </div>
            </div>
            <span className="rounded-pill border border-line bg-surface-2 px-2.5 py-0.5 text-[10px] text-fg-secondary">
              当前预览
            </span>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-fg-secondary">{selectedDoc.summary}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
