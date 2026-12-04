"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, LayoutGroup, motion, MotionConfig, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { BLUR, EASE_LEAVE, FADE_REDUCED_IN, FADE_REDUCED_OUT, PRESS_SCALE, SPRING_MORPH } from "@/lib/motion";

interface MorphingDialogContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  uid: string;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  titleId: string;
  descriptionId: string;
  origin: "trigger" | "center";
  reduceMotion: boolean;
}

const MorphingDialogContext = React.createContext<MorphingDialogContextValue | null>(null);

function useMorphingDialog(part: string) {
  const ctx = React.useContext(MorphingDialogContext);
  if (!ctx) throw new Error(`${part} 需要放在 <MorphingDialog> 内`);
  return ctx;
}

export interface MorphingDialogProps {
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 形变起点：trigger 从触发卡片长出，center 从屏幕中心形变展开 */
  origin?: "trigger" | "center";
}

/** 共享变形弹层：触发卡片与展开后的浮层共用 layoutId，或从中心平滑形变展开 */
export function MorphingDialog({
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  origin = "trigger",
}: MorphingDialogProps) {
  const [inner, setInner] = React.useState(defaultOpen);
  const open = openProp ?? inner;
  const uid = React.useId().replace(/:/g, "");
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const reduceMotion = useReducedMotion() ?? false;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [onOpenChange, openProp]
  );

  const ctx = React.useMemo(
    () => ({
      open,
      setOpen,
      uid,
      triggerRef,
      titleId: `${uid}-title`,
      descriptionId: `${uid}-desc`,
      origin,
      reduceMotion,
    }),
    [open, setOpen, uid, origin, reduceMotion]
  );

  return (
    <MorphingDialogContext.Provider value={ctx}>
      <MotionConfig transition={reduceMotion ? { duration: 0 } : SPRING_MORPH}>
        <LayoutGroup id={uid}>{children}</LayoutGroup>
      </MotionConfig>
    </MorphingDialogContext.Provider>
  );
}

export interface MorphingDialogTriggerProps
  extends Omit<React.ComponentPropsWithoutRef<typeof motion.button>, "layoutId" | "ref"> {
  ref?: React.Ref<HTMLButtonElement>;
}

export function MorphingDialogTrigger({ className, children, onClick, ref, style, ...props }: MorphingDialogTriggerProps) {
  const { open, setOpen, uid, triggerRef, origin, reduceMotion } = useMorphingDialog("MorphingDialogTrigger");
  return (
    <motion.button
      ref={(el: HTMLButtonElement | null) => {
        triggerRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      type="button"
      layoutId={origin === "trigger" && !reduceMotion ? `${uid}-surface` : undefined}
      whileTap={reduceMotion ? undefined : { scale: PRESS_SCALE }}
      aria-haspopup="dialog"
      aria-expanded={open}
      className={cn("relative cursor-pointer touch-manipulation overflow-hidden text-left outline-none focus-visible:ring-2 focus-visible:ring-accent", className)}
      style={{ borderRadius: 14, ...style }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(true);
      }}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export interface MorphingDialogSharedProps extends Omit<React.ComponentPropsWithoutRef<typeof motion.div>, "layoutId"> {
  /** 在触发卡片与浮层里各放一份相同 id 的元素，它们会互相变形 */
  id: string;
}

/** 触发卡片与浮层之间共享的子元素，例如封面图与标题 */
export function MorphingDialogShared({ id, className, ...props }: MorphingDialogSharedProps) {
  const { uid } = useMorphingDialog("MorphingDialogShared");
  return <motion.div layoutId={`${uid}-${id}`} className={className} {...props} />;
}

export interface MorphingDialogContentProps extends Omit<React.ComponentPropsWithoutRef<typeof motion.div>, "layoutId"> {
  /** 点击遮罩关闭，默认开启 */
  closeOnBackdrop?: boolean;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function MorphingDialogContent({ className, children, closeOnBackdrop = true, style, ...props }: MorphingDialogContentProps) {
  const { open, setOpen, uid, triggerRef, titleId, descriptionId, origin, reduceMotion } = useMorphingDialog("MorphingDialogContent");
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const backdropRef = React.useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  React.useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // 浮层与触发器在同一次提交中挂载，这里可以直接把焦点移进去
    const first = panelRef.current?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? panelRef.current)?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const nodes = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      // 关闭后把焦点还给触发卡片
      trigger?.focus();
    };
  }, [open, setOpen, triggerRef]);

  if (!mounted) return null;

  const markInertOnExit = (node: HTMLElement | null, definition: unknown) => {
    if (!node || !definition || typeof definition !== "object") return;
    if ("opacity" in definition && (definition as { opacity?: number }).opacity === 0) {
      node.setAttribute("inert", "");
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div key={`${uid}-layer`} className="fixed inset-0 z-[var(--z-modal)]">
          <motion.div
            ref={backdropRef}
            aria-hidden="true"
            className="fixed inset-0 bg-[var(--scrim-backdrop)] backdrop-blur-[4px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: reduceMotion ? FADE_REDUCED_IN : undefined }}
            exit={{ opacity: 0, transition: reduceMotion ? FADE_REDUCED_OUT : EASE_LEAVE }}
            onAnimationStart={(definition) => markInertOnExit(backdropRef.current, definition)}
            onClick={() => closeOnBackdrop && setOpen(false)}
          />
          <div className="pointer-events-none fixed inset-0 flex items-center justify-center p-4">
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={descriptionId}
              tabIndex={-1}
              layoutId={origin === "trigger" && !reduceMotion ? `${uid}-surface` : undefined}
              initial={
                origin === "center"
                  ? reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.9, filter: `blur(${BLUR.panel}px)` }
                  : undefined
              }
              animate={
                origin === "center"
                  ? reduceMotion
                    ? { opacity: 1, transition: FADE_REDUCED_IN }
                    : { opacity: 1, scale: 1, filter: "blur(0px)", transition: SPRING_MORPH }
                  : undefined
              }
              exit={
                reduceMotion
                  ? { opacity: 0, transition: FADE_REDUCED_OUT }
                  : origin === "center"
                    ? { opacity: 0, scale: 0.94, filter: `blur(${BLUR.panelLeave}px)`, transition: EASE_LEAVE }
                    : { opacity: 0, transition: EASE_LEAVE }
              }
              onAnimationStart={(definition) => markInertOnExit(panelRef.current, definition)}
              className={cn(
                "pointer-events-auto relative max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto border border-line-strong bg-surface text-fg shadow-dialog outline-none",
                className
              )}
              style={{ borderRadius: 18, ...style }}
              {...props}
            >
              {children}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export function MorphingDialogTitle({ className, ...props }: React.ComponentPropsWithRef<"h2">) {
  const { titleId } = useMorphingDialog("MorphingDialogTitle");
  return <h2 id={titleId} className={cn("text-base font-semibold tracking-tight text-fg", className)} {...props} />;
}

export function MorphingDialogDescription({ className, ...props }: React.ComponentPropsWithRef<"div">) {
  const { descriptionId } = useMorphingDialog("MorphingDialogDescription");
  return <div id={descriptionId} className={cn("text-sm leading-relaxed text-fg-secondary", className)} {...props} />;
}

export function MorphingDialogClose({ className, children, onClick, ...props }: React.ComponentPropsWithRef<"button">) {
  const { setOpen } = useMorphingDialog("MorphingDialogClose");
  return (
    <button
      type="button"
      aria-label={children ? undefined : "关闭"}
      className={cn(
        children
          ? ""
          : "absolute top-3 right-3 z-[1] inline-flex size-8 items-center justify-center rounded-pill bg-surface/80 text-fg-secondary backdrop-blur-sm transition-[color,background-color,transform] duration-150 motion-reduce:transition-none hover:bg-well hover:text-fg active:scale-95",
        "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent",
        className
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(false);
      }}
      {...props}
    >
      {children ?? <X className="size-4" aria-hidden="true" />}
    </button>
  );
}
