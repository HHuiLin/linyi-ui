"use client";

import * as React from "react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";
import { isFinePointer } from "@/lib/fine-pointer";

const { stiffness, damping, mass } = SPRING_SNAPPY as { stiffness: number; damping: number; mass: number };

export interface MagneticButtonProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  children: React.ReactNode;
  /** 跟随强度，0–1，默认 0.35 */
  strength?: number;
  /** 最大偏移（像素），默认 8 */
  max?: number;
  /** 感应范围向外扩展的像素，默认 12 */
  padding?: number;
  disabled?: boolean;
}

/**
 * 磁吸交互容器：包住任意按钮或图标，鼠标靠近时朝指针轻微偏移，离开后弹回原位。
 * 偏移由 MotionValue 驱动 transform，不重渲染；触屏与减弱动效下不偏移，点击直接透传。
 */
export function MagneticButton({
  children,
  strength = 0.35,
  max = 8,
  padding = 12,
  disabled = false,
  className,
  style,
  onPointerMove,
  onPointerLeave,
  ...props
}: MagneticButtonProps) {
  const reduceMotion = useReducedMotion();
  const x = useSpring(0, { stiffness, damping, mass });
  const y = useSpring(0, { stiffness, damping, mass });
  const active = !disabled && !reduceMotion;

  const clamp = (v: number) => Math.max(-max, Math.min(max, v));

  return (
    <div
      className={cn("inline-block", className)}
      style={{ padding, margin: -padding, ...style }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (!active || !isFinePointer() || event.pointerType !== "mouse") return;
        const rect = event.currentTarget.getBoundingClientRect();
        x.set(clamp((event.clientX - (rect.left + rect.width / 2)) * strength));
        y.set(clamp((event.clientY - (rect.top + rect.height / 2)) * strength));
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        x.set(0);
        y.set(0);
      }}
      {...props}
    >
      <motion.div className="inline-block" style={{ x, y }}>
        {children}
      </motion.div>
    </div>
  );
}
