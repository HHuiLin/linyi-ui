"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_EXIT, SPRING_SNAPPY } from "@/lib/motion";

export interface BloomMenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
}

export interface BloomMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  items: BloomMenuItem[];
  /** 展开半径（像素），默认 76 */
  radius?: number;
  /** 起止角度（度，0 为正右方、逆时针为正），默认从正上方向左展开半圈 */
  startAngle?: number;
  endAngle?: number;
  /** 受控展开状态 */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 触发按钮的读屏名称 */
  label?: string;
  /** 选择后自动收起，默认开启 */
  closeOnSelect?: boolean;
}

/**
 * 花瓣展开菜单：圆形触发按钮点开后，子操作沿圆弧错峰展开，只动 transform 与 opacity。
 * 菜单语义完整：方向键在花瓣间移动，Esc 收起并把焦点还给触发按钮。
 */
export function BloomMenu({
  items,
  radius = 76,
  startAngle = 90,
  endAngle = 270,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  label = "更多操作",
  closeOnSelect = true,
  className,
  ...props
}: BloomMenuProps) {
  const [inner, setInner] = React.useState(defaultOpen);
  const open = openProp ?? inner;
  const reduceMotion = useReducedMotion();
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const itemRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = React.useId();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const focusOnOpen = React.useRef(false);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [onOpenChange, openProp]
  );

  const firstEnabled = items.findIndex((item) => !item.disabled);
  React.useLayoutEffect(() => {
    if (open && focusOnOpen.current) {
      focusOnOpen.current = false;
      if (firstEnabled >= 0) itemRefs.current[firstEnabled]?.focus();
    }
  }, [open, firstEnabled]);

  // 点击外部收起
  React.useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, setOpen]);

  const count = items.length;
  const positions = items.map((_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const full = Math.abs(endAngle - startAngle) >= 360;
    const angle = full ? startAngle + (360 / count) * i : startAngle + (endAngle - startAngle) * t;
    const rad = (angle * Math.PI) / 180;
    return { x: Math.cos(rad) * radius, y: -Math.sin(rad) * radius };
  });

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  const onMenuKey = (event: React.KeyboardEvent, index: number) => {
    const enabled = items.map((it, i) => (it.disabled ? -1 : i)).filter((i) => i >= 0);
    const pos = enabled.indexOf(index);
    let next: number | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = enabled[(pos + 1) % enabled.length];
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = enabled[(pos - 1 + enabled.length) % enabled.length];
    else if (event.key === "Home") next = enabled[0];
    else if (event.key === "End") next = enabled[enabled.length - 1];
    else if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") event.preventDefault();
      close(event.key === "Escape");
      return;
    }
    if (next === undefined) return;
    event.preventDefault();
    itemRefs.current[next]?.focus();
  };

  return (
    <div ref={rootRef} className={cn("relative inline-flex size-12 items-center justify-center", className)} {...props}>
      {/* 收起时整组设为 inert：退出动画照常播放，但不可聚焦、读屏不可见 */}
      <div id={menuId} role="menu" aria-label={label} aria-orientation="horizontal" inert={!open} className="pointer-events-none absolute inset-0">
        {items.map((item, i) => (
          <motion.button
            key={item.id}
            ref={(el: HTMLButtonElement | null) => {
              itemRefs.current[i] = el;
            }}
            type="button"
            role="menuitem"
            aria-label={item.label}
            title={item.label}
            disabled={item.disabled}
            tabIndex={-1}
            initial={false}
            animate={
              open
                ? { x: positions[i].x, y: positions[i].y, opacity: 1, scale: 1, transition: reduceMotion ? { duration: 0 } : { ...SPRING_SNAPPY, delay: i * 0.03 } }
                : { x: 0, y: 0, opacity: 0, scale: 0.6, transition: reduceMotion ? { duration: 0 } : { ...EASE_EXIT, delay: (count - 1 - i) * 0.02 } }
            }
            className={cn(
              "absolute inset-1 inline-flex items-center justify-center rounded-pill border border-line bg-surface text-fg-secondary shadow-popover outline-none",
              "transition-colors hover:text-fg focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-40",
              open ? "pointer-events-auto" : "pointer-events-none"
            )}
            onKeyDown={(event: React.KeyboardEvent) => onMenuKey(event, i)}
            onClick={() => {
              item.onSelect?.();
              if (closeOnSelect) close(true);
            }}
          >
            {item.icon}
          </motion.button>
        ))}
      </div>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={(event) => {
          // 键盘触发时，展开后把焦点移到第一片花瓣
          focusOnOpen.current = !open && event.detail === 0;
          setOpen(!open);
        }}
        onKeyDown={(event) => {
          if ((event.key === "ArrowUp" || event.key === "ArrowDown") && !open) {
            event.preventDefault();
            focusOnOpen.current = true;
            setOpen(true);
          }
        }}
        className="relative z-[1] inline-flex size-12 cursor-pointer items-center justify-center rounded-pill bg-inverse text-fg-inverse shadow-popover outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
      >
        <Plus
          className={cn("size-5 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", open && "rotate-45")}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
