"use client";

import * as React from "react";
import { Columns3, Rows3 } from "lucide-react";
import { cn } from "@/lib/cn";

export type ColophonDirection = "auto" | "vertical" | "horizontal";

export interface VerticalColophonProps extends Omit<React.ComponentPropsWithRef<"article">, "title"> {
  title?: React.ReactNode;
  children: React.ReactNode;
  /** 落款，如「丙午冬月 书于听雨轩」 */
  signature?: React.ReactNode;
  /** 印章插槽，放在落款旁 */
  seal?: React.ReactNode;
  /** 受控阅读方向；auto 按组件自身宽度判断，足够宽时竖排 */
  direction?: ColophonDirection;
  defaultDirection?: ColophonDirection;
  onDirectionChange?: (direction: Exclude<ColophonDirection, "auto">) => void;
  /** 显示切换阅读方向的按钮，默认显示 */
  showToggle?: boolean;
  /** 竖排时的版心高度，默认 17rem */
  height?: string;
}

/**
 * 竖排题跋卡：宽时用 writing-mode: vertical-rl 自右向左竖排，窄时自动改为横排。
 * 判断依据是组件自身宽度（容器查询），也可以手动切换并受控。
 */
export function VerticalColophon({
  title,
  children,
  signature,
  seal,
  direction: directionProp,
  defaultDirection = "auto",
  onDirectionChange,
  showToggle = true,
  height = "17rem",
  className,
  ...props
}: VerticalColophonProps) {
  const [inner, setInner] = React.useState<ColophonDirection>(defaultDirection);
  const direction = directionProp ?? inner;
  const bodyRef = React.useRef<HTMLDivElement | null>(null);
  const [isVertical, setIsVertical] = React.useState(direction === "vertical");

  // auto 时读取实际生效的 writing-mode，用于按钮状态与文字
  React.useEffect(() => {
    if (direction !== "auto") {
      setIsVertical(direction === "vertical");
      return;
    }
    const el = bodyRef.current;
    if (!el) return;
    const read = () => setIsVertical(getComputedStyle(el).writingMode.startsWith("vertical"));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [direction]);

  const toggle = () => {
    const next = isVertical ? "horizontal" : "vertical";
    if (directionProp === undefined) setInner(next);
    onDirectionChange?.(next);
  };

  const modeClass =
    direction === "vertical"
      ? "[writing-mode:vertical-rl]"
      : direction === "horizontal"
        ? "[writing-mode:horizontal-tb]"
        : "@sm:[writing-mode:vertical-rl]";

  return (
    <article
      className={cn(
        "@container relative w-full rounded-panel border p-5 text-fg",
        className
      )}
      style={{
        background: "var(--oriental-colophon-paper, var(--bg-surface))",
        borderColor: "var(--oriental-colophon-edge, var(--line-strong))",
      }}
      {...props}
    >
      {showToggle && (
        <button
          type="button"
          aria-pressed={isVertical}
          aria-label={isVertical ? "改为横排阅读" : "改为竖排阅读"}
          onClick={toggle}
          className="absolute top-2.5 left-2.5 z-[1] inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-fg-muted outline-none transition-colors hover:bg-well hover:text-fg focus-visible:ring-2 focus-visible:ring-accent"
        >
          {isVertical ? <Rows3 className="size-3.5" aria-hidden="true" /> : <Columns3 className="size-3.5" aria-hidden="true" />}
        </button>
      )}
      <div
        ref={bodyRef}
        tabIndex={isVertical ? 0 : undefined}
        aria-label={isVertical ? "竖排正文，可横向滚动" : undefined}
        role={isVertical ? "group" : undefined}
        className={cn(
          "font-kai leading-loose tracking-[0.08em]",
          modeClass,
          isVertical ? "mx-auto overflow-x-auto rounded-[6px] outline-none [text-orientation:mixed] focus-visible:ring-2 focus-visible:ring-accent" : "pt-6"
        )}
        style={isVertical ? { height, maxWidth: "100%" } : undefined}
      >
        {title && <h3 className={cn("text-base font-semibold text-fg", isVertical ? "ml-4" : "mb-3")}>{title}</h3>}
        <div className="text-sm text-fg-secondary">{children}</div>
        {(signature || seal) && (
          <footer className={cn("flex items-end gap-2 text-xs text-fg-muted", isVertical ? "mr-6 justify-end" : "mt-4 justify-end")}>
            {signature && <span>{signature}</span>}
            {seal && <span className={isVertical ? "[writing-mode:horizontal-tb]" : undefined}>{seal}</span>}
          </footer>
        )}
      </div>
    </article>
  );
}
