"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * 窄宽度留在本页。框架自己有一份文档，宽度跟外面这一块一样，
 * 组件按这个宽度重排。不打开 /preview 那条路由。
 */
export function MediaFrame({
  title,
  theme,
  children,
}: {
  title: string;
  theme: string;
  children: ReactNode;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [root, setRoot] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    if (!iframe || !doc || doc.getElementById("media-frame-root")) return;

    const htmlClass = document.documentElement.className;
    const bodyClass = document.body.className;
    doc.open();
    doc.write(
      `<!DOCTYPE html><html class="${htmlClass}" data-theme="${theme}" data-preset="xuan"><head><meta charset="utf-8"></head><body class="${bodyClass}" style="margin:0;background:transparent"><div id="media-frame-root"></div></body></html>`,
    );
    doc.close();

    for (const node of document.head.querySelectorAll('link[rel="stylesheet"], style')) {
      doc.head.appendChild(node.cloneNode(true));
    }
    if (document.adoptedStyleSheets?.length) {
      doc.adoptedStyleSheets = [...document.adoptedStyleSheets];
    }

    const mount = doc.getElementById("media-frame-root");
    if (mount) setRoot(mount);
  }, [theme]);

  useLayoutEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    doc.documentElement.dataset.theme = theme;
    doc.documentElement.dataset.preset = "xuan";
  }, [theme, root]);

  useLayoutEffect(() => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    if (!iframe || !doc || !root) return;
    const apply = () => {
      const next = Math.max(root.scrollHeight, doc.body.scrollHeight);
      iframe.style.height = `${next}px`;
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(root);
    observer.observe(doc.body);
    return () => observer.disconnect();
  }, [root]);

  return (
    <>
      <iframe ref={iframeRef} title={title} className="block w-full border-0 bg-transparent" />
      {root ? createPortal(children, root) : null}
    </>
  );
}
