"use client";

import * as React from "react";

/**
 * 菜单 / 选择器列表的当前行滑动高亮条。
 * 监听容器内 Base UI 切换的 `data-highlighted` 属性，直接驱动独立背景层的位置与尺寸，
 * 避免每帧触发 React 重渲染；首次出现直接落位，随后在选项间平滑滑过。
 */
export function useSlidingHighlight<T extends HTMLElement>() {
  const [container, setContainer] = React.useState<T | null>(null);
  const highlightRef = React.useRef<HTMLSpanElement | null>(null);

  React.useEffect(() => {
    const root = container;
    if (!root) return;

    let ready = false;
    let rafId = 0;

    const sync = () => {
      const bar = highlightRef.current;
      if (!bar) return;
      const active = root.querySelector<HTMLElement>("[data-highlighted]");
      if (!active || active.offsetHeight === 0) {
        bar.style.opacity = "0";
        bar.removeAttribute("data-ready");
        root.removeAttribute("data-sliding-highlight");
        ready = false;
        return;
      }

      // 计算高亮项相对滚动容器内容坐标系的偏移，避免滚动或外层缩放干扰
      let x = 0;
      let y = 0;
      let cursor: HTMLElement | null = active;
      while (cursor && cursor !== root) {
        x += cursor.offsetLeft;
        y += cursor.offsetTop;
        cursor = cursor.offsetParent as HTMLElement | null;
      }
      if (cursor !== root) {
        const rootRect = root.getBoundingClientRect();
        const itemRect = active.getBoundingClientRect();
        x = itemRect.left - rootRect.left + root.scrollLeft;
        y = itemRect.top - rootRect.top + root.scrollTop;
      }

      bar.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      bar.style.width = `${active.offsetWidth}px`;
      bar.style.height = `${active.offsetHeight}px`;
      bar.style.opacity = "1";
      bar.dataset.destructive =
        active.getAttribute("data-destructive") === "true" ? "true" : "false";
      root.setAttribute("data-sliding-highlight", "true");

      if (!ready) {
        ready = true;
        window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(() => {
          if (highlightRef.current) highlightRef.current.dataset.ready = "true";
        });
      }
    };

    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-highlighted"],
      subtree: true,
      childList: true,
    });
    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    resizeObserver?.observe(root);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver?.disconnect();
    };
  }, [container]);

  const containerRef = React.useCallback((node: T | null) => {
    setContainer((prev) => (prev === node ? prev : node));
  }, []);

  return { containerRef, highlightRef };
}

export function SlidingHighlightBar({
  highlightRef,
}: {
  highlightRef: React.RefObject<HTMLSpanElement | null>;
}) {
  return (
    <span
      ref={highlightRef}
      data-slot="menu-highlight"
      aria-hidden="true"
      className="ui-menu-highlight"
    />
  );
}
