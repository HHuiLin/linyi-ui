"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Folder, FileText, Sparkles, Code2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { INSTANT_TRANSITION, SPRING_BOUNCY, SPRING_SNAPPY } from "@/lib/motion";

export interface FolderDocumentCard {
  id: string;
  title: string;
  tag: string;
  updatedAt: string;
  summary: string;
  tone: "accent" | "surface" | "muted";
}

export interface ProjectFolderProps {
  title?: string;
  itemCount?: number;
  documents?: FolderDocumentCard[];
  selectedId?: string | null;
  onSelectDocument?: (doc: FolderDocumentCard) => void;
  defaultOpen?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_DOCUMENTS: FolderDocumentCard[] = [
  {
    id: "doc-tokens",
    title: "设计令牌规范",
    tag: "TOKENS",
    updatedAt: "10 分钟前",
    summary: "包含浅色宣纸与暖曜石双主题色彩、1px 发丝边框及圆角层级定义。",
    tone: "accent",
  },
  {
    id: "doc-motion",
    title: "物理弹簧参数",
    tag: "MOTION",
    updatedAt: "2 小时前",
    summary: "校准 SPRING_SNAPPY、SPRING_SMOOTH 与 SPRING_BOUNCY 三组响应曲线。",
    tone: "surface",
  },
  {
    id: "doc-spec",
    title: "无障碍交互清单",
    tag: "A11Y",
    updatedAt: "昨天",
    summary: "覆盖焦点可见环、ARIA 状态同步及键盘快捷键行为基线。",
    tone: "muted",
  },
];

const CARD_TRANSFORMS = [
  { rot: -13, x: -34, y: -38, compactX: -20, compactY: -28 },
  { rot: 0, x: 0, y: -48, compactX: 0, compactY: -34 },
  { rot: 13, x: 34, y: -36, compactX: 20, compactY: -26 },
];

export function ProjectFolder({
  title = "Linyi UI 资产",
  itemCount = 46,
  documents = DEFAULT_DOCUMENTS,
  selectedId,
  onSelectDocument,
  defaultOpen = false,
  compact = false,
  className,
}: ProjectFolderProps) {
  const reduce = !!useReducedMotion();
  const [hovered, setHovered] = React.useState(false);
  const [pinned, setPinned] = React.useState(defaultOpen);

  const isOpen = hovered || pinned;
  const cards = documents.slice(0, 3);

  const handleToggle = () => {
    setPinned((p) => !p);
  };

  return (
    <div
      // 悬停预览只对鼠标生效；触屏通过轻点文件夹切换固定展开，
      // 否则模拟悬停态在触屏上永远不会被清除，导致无法收起。
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setHovered(false);
      }}
      className={cn(
        "relative flex flex-col items-center justify-end select-none",
        compact ? "h-32 w-44 pt-8" : "h-44 w-64 pt-12",
        className
      )}
    >
      {/* Back Folder Tab */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute bottom-2 rounded-t-[10px] rounded-b-[14px] border border-line-strong bg-well",
          compact ? "h-20 w-36" : "h-24 w-48"
        )}
      >
        <div
          className={cn(
            "absolute -top-2.5 left-2.5 rounded-t-[7px] border border-b-0 border-line-strong bg-well",
            compact ? "h-3 w-12" : "h-3.5 w-16"
          )}
        />
      </div>

      {/* 3 Fanned Preview Cards */}
      {cards.map((doc, idx) => {
        const pose = CARD_TRANSFORMS[idx] ?? CARD_TRANSFORMS[1];
        const isSelected = selectedId === doc.id;
        const toneClasses =
          doc.tone === "accent"
            ? "bg-accent text-accent-fg border-accent-border"
            : doc.tone === "surface"
              ? "bg-surface text-fg border-line-strong"
              : "bg-surface-2 text-fg border-line-strong";

        return (
          <motion.button
            key={doc.id}
            type="button"
            tabIndex={isOpen ? 0 : -1}
            onClick={() => {
              setPinned(true);
              onSelectDocument?.(doc);
            }}
            animate={{
              x: isOpen ? (compact ? pose.compactX : pose.x) : 0,
              y: isOpen ? (compact ? pose.compactY : pose.y) : -8,
              rotate: isOpen ? pose.rot : 0,
              scale: isOpen ? (isSelected ? 1.04 : 1) : 0.9,
            }}
            transition={reduce ? INSTANT_TRANSITION : SPRING_BOUNCY}
            aria-label={`预览文档：${doc.title}`}
            className={cn(
              "absolute bottom-6 flex cursor-pointer flex-col justify-between rounded-control border p-2 text-left shadow-popover transition-shadow",
              compact ? "h-16 w-22" : "h-24 w-30 p-2.5",
              toneClasses,
              isSelected && "ring-2 ring-accent ring-offset-2 ring-offset-canvas"
            )}
            style={{ zIndex: idx === 1 ? 6 : 5 }}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="truncate font-mono-num text-[9px] font-medium opacity-80">
                {doc.tag}
              </span>
              {idx === 0 ? (
                <Sparkles className="h-2.5 w-2.5 flex-shrink-0 opacity-85" />
              ) : idx === 1 ? (
                <Code2 className="h-2.5 w-2.5 flex-shrink-0 opacity-75" />
              ) : (
                <FileText className="h-2.5 w-2.5 flex-shrink-0 opacity-75" />
              )}
            </div>
            <div>
              <div className="truncate text-[10px] font-semibold leading-tight">{doc.title}</div>
              {!compact && (
                <div className="mt-1 space-y-1 opacity-45" aria-hidden="true">
                  <div className="h-1 w-4/5 rounded-full bg-current" />
                  <div className="h-1 w-3/5 rounded-full bg-current" />
                </div>
              )}
            </div>
          </motion.button>
        );
      })}

      {/* Front Folder Pocket Trigger */}
      <motion.button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-label={`${title}，共 ${itemCount} 项，${isOpen ? "收起" : "展开"}预览`}
        animate={{
          y: isOpen ? 2 : 0,
          scaleY: isOpen ? 0.96 : 1,
        }}
        whileTap={reduce ? undefined : { scale: 0.98 }}
        transition={reduce ? INSTANT_TRANSITION : SPRING_SNAPPY}
        className={cn(
          "relative z-10 flex cursor-pointer flex-col justify-between rounded-[14px] border border-white/12 bg-inverse text-left text-fg-inverse shadow-dialog",
          compact ? "h-16 w-36 p-3" : "h-20 w-48 p-3.5"
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <Folder className="h-4 w-4 text-accent" aria-hidden="true" />
          <span className="rounded-pill bg-white/10 px-2 py-0.5 font-mono-num text-[10px]">
            {itemCount} 项
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-medium">{title}</span>
          <span className="font-mono-num text-[10px] opacity-60">
            {pinned ? "已展开" : isOpen ? "预览" : "点击"}
          </span>
        </div>
      </motion.button>
    </div>
  );
}
