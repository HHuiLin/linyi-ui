"use client";

import * as React from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotionConfig } from "motion/react";
import { Check, Link2, Mail, MessageCircle, Share2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  EASE_LEAVE,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  PRESS_SCALE_SMALL,
  SPRING_BOUNCY,
  SPRING_SNAPPY,
  SPRING_SWAP,
  revealLabelRecipe,
  staggerDelay,
} from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useHoverCapable, useTapGuard } from "@/lib/touch";

async function copyFallback(text: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 浏览器限制时走备用文本域复制
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export interface ShareActionItem {
  /** 唯一标识 */
  id: string;
  /** 气泡名称，同时作为读屏名 */
  label: string;
  /** 图标节点 */
  icon: React.ReactNode;
  /** 执行成功后的短停文案，例如「已复制」 */
  doneLabel?: string;
  /** 执行成功后的读屏播报，例如「已复制链接」 */
  announcement?: string;
  /** 点击回调，支持返回 Promise；拒绝时保持展开不误报完成 */
  onSelect?: () => void | Promise<void>;
}

export interface ShareButtonProps {
  /** 分享动作列表，不传则内置复制链接、邮件与消息三项 */
  items?: ShareActionItem[];
  /** 默认「复制链接」动作要写入剪贴板的文本或链接 */
  shareUrl?: string;
  /** 任一分享动作执行前调用（若条目自带 onSelect 则先执行条目回调） */
  onAction?: (item: ShareActionItem) => void | Promise<void>;
  /** 受控展开状态 */
  open?: boolean;
  /** 非受控初始展开状态。默认 false */
  defaultOpen?: boolean;
  /** 展开或收起状态回调 */
  onOpenChange?: (open: boolean) => void;
  /** 气泡扇出方向。默认 up */
  arcDirection?: "up" | "down";
  /** 圆弧半径（像素）。默认 62 */
  radius?: number;
  /** 动作完成后自动收起前的停留时长（毫秒）。默认 1000 */
  doneDurationMs?: number;
  /** 关闭态主按钮读屏名称。默认「分享」 */
  openLabel?: string;
  /** 展开态主按钮读屏名称。默认「关闭分享」 */
  closeLabel?: string;
  /** 禁用状态。默认 false */
  disabled?: boolean;
  /** 开启交互音效。默认 true */
  sound?: boolean;
  /** 附加样式类 */
  className?: string;
}

function getArcOffset(index: number, count: number, radius: number, direction: "up" | "down") {
  const angleDeg = count <= 1 ? 90 : 158 - (136 * index) / (count - 1);
  const rad = (angleDeg * Math.PI) / 180;
  const x = Math.cos(rad) * radius;
  const y = (direction === "up" ? -1 : 1) * Math.sin(rad) * radius;
  return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
}

function labelPlacementClass(x: number, direction: "up" | "down") {
  if (x < -14) return "right-full top-1/2 mr-2 -translate-y-1/2";
  if (x > 14) return "left-full top-1/2 ml-2 -translate-y-1/2";
  return direction === "up"
    ? "bottom-full left-1/2 mb-2 -translate-x-1/2"
    : "top-full left-1/2 mt-2 -translate-x-1/2";
}

interface ShareArcLayerProps {
  items: ShareActionItem[];
  radius: number;
  arcDirection: "up" | "down";
  activeIndex: number | null;
  doneId: string | null;
  busyId: string | null;
  disabled: boolean;
  reduce: boolean;
  hoverCapable: boolean;
  bubbleRefs: React.MutableRefObject<(HTMLButtonElement | null)[]>;
  setActiveIndex: React.Dispatch<React.SetStateAction<number | null>>;
  onSelectItem: (event: React.MouseEvent<HTMLButtonElement>, item: ShareActionItem) => void;
}

function ShareArcLayer({
  items,
  radius,
  arcDirection,
  activeIndex,
  doneId,
  busyId,
  disabled,
  reduce,
  hoverCapable,
  bubbleRefs,
  setActiveIndex,
  onSelectItem,
}: ShareArcLayerProps) {
  const isPresent = useIsPresent();
  const labelRecipe = revealLabelRecipe(reduce);

  return (
    <motion.div
      role="group"
      aria-label="分享方式"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 1, transition: { duration: 0.26 } }}
      inert={!isPresent}
      className="pointer-events-none absolute left-1/2 top-1/2 z-20"
    >
      {items.map((item, index) => {
        const pos = getArcOffset(index, items.length, radius, arcDirection);
        const isDone = doneId === item.id;
        const isHighlighted = isPresent && (activeIndex === index || isDone);
        const liftY = isHighlighted && !reduce ? (arcDirection === "up" ? -3 : 3) : 0;
        const enterDelay = reduce ? 0 : staggerDelay(index, items.length, 0.04);
        const exitDelay = reduce ? 0 : (items.length - 1 - index) * 0.025;

        return (
          <motion.div
            key={item.id}
            initial={
              reduce
                ? { x: pos.x, y: pos.y, opacity: 0 }
                : { x: 0, y: 0, scale: 0.3, opacity: 0 }
            }
            animate={
              reduce
                ? { x: pos.x, y: pos.y, opacity: 1, transition: FADE_REDUCED_IN }
                : {
                    x: pos.x,
                    y: pos.y,
                    scale: 1,
                    opacity: 1,
                    transition: { ...SPRING_BOUNCY, delay: enterDelay },
                  }
            }
            exit={
              reduce
                ? { opacity: 0, transition: FADE_REDUCED_OUT }
                : {
                    x: 0,
                    y: 0,
                    scale: 0.3,
                    opacity: 0,
                    transition: { ...EASE_LEAVE, duration: 0.18, delay: exitDelay },
                  }
            }
            style={{ zIndex: isHighlighted ? 30 : 10 + index }}
            className={cn(
              "absolute -left-5 -top-5",
              isPresent ? "pointer-events-auto" : "pointer-events-none"
            )}
          >
            <motion.div
              animate={
                reduce
                  ? undefined
                  : { y: liftY, scale: isHighlighted ? 1.1 : 1 }
              }
              transition={SPRING_SNAPPY}
              className="relative"
            >
              <motion.button
                ref={(node) => {
                  bubbleRefs.current[index] = node;
                }}
                type="button"
                disabled={!isPresent || disabled || (busyId !== null && busyId !== item.id)}
                aria-label={isDone ? item.doneLabel ?? item.label : item.label}
                whileTap={reduce || !isPresent ? undefined : { scale: PRESS_SCALE_SMALL }}
                onPointerEnter={() => {
                  if (hoverCapable && isPresent) setActiveIndex(index);
                }}
                onPointerLeave={() => {
                  if (hoverCapable) {
                    setActiveIndex((prev) => (prev === index ? null : prev));
                  }
                }}
                onFocus={() => {
                  if (isPresent) setActiveIndex(index);
                }}
                onBlur={() => setActiveIndex((prev) => (prev === index ? null : prev))}
                onClick={(event) => onSelectItem(event, item)}
                className={cn(
                  "relative inline-flex size-10 touch-manipulation items-center justify-center rounded-full border shadow-panel outline-none transition-[background-color,border-color,color] duration-150",
                  "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
                  isDone
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-line bg-surface text-fg hover:bg-surface-hover"
                )}
              >
                <AnimatePresence initial={false} mode="popLayout">
                  {isDone ? (
                    <motion.span
                      key="done"
                      aria-hidden="true"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: -60, scale: 0.4 }}
                      animate={
                        reduce
                          ? { opacity: 1, transition: FADE_REDUCED_IN }
                          : { opacity: 1, rotate: 0, scale: 1, transition: SPRING_SNAPPY }
                      }
                      exit={
                        reduce
                          ? { opacity: 0, transition: FADE_REDUCED_OUT }
                          : { opacity: 0, scale: 0.4, transition: EASE_LEAVE }
                      }
                      className="inline-flex items-center justify-center"
                    >
                      <Check className="size-4" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="icon"
                      aria-hidden="true"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                      animate={
                        reduce
                          ? { opacity: 1, transition: FADE_REDUCED_IN }
                          : { opacity: 1, scale: 1, transition: SPRING_SWAP }
                      }
                      exit={
                        reduce
                          ? { opacity: 0, transition: FADE_REDUCED_OUT }
                          : { opacity: 0, rotate: 60, scale: 0.4, transition: EASE_LEAVE }
                      }
                      className="inline-flex items-center justify-center"
                    >
                      {item.icon}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* 外侧自动避让名称胶囊 */}
              <AnimatePresence>
                {isHighlighted ? (
                  <motion.span
                    key={isDone ? "done-pill" : "name-pill"}
                    aria-hidden="true"
                    {...labelRecipe}
                    className={cn(
                      "pointer-events-none absolute whitespace-nowrap rounded-pill border px-2 py-0.5 text-[11px] font-medium shadow-panel",
                      labelPlacementClass(pos.x, arcDirection),
                      isDone
                        ? "border-accent bg-accent text-accent-fg"
                        : "border-line bg-surface text-fg"
                    )}
                  >
                    {isDone ? item.doneLabel ?? item.label : item.label}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

/**
 * 分享按钮：主钮旋转切换为关闭号，分享动作气泡沿圆弧错峰扇出并避让显示名称，选中完成翻成对勾后整组收回。
 */
export function ShareButton({
  items,
  shareUrl,
  onAction,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  arcDirection = "up",
  radius = 62,
  doneDurationMs = 1000,
  openLabel = "分享",
  closeLabel = "关闭分享",
  disabled = false,
  sound = true,
  className,
}: ShareButtonProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const hoverCapable = useHoverCapable();
  const tapGuard = useTapGuard();

  const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
  const isOpen = controlledOpen ?? innerOpen;

  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [doneId, setDoneId] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const bubbleRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const keyboardOpenedRef = React.useRef(false);
  const closeTimerRef = React.useRef<number | null>(null);
  const mountedRef = React.useRef(true);

  const actionItems = React.useMemo<ShareActionItem[]>(() => {
    if (items && items.length > 0) return items;
    return [
      {
        id: "copy",
        label: "复制链接",
        doneLabel: "已复制",
        announcement: "已复制链接",
        icon: <Link2 className="size-4" />,
      },
      {
        id: "mail",
        label: "邮件",
        doneLabel: "已准备",
        announcement: "已准备邮件分享",
        icon: <Mail className="size-4" />,
      },
      {
        id: "message",
        label: "消息",
        doneLabel: "已分享",
        announcement: "已分享到消息",
        icon: <MessageCircle className="size-4" />,
      },
    ];
  }, [items]);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setInnerOpen(next);
      onOpenChange?.(next);
      if (!next) {
        setActiveIndex(null);
      }
    },
    [controlledOpen, onOpenChange]
  );

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  // 仅在由键盘展开时，把焦点移入首个动作气泡
  React.useEffect(() => {
    if (!isOpen) {
      keyboardOpenedRef.current = false;
      return;
    }
    if (keyboardOpenedRef.current) {
      keyboardOpenedRef.current = false;
      bubbleRefs.current[0]?.focus();
    }
  }, [isOpen]);

  // 点击外部收起
  React.useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (event: PointerEvent) => {
      const node = rootRef.current;
      if (!node || node.contains(event.target as Node)) return;
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setDoneId(null);
      setOpen(false);
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [isOpen, setOpen]);

  const toggleOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (event.defaultPrevented || disabled) return;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    const next = !isOpen;
    if (next) {
      setDoneId(null);
      keyboardOpenedRef.current = event.detail === 0;
      if (sound) playSound("bubble");
    } else {
      if (sound) playSound("tap", { pitch: 0.85 });
    }
    setOpen(next);
  };

  const triggerAction = async (
    event: React.MouseEvent<HTMLButtonElement>,
    item: ShareActionItem
  ) => {
    if (event.defaultPrevented || disabled || busyId !== null || doneId !== null) return;
    const focusWasInside = Boolean(rootRef.current?.contains(document.activeElement));
    setBusyId(item.id);

    try {
      if (item.onSelect) {
        await item.onSelect();
      } else if (onAction) {
        await onAction(item);
      } else if (item.id === "copy") {
        const text =
          shareUrl ?? (typeof window !== "undefined" ? window.location.href : "https://linyiui.cn");
        const ok = await copyFallback(text);
        if (!ok) throw new Error("copy failed");
      }

      if (!mountedRef.current) return;
      setBusyId(null);
      setDoneId(item.id);
      if (sound) playSound("success");
      setAnnouncement(item.announcement ?? item.doneLabel ?? `已完成${item.label}`);

      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = window.setTimeout(() => {
        if (!mountedRef.current) return;
        setDoneId(null);
        setOpen(false);
        if (focusWasInside) {
          triggerRef.current?.focus();
        }
      }, doneDurationMs);
    } catch {
      if (!mountedRef.current) return;
      setBusyId(null);
      setAnnouncement(`${item.label}未完成，请重试`);
    }
  };

  const handleGroupKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isOpen) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setDoneId(null);
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }

    const focusedIndex = bubbleRefs.current.findIndex((btn) => btn === document.activeElement);
    if (focusedIndex === -1) return;

    const count = actionItems.length;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      bubbleRefs.current[(focusedIndex + 1) % count]?.focus();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      bubbleRefs.current[(focusedIndex - 1 + count) % count]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      bubbleRefs.current[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      bubbleRefs.current[count - 1]?.focus();
    }
  };

  return (
    <div
      ref={rootRef}
      data-slot="share-button"
      data-state={isOpen ? "open" : "closed"}
      data-direction={arcDirection}
      onKeyDown={handleGroupKeyDown}
      className={cn("relative inline-flex items-center justify-center", className)}
      {...tapGuard.handlers}
    >
      {/* 圆弧动作气泡层 */}
      <AnimatePresence>
        {isOpen ? (
          <ShareArcLayer
            key="share-arc"
            items={actionItems}
            radius={radius}
            arcDirection={arcDirection}
            activeIndex={activeIndex}
            doneId={doneId}
            busyId={busyId}
            disabled={disabled}
            reduce={reduce}
            hoverCapable={hoverCapable}
            bubbleRefs={bubbleRefs}
            setActiveIndex={setActiveIndex}
            onSelectItem={triggerAction}
          />
        ) : null}
      </AnimatePresence>

      {/* 居中主触发按钮 */}
      <motion.button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-expanded={isOpen}
        aria-label={isOpen ? closeLabel : openLabel}
        whileTap={reduce || disabled ? undefined : { scale: PRESS_SCALE_SMALL }}
        transition={SPRING_SNAPPY}
        onClick={toggleOpen}
        className={cn(
          "relative z-10 inline-flex size-10 touch-manipulation select-none items-center justify-center rounded-full border outline-none transition-[background-color,border-color,color] duration-150",
          "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          "disabled:pointer-events-none disabled:opacity-45",
          isOpen
            ? "border-line-strong bg-well text-fg"
            : "border-line bg-surface text-fg hover:bg-surface-hover"
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {isOpen ? (
            <motion.span
              key="close"
              aria-hidden="true"
              initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: -90, scale: 0.6 }}
              animate={
                reduce
                  ? { opacity: 1, transition: FADE_REDUCED_IN }
                  : { opacity: 1, rotate: 0, scale: 1, transition: SPRING_SNAPPY }
              }
              exit={
                reduce
                  ? { opacity: 0, transition: FADE_REDUCED_OUT }
                  : { opacity: 0, rotate: 90, scale: 0.6, transition: EASE_LEAVE }
              }
              className="inline-flex items-center justify-center"
            >
              <X className="size-4" />
            </motion.span>
          ) : (
            <motion.span
              key="share"
              aria-hidden="true"
              initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: 90, scale: 0.6 }}
              animate={
                reduce
                  ? { opacity: 1, transition: FADE_REDUCED_IN }
                  : { opacity: 1, rotate: 0, scale: 1, transition: SPRING_SNAPPY }
              }
              exit={
                reduce
                  ? { opacity: 0, transition: FADE_REDUCED_OUT }
                  : { opacity: 0, rotate: -90, scale: 0.6, transition: EASE_LEAVE }
              }
              className="inline-flex items-center justify-center"
            >
              <Share2 className="size-4" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
