"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

export interface ScrollRollerProps extends Omit<React.ComponentPropsWithRef<"div">, "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"> {
  children: React.ReactNode;
  /** 受控：是否展开 */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 进入视口时自动展开一次，默认开启（受控时无效） */
  openOnView?: boolean;
  /** 展开时长（秒），默认 1.2 */
  duration?: number;
  /** 画心高度，默认 14rem */
  height?: string;
  /** 显示展开 / 收起按钮，默认显示 */
  showToggle?: boolean;
  /** 卷轴名称，用于读屏与按钮文字 */
  label?: string;
}

/**
 * 卷轴展开容器：画心用 clipPath 从中间向两侧舒展，两根木轴随之向外滚动。
 * 木轴、轴头与绫边颜色都通过 --oriental-scroll-* 变量覆盖。
 */
export function ScrollRoller({
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  openOnView = true,
  duration = 1.2,
  height = "14rem",
  showToggle = true,
  label = "卷轴",
  className,
  style,
  ...props
}: ScrollRollerProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const [inner, setInner] = React.useState(defaultOpen);
  const open = openProp ?? inner;
  const contentId = React.useId();

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [onOpenChange, openProp]
  );

  React.useEffect(() => {
    if (openOnView && inView && openProp === undefined && !inner) setInner(true);
    // 只在首次进入视口时触发
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  const transition = reduceMotion ? { duration: 0 } : { duration, ease: [0.16, 1, 0.3, 1] as const };

  const axis = (side: "left" | "right") => (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-3 left-3 z-[1]"
      initial={false}
      animate={{ x: open ? "0%" : side === "left" ? "50%" : "-50%" }}
      transition={transition}
    >
      <span
        className={cn("absolute -inset-y-2.5 w-3.5 rounded-[3px] shadow-[0_2px_6px_rgb(0_0_0/0.25)]", side === "left" ? "left-0 -translate-x-1/2" : "right-0 translate-x-1/2")}
        style={{
          background:
            "linear-gradient(90deg, var(--oriental-scroll-axis-shade, #3E2A1B), var(--oriental-scroll-axis, #7A5434) 45%, var(--oriental-scroll-axis-shade, #3E2A1B))",
        }}
      >
        <span
          className="absolute -top-1.5 left-1/2 h-2 w-5 -translate-x-1/2 rounded-[2px]"
          style={{ background: "var(--oriental-scroll-knob, #B08D4F)" }}
        />
        <span
          className="absolute -bottom-1.5 left-1/2 h-2 w-5 -translate-x-1/2 rounded-[2px]"
          style={{ background: "var(--oriental-scroll-knob, #B08D4F)" }}
        />
      </span>
    </motion.div>
  );

  return (
    <div ref={ref} className={cn("w-full space-y-3", className)} style={style} {...props}>
      <div className="relative px-3 py-2.5">
        <motion.div
          id={contentId}
          role="region"
          aria-label={label}
          className="relative overflow-hidden border"
          style={{
            height,
            borderColor: "var(--oriental-scroll-mount-edge, #CDBF9F)",
            background: "var(--oriental-scroll-mount, #E9E1CF)",
          }}
          initial={false}
          animate={{ clipPath: open ? "inset(0% 0% 0% 0%)" : "inset(0% 49.5% 0% 49.5%)" }}
          transition={transition}
          inert={!open}
        >
          <div className="absolute inset-y-2 inset-x-5 overflow-hidden" style={{ background: "var(--oriental-scroll-paper, #F4EFE3)" }}>
            {children}
          </div>
        </motion.div>
        {axis("left")}
        {axis("right")}
      </div>
      {showToggle && (
        <div className="flex justify-center">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={contentId}
            onClick={() => setOpen(!open)}
            className="ui-btn ui-btn-default h-control-sm rounded-pill px-3 text-[11px]"
          >
            {open ? `收起${label}` : `展开${label}`}
          </button>
        </div>
      )}
    </div>
  );
}
