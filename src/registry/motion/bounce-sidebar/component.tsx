"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotionConfig, type AnimationPlaybackControls } from "motion/react";
import { cn } from "@/lib/cn";

export interface BounceSidebarItem {
  /** 唯一标识，也是导航的当前值 */
  id: string;
  /** 这一项的文字 */
  label: React.ReactNode;
  /** 链接地址；填了就渲染成链接，否则是按钮 */
  href?: string;
  /** 文字前的图标 */
  icon?: React.ReactNode;
  /** 变灰且不能选 */
  disabled?: boolean;
  /** 链接在哪里打开，只对链接生效 */
  target?: "_blank" | "_self" | "_parent" | "_top";
  /** 链接的 rel。target 为 _blank 时默认 noreferrer noopener */
  rel?: string;
}

export interface BounceSidebarProps {
  /** 导航里的项目，按顺序排列 */
  items: BounceSidebarItem[];
  /** 当前项，受控时传入 */
  value?: string;
  /** 非受控时一开始的当前项。默认第一项 */
  defaultValue?: string;
  /** 选中某一项时调用 */
  onValueChange?: (value: string) => void;
  /** 竖排放在侧边，横排给窄屏放在顶部。默认 vertical */
  orientation?: "vertical" | "horizontal";
  /** 圆点颜色。默认 accent */
  tone?: "accent" | "seal";
  /** 导航地标的读屏名称。默认「分区导航」 */
  "aria-label"?: string;
  /** 自定义链接元素，例如接 next/link。拿到要透传的属性和这一项 */
  renderLink?: (props: React.ComponentPropsWithRef<"a">, item: BounceSidebarItem) => React.ReactNode;
  /** 合并到根元素 */
  className?: string;
  /** 合并到每一项 */
  itemClassName?: string;
}

const DOT = 6;
const MAX_BULGE = 34;

/** 远跳更软更慢一点；进度弹簧允许越过 1，落地时沿曲线末端轻轻弹一下 */
function jumpSpring(travel: number) {
  const far = Math.min(1, Math.max(0, (travel - 48) / 140));
  return { type: "spring" as const, stiffness: 300 - 80 * far, damping: 15 + 2 * far, mass: 0.4 + 0.15 * far };
}

/**
 * 弹跳导航：一列分区导航，当前项前的小圆点沿侧向鼓出的弧线跳到新位置，落地时轻轻弹一下。
 */
export function BounceSidebar({
  items,
  value,
  defaultValue,
  onValueChange,
  orientation = "vertical",
  tone = "accent",
  "aria-label": ariaLabel = "分区导航",
  renderLink,
  className,
  itemClassName,
}: BounceSidebarProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const vertical = orientation === "vertical";
  const [inner, setInner] = React.useState(defaultValue ?? items[0]?.id ?? "");
  const requested = value ?? inner;
  const current = items.some((item) => item.id === requested) ? requested : (items[0]?.id ?? "");

  const listRef = React.useRef<HTMLUListElement>(null);
  const rowRefs = React.useRef(new Map<string, HTMLLIElement>());
  const focusRefs = React.useRef(new Map<string, HTMLElement>());
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const placed = React.useRef(false);
  const flight = React.useRef<AnimationPlaybackControls | null>(null);

  const targetOf = React.useCallback(
    (id: string) => {
      const row = rowRefs.current.get(id);
      if (!row) return null;
      return vertical
        ? { x: 0, y: row.offsetTop + (row.offsetHeight - DOT) / 2 }
        : { x: row.offsetLeft + (row.offsetWidth - DOT) / 2, y: 0 };
    },
    [vertical]
  );

  const snap = React.useCallback(() => {
    const target = targetOf(current);
    if (!target) return;
    flight.current?.stop();
    x.set(target.x);
    y.set(target.y);
    placed.current = true;
  }, [current, targetOf, x, y]);

  React.useLayoutEffect(() => {
    const target = targetOf(current);
    if (!target) return;
    if (!placed.current || reduce) {
      snap();
      return;
    }
    const from = { x: x.get(), y: y.get() };
    const dx = target.x - from.x;
    const dy = target.y - from.y;
    const travel = Math.hypot(dx, dy);
    if (travel < 1) return;
    // 控制点：起终点连线的中点，朝远离文字的一侧推出去
    const bulge = Math.min(MAX_BULGE, travel * 0.28);
    const control = vertical
      ? { x: from.x - bulge, y: (from.y + target.y) / 2 }
      : { x: (from.x + target.x) / 2, y: from.y + bulge };
    flight.current?.stop();
    flight.current = animate(0, 1, {
      ...jumpSpring(travel),
      onUpdate: (t) => {
        const u = 1 - t;
        x.set(u * u * from.x + 2 * u * t * control.x + t * t * target.x);
        y.set(u * u * from.y + 2 * u * t * control.y + t * t * target.y);
      },
    });
  }, [current, reduce, snap, targetOf, vertical, x, y]);

  React.useEffect(() => () => flight.current?.stop(), []);

  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    let first = true;
    const observer = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      snap();
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [snap]);

  const choose = (item: BounceSidebarItem) => {
    if (item.disabled) return;
    if (value === undefined) setInner(item.id);
    onValueChange?.(item.id);
  };

  const enabled = items.filter((item) => !item.disabled);
  const moveFocus = (event: React.KeyboardEvent, item: BounceSidebarItem) => {
    const back = vertical ? "ArrowUp" : "ArrowLeft";
    const forward = vertical ? "ArrowDown" : "ArrowRight";
    const index = enabled.findIndex((other) => other.id === item.id);
    let next: BounceSidebarItem | undefined;
    if (event.key === back) next = enabled[(index - 1 + enabled.length) % enabled.length];
    else if (event.key === forward) next = enabled[(index + 1) % enabled.length];
    else if (event.key === "Home") next = enabled[0];
    else if (event.key === "End") next = enabled[enabled.length - 1];
    if (!next) return;
    event.preventDefault();
    focusRefs.current.get(next.id)?.focus();
  };

  return (
    <nav aria-label={ariaLabel} className={cn("relative", className)}>
      <ul
        ref={listRef}
        className={cn("relative m-0 flex list-none p-0", vertical ? "flex-col gap-1 pl-6" : "flex-row gap-1 overflow-x-auto pb-4")}
      >
        <li aria-hidden="true" className="pointer-events-none absolute inset-0">
          <motion.span
            style={{ x, y }}
            className={cn(
              "absolute block size-1.5 rounded-full",
              vertical ? "left-2.5 top-0" : "bottom-1.5 left-0",
              tone === "seal" ? "bg-seal" : "bg-accent"
            )}
          />
        </li>
        {items.map((item) => {
          const active = item.id === current;
          const setRef = (node: HTMLElement | null) => {
            if (node) focusRefs.current.set(item.id, node);
            else focusRefs.current.delete(item.id);
          };
          const shared = {
            "aria-current": active ? ("page" as const) : undefined,
            "data-active": active || undefined,
            onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => moveFocus(event, item),
            className: cn(
              "flex min-h-9 w-full items-center gap-2 whitespace-nowrap rounded-[8px] px-2 text-left text-sm font-medium outline-none transition-colors",
              "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
              active ? "text-fg" : "text-fg-muted hover:text-fg",
              item.disabled && "cursor-not-allowed opacity-45 hover:text-fg-muted",
              itemClassName
            ),
          };
          const content = (
            <>
              {item.icon ? (
                <span aria-hidden="true" className="shrink-0 [&_svg]:size-4">
                  {item.icon}
                </span>
              ) : null}
              <span>{item.label}</span>
            </>
          );
          let control: React.ReactNode;
          if (item.href) {
            const linkProps: React.ComponentPropsWithRef<"a"> = {
              ...shared,
              ref: setRef,
              href: item.disabled ? undefined : item.href,
              target: item.target,
              rel: item.rel ?? (item.target === "_blank" ? "noreferrer noopener" : undefined),
              "aria-disabled": item.disabled || undefined,
              tabIndex: item.disabled ? -1 : undefined,
              role: item.disabled ? "link" : undefined,
              onClick: (event) => {
                if (item.disabled) {
                  event.preventDefault();
                  return;
                }
                choose(item);
              },
              children: content,
            };
            control = renderLink ? renderLink(linkProps, item) : <a {...linkProps} />;
          } else {
            control = (
              <button ref={setRef} type="button" disabled={item.disabled} onClick={() => choose(item)} {...shared}>
                {content}
              </button>
            );
          }
          return (
            <li
              key={item.id}
              ref={(node) => {
                if (node) rowRefs.current.set(item.id, node);
                else rowRefs.current.delete(item.id);
              }}
              className="relative"
            >
              {control}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
