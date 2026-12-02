"use client";

import { useCallback, useEffect, useState, type PointerEvent, type Ref } from "react";

/** 退场这一帧起不可点、不可聚焦。浮层卸掉之前，点击落在这一层上。 */
export function blockEndingPointer(event: PointerEvent<HTMLElement>) {
  if (!event.currentTarget.hasAttribute("data-ending-style")) return;
  event.preventDefault();
  event.stopPropagation();
}

export function useInertWhileEnding<T extends HTMLElement>() {
  const [node, setNode] = useState<T | null>(null);

  useEffect(() => {
    if (!node) return;
    const sync = () => {
      if (node.hasAttribute("data-ending-style")) node.setAttribute("inert", "");
      else node.removeAttribute("inert");
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(node, { attributes: true, attributeFilter: ["data-ending-style"] });
    return () => observer.disconnect();
  }, [node]);

  return useCallback((next: T | null) => {
    setNode((prev) => (prev === next ? prev : next));
  }, []);
}

export function mergeNodeRef<T>(ours: (node: T | null) => void, theirs: Ref<T> | undefined) {
  return (node: T | null) => {
    ours(node);
    if (typeof theirs === "function") theirs(node);
    else if (theirs) theirs.current = node;
  };
}
