"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useMotionValue,
  useReducedMotionConfig,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { Flame, Heart, Laugh, PartyPopper, SmilePlus, ThumbsUp } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  EASE_LEAVE,
  EASE_OUT,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  PRESS_SCALE_SMALL,
  SPRING_BOUNCY,
  SPRING_PANEL,
  SPRING_SMOOTH,
  SPRING_SNAPPY,
  SPRING_SWAP,
  revealLabelRecipe,
  rollRecipe,
  staggerDelay,
} from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useHoverCapable, useTapGuard } from "@/lib/touch";

export interface ReactionOption {
  /** 唯一标识 */
  id: string;
  /** 回应名称，用于悬浮提示与读屏 */
  label: string;
  /** 图标节点 */
  icon: React.ReactNode;
  /** 主题色（建议使用本库 CSS 变量） */
  color: string;
  /** 柔和底色（建议使用本库 CSS 变量） */
  softBg?: string;
}

const DEFAULT_REACTIONS: ReactionOption[] = [
  {
    id: "like",
    label: "赞",
    icon: <ThumbsUp className="size-4" />,
    color: "var(--chart-1)",
    softBg: "var(--surface-hover)",
  },
  {
    id: "love",
    label: "喜欢",
    icon: <Heart className="size-4" />,
    color: "var(--accent)",
    softBg: "var(--accent-soft)",
  },
  {
    id: "laugh",
    label: "大笑",
    icon: <Laugh className="size-4" />,
    color: "var(--status-warning)",
    softBg: "var(--status-warning-soft)",
  },
  {
    id: "fire",
    label: "热火",
    icon: <Flame className="size-4" />,
    color: "var(--status-danger)",
    softBg: "var(--status-danger-soft)",
  },
  {
    id: "celebrate",
    label: "庆祝",
    icon: <PartyPopper className="size-4" />,
    color: "var(--status-success)",
    softBg: "var(--status-success-soft)",
  },
];

interface SparkSpec {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
}

const SPARKS: SparkSpec[] = Array.from({ length: 8 }, (_, index) => {
  const angle = (index * Math.PI * 2) / 8 - Math.PI / 2;
  const far = index % 2 === 0;
  const distance = far ? 16 : 11;
  return {
    id: index,
    x: Number((Math.cos(angle) * distance).toFixed(2)),
    y: Number((Math.sin(angle) * distance).toFixed(2)),
    size: far ? 4 : 3,
    delay: far ? 0 : 0.035,
  };
});

interface FlightState {
  key: number;
  option: ReactionOption;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

function RollingCount({
  value,
  direction,
  reduce,
}: {
  value: number;
  direction: 1 | -1;
  reduce: boolean;
}) {
  const chars = React.useMemo(() => Array.from(String(Math.max(0, value))), [value]);
  const recipe = rollRecipe(reduce, "%", direction);

  return (
    <span aria-hidden="true" className="inline-flex items-center font-mono-num tabular-nums leading-none">
      {chars.map((char, idx) => (
        <span
          key={`${chars.length - idx}`}
          className="relative inline-flex h-[1.15em] items-center justify-center overflow-hidden"
        >
          <span className="invisible">{char}</span>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={`${char}-${idx}`}
              {...recipe}
              className="absolute inset-0 inline-flex items-center justify-center"
            >
              {char}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

const SLOT_WIDTH = 36;
const TRAY_PAD_X = 6;
const FLIGHT_MS = 460;

interface ReactionTrayProps {
  options: ReactionOption[];
  selectedId: string | null;
  flyingSourceId: string | null;
  align: "left" | "right";
  reduce: boolean;
  hoverCapable: boolean;
  focusedIndex: number;
  setFocusedIndex: React.Dispatch<React.SetStateAction<number>>;
  optionRefs: React.MutableRefObject<(HTMLButtonElement | null)[]>;
  onSelect: (option: ReactionOption, buttonEl: HTMLButtonElement | null) => void;
  onCloseAndFocusTrigger: () => void;
}

function ReactionTray({
  options,
  selectedId,
  flyingSourceId,
  align,
  reduce,
  hoverCapable,
  focusedIndex,
  setFocusedIndex,
  optionRefs,
  onSelect,
  onCloseAndFocusTrigger,
}: ReactionTrayProps) {
  const isPresent = useIsPresent();
  const [hoverIndex, setHoverIndex] = React.useState<number | null>(null);
  const labelRecipe = revealLabelRecipe(reduce);

  const activeHighlight = hoverIndex ?? (focusedIndex >= 0 ? focusedIndex : null);

  // 跟随悬停槽位的速度拉伸液滴
  const dropletTargetX = useMotionValue(0);
  const dropletX = useSpring(dropletTargetX, SPRING_SWAP);
  const dropletVel = useVelocity(dropletX);
  const dropletScaleX = useTransform(dropletVel, [-900, 0, 900], [1.28, 1, 1.28]);
  const dropletScaleY = useTransform(dropletVel, [-900, 0, 900], [0.86, 1, 0.86]);

  React.useEffect(() => {
    if (activeHighlight !== null) {
      dropletTargetX.set(TRAY_PAD_X + activeHighlight * SLOT_WIDTH);
    }
  }, [activeHighlight, dropletTargetX]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const count = options.length;
    if (count === 0) return;

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onCloseAndFocusTrigger();
      return;
    }

    const current = Math.max(0, focusedIndex);
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = (current + 1) % count;
      setFocusedIndex(next);
      optionRefs.current[next]?.focus();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      const next = (current - 1 + count) % count;
      setFocusedIndex(next);
      optionRefs.current[next]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      setFocusedIndex(0);
      optionRefs.current[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      setFocusedIndex(count - 1);
      optionRefs.current[count - 1]?.focus();
    }
  };

  return (
    <motion.div
      role="group"
      aria-label="选择表情回应"
      inert={!isPresent}
      onKeyDown={handleKeyDown}
      onPointerLeave={() => {
        if (hoverCapable) setHoverIndex(null);
      }}
      style={{
        transformOrigin: align === "right" ? "calc(100% - 18px) 100%" : "18px 100%",
      }}
      initial={
        reduce
          ? { opacity: 0 }
          : {
              opacity: 0,
              y: 8,
              scale: 0.78,
            }
      }
      animate={
        reduce
          ? { opacity: 1, transition: FADE_REDUCED_IN }
          : {
              opacity: 1,
              y: 0,
              scale: 1,
              transition: {
                y: SPRING_PANEL,
                opacity: { duration: 0.16 },
                scale: SPRING_SMOOTH,
              },
            }
      }
      exit={
        reduce
          ? { opacity: 0, transition: FADE_REDUCED_OUT }
          : {
              opacity: 0,
              y: 6,
              scale: 0.82,
              transition: { ...EASE_LEAVE, duration: 0.14 },
            }
      }
      className={cn(
        "absolute bottom-full mb-2 z-[var(--z-popover)] flex items-center px-1.5 py-1",
        align === "right" ? "right-0" : "left-0",
        isPresent ? "pointer-events-auto" : "pointer-events-none"
      )}
    >
      {/* 独立胶囊底壳：承担裁切展开与收起，避免裁掉上方浮现的名称胶囊与抬升表情 */}
      <motion.span
        aria-hidden="true"
        initial={
          reduce
            ? false
            : {
                clipPath:
                  align === "right"
                    ? "inset(0% 0% 0% 78% round 9999px)"
                    : "inset(0% 78% 0% 0% round 9999px)",
              }
        }
        animate={
          reduce
            ? undefined
            : {
                clipPath: "inset(0% 0% 0% 0% round 9999px)",
                transition: SPRING_SMOOTH,
              }
        }
        exit={
          reduce
            ? undefined
            : {
                clipPath:
                  align === "right"
                    ? "inset(0% 0% 0% 78% round 9999px)"
                    : "inset(0% 78% 0% 0% round 9999px)",
                transition: { ...EASE_LEAVE, duration: 0.14 },
              }
        }
        className="pointer-events-none absolute inset-0 rounded-pill border border-line bg-surface shadow-popover"
      />

      {/* 悬停速度形变液滴 */}
      {!reduce && hoverCapable ? (
        <motion.span
          aria-hidden="true"
          style={{
            x: dropletX,
            scaleX: dropletScaleX,
            scaleY: dropletScaleY,
          }}
          initial={false}
          animate={{ opacity: activeHighlight !== null ? 1 : 0 }}
          transition={{ duration: 0.14 }}
          className="pointer-events-none absolute left-0 top-1/2 -mt-[17px] size-[34px] rounded-full bg-surface-hover"
        />
      ) : null}

      {options.map((option, index) => {
        const isSelected = selectedId === option.id;
        const isHovered = hoverCapable && hoverIndex === index;
        const isNeighbor = hoverCapable && hoverIndex !== null && Math.abs(hoverIndex - index) === 1;
        const isActiveForLabel = isHovered || (hoverIndex === null && focusedIndex === index && isPresent);
        const isHiddenForFlight = flyingSourceId === option.id;

        const liftY = reduce ? 0 : isHovered ? -6 : isNeighbor ? -2 : 0;
        const itemScale = reduce ? 1 : isHovered ? 1.25 : isNeighbor ? 1.08 : 1;

        return (
          <motion.div
            key={option.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={
              reduce
                ? { opacity: 1, transition: FADE_REDUCED_IN }
                : {
                    opacity: 1,
                    y: 0,
                    transition: {
                      ...SPRING_SNAPPY,
                      delay: staggerDelay(index, options.length, 0.035),
                    },
                  }
            }
            className="relative flex size-9 items-center justify-center"
          >
            {/* 顶部浮现的名称胶囊 */}
            <AnimatePresence>
              {isActiveForLabel ? (
                <motion.span
                  key="name"
                  aria-hidden="true"
                  {...labelRecipe}
                  className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-pill border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-fg shadow-panel"
                >
                  {option.label}
                </motion.span>
              ) : null}
            </AnimatePresence>

            <motion.button
              ref={(node) => {
                optionRefs.current[index] = node;
              }}
              type="button"
              tabIndex={focusedIndex === index ? 0 : -1}
              aria-label={option.label}
              aria-pressed={isSelected}
              disabled={!isPresent}
              animate={reduce ? undefined : { y: liftY, scale: itemScale }}
              whileTap={reduce ? undefined : { scale: PRESS_SCALE_SMALL }}
              transition={SPRING_SNAPPY}
              onPointerEnter={() => {
                if (hoverCapable && isPresent) setHoverIndex(index);
              }}
              onFocus={() => setFocusedIndex(index)}
              onClick={(event) => {
                if (event.defaultPrevented) return;
                onSelect(option, optionRefs.current[index]);
              }}
              style={{
                color: option.color,
                backgroundColor: isSelected ? option.softBg ?? "var(--surface-hover)" : undefined,
              }}
              className={cn(
                "relative z-10 inline-flex size-8 touch-manipulation items-center justify-center rounded-full outline-none transition-colors duration-150",
                "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-surface",
                isSelected && "ring-1 ring-inset ring-line-strong",
                isHiddenForFlight && "opacity-0"
              )}
            >
              <span aria-hidden="true" className="inline-flex items-center justify-center">
                {option.icon}
              </span>
            </motion.button>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

export interface ReactionPickerProps {
  /** 可选表情列表，不传则内置赞、喜欢、大笑、热火、庆祝五项 */
  options?: ReactionOption[];
  /** 受控当前已选回应 ID（null 表示未选） */
  value?: string | null;
  /** 非受控初始已选回应 ID。默认 null */
  defaultValue?: string | null;
  /** 回应变更回调 */
  onValueChange?: (value: string | null) => void;
  /** 受控托盘展开状态 */
  open?: boolean;
  /** 非受控初始托盘展开状态。默认 false */
  defaultOpen?: boolean;
  /** 托盘展开状态变更回调 */
  onOpenChange?: (open: boolean) => void;
  /** 他人回应基础计数，选中时自动加一。默认 0 */
  count?: number;
  /** 是否显示计数。默认 true */
  showCount?: boolean;
  /** 计数为零且未回应时是否仍显示 0。默认 true */
  showZeroCount?: boolean;
  /** 未回应时的默认触发钮图标 */
  idleIcon?: React.ReactNode;
  /** 未回应时的读屏名称。默认「添加表情回应」 */
  idleLabel?: string;
  /** 禁用状态。默认 false */
  disabled?: boolean;
  /** 开启交互音效。默认 true */
  sound?: boolean;
  /** 附加样式类 */
  className?: string;
}

/**
 * 表情回应器：展开带速度拉伸液滴的表情托盘，点选后表情沿抛物线飞落触发钮，落定瞬间接住压扁回弹并散出火花。
 */
export function ReactionPicker({
  options,
  value,
  defaultValue = null,
  onValueChange,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  count = 0,
  showCount = true,
  showZeroCount = true,
  idleIcon,
  idleLabel = "添加表情回应",
  disabled = false,
  sound = true,
  className,
}: ReactionPickerProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const hoverCapable = useHoverCapable();
  const tapGuard = useTapGuard();

  const reactionList = React.useMemo(
    () => (options && options.length > 0 ? options : DEFAULT_REACTIONS),
    [options]
  );

  const [innerValue, setInnerValue] = React.useState<string | null>(defaultValue);
  const selectedId = value !== undefined ? value : innerValue;

  // 飞行期间保持触发钮显示旧图标，落定瞬间才接棒
  const [displayedId, setDisplayedId] = React.useState<string | null>(selectedId);
  const [flight, setFlight] = React.useState<FlightState | null>(null);
  const [burst, setBurst] = React.useState<{ key: number; color: string } | null>(null);
  const [catchSeq, setCatchSeq] = React.useState(0);
  const [countDirection, setCountDirection] = React.useState<1 | -1>(1);

  const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
  const isOpen = controlledOpen ?? innerOpen;
  const [align, setAlign] = React.useState<"left" | "right">("left");
  const [focusedIndex, setFocusedIndex] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState("");

  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const triggerIconRef = React.useRef<HTMLSpanElement>(null);
  const optionRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const flightTimerRef = React.useRef<number | null>(null);
  const keyboardOpenedRef = React.useRef(false);

  // 外部受控值变化（非飞行触发）时同步展示图标
  React.useEffect(() => {
    if (!flight) {
      setDisplayedId(selectedId);
    }
  }, [flight, selectedId]);

  React.useEffect(() => {
    return () => {
      if (flightTimerRef.current !== null) window.clearTimeout(flightTimerRef.current);
    };
  }, []);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setInnerOpen(next);
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange]
  );

  // 展开前检测右边缘，避免窄屏溢出
  React.useLayoutEffect(() => {
    if (!isOpen) return;
    const root = rootRef.current;
    if (!root || typeof window === "undefined") return;
    const rect = root.getBoundingClientRect();
    const trayEstimate = reactionList.length * SLOT_WIDTH + TRAY_PAD_X * 2 + 12;
    if (rect.left + trayEstimate > window.innerWidth - 12 && rect.right > trayEstimate) {
      setAlign("right");
    } else {
      setAlign("left");
    }
  }, [isOpen, reactionList.length]);

  // 键盘展开时聚焦当前已选或首项
  React.useEffect(() => {
    if (!isOpen) {
      keyboardOpenedRef.current = false;
      return;
    }
    const initialIdx = Math.max(
      0,
      selectedId ? reactionList.findIndex((item) => item.id === selectedId) : 0
    );
    setFocusedIndex(initialIdx);
    if (keyboardOpenedRef.current) {
      keyboardOpenedRef.current = false;
      requestAnimationFrame(() => {
        optionRefs.current[initialIdx]?.focus();
      });
    }
  }, [isOpen, reactionList, selectedId]);

  // 点击外部收起
  React.useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (event: PointerEvent) => {
      const node = rootRef.current;
      if (!node || node.contains(event.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [isOpen, setOpen]);

  const displayedOption = React.useMemo(
    () => reactionList.find((item) => item.id === displayedId) ?? null,
    [displayedId, reactionList]
  );
  const selectedOption = React.useMemo(
    () => reactionList.find((item) => item.id === selectedId) ?? null,
    [reactionList, selectedId]
  );

  const totalCount = Math.max(0, count + (displayedId ? 1 : 0));
  const shouldRenderCount = showCount && (totalCount > 0 || showZeroCount);

  const commitValue = (next: string | null) => {
    if (value === undefined) setInnerValue(next);
    onValueChange?.(next);
  };

  const handleSelectOption = (option: ReactionOption, buttonEl: HTMLButtonElement | null) => {
    if (flightTimerRef.current !== null) {
      window.clearTimeout(flightTimerRef.current);
      flightTimerRef.current = null;
    }

    const focusWasInside = Boolean(rootRef.current?.contains(document.activeElement));
    const isDeselect = selectedId === option.id;

    if (isDeselect) {
      setFlight(null);
      setCountDirection(-1);
      commitValue(null);
      setDisplayedId(null);
      setOpen(false);
      setAnnouncement("已取消回应");
      if (sound) playSound("tap", { pitch: 0.84 });
      if (focusWasInside) triggerRef.current?.focus();
      return;
    }

    const hadSelected = Boolean(selectedId);
    setCountDirection(hadSelected ? 1 : 1);
    commitValue(option.id);
    setAnnouncement(`已回应：${option.label}`);

    const rootRect = rootRef.current?.getBoundingClientRect();
    const fromRect = buttonEl?.getBoundingClientRect();
    const toRect = triggerIconRef.current?.getBoundingClientRect();
    const canFly =
      !reduce &&
      rootRect &&
      fromRect &&
      toRect &&
      (fromRect.width > 0 || toRect.width > 0);

    if (!canFly) {
      setFlight(null);
      setDisplayedId(option.id);
      setOpen(false);
      if (sound) playSound("pop");
      if (focusWasInside) triggerRef.current?.focus();
      return;
    }

    const startX = fromRect.left + fromRect.width / 2 - rootRect.left;
    const startY = fromRect.top + fromRect.height / 2 - rootRect.top;
    const endX = toRect.left + toRect.width / 2 - rootRect.left;
    const endY = toRect.top + toRect.height / 2 - rootRect.top;

    setFlight({
      key: Date.now(),
      option,
      startX,
      startY,
      endX,
      endY,
    });
    setOpen(false);
    if (focusWasInside) triggerRef.current?.focus();

    flightTimerRef.current = window.setTimeout(() => {
      flightTimerRef.current = null;
      setFlight(null);
      setDisplayedId(option.id);
      setCatchSeq((n) => n + 1);
      setBurst({ key: Date.now(), color: option.color });
      if (sound) playSound("pop");
    }, FLIGHT_MS);
  };

  const toggleTray = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (event.defaultPrevented || disabled) return;
    const next = !isOpen;
    if (next) {
      keyboardOpenedRef.current = event.detail === 0;
      if (sound) playSound("bubble");
    } else if (sound) {
      playSound("tap", { pitch: 0.85 });
    }
    setOpen(next);
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (event.key === "ArrowUp" && !isOpen) {
      event.preventDefault();
      keyboardOpenedRef.current = true;
      if (sound) playSound("bubble");
      setOpen(true);
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div
      ref={rootRef}
      data-slot="reaction-picker"
      data-state={isOpen ? "open" : "closed"}
      data-value={selectedId ?? ""}
      className={cn("relative inline-flex items-center", className)}
      {...tapGuard.handlers}
    >
      {/* 上方胶囊表情托盘 */}
      <AnimatePresence>
        {isOpen ? (
          <ReactionTray
            key="tray"
            options={reactionList}
            selectedId={selectedId}
            flyingSourceId={flight?.option.id ?? null}
            align={align}
            reduce={reduce}
            hoverCapable={hoverCapable}
            focusedIndex={focusedIndex}
            setFocusedIndex={setFocusedIndex}
            optionRefs={optionRefs}
            onSelect={handleSelectOption}
            onCloseAndFocusTrigger={() => {
              setOpen(false);
              triggerRef.current?.focus();
            }}
          />
        ) : null}
      </AnimatePresence>

      {/* 选中飞行副本层（抛物线飞落触发钮） */}
      {flight && !reduce ? (
        <motion.span
          key={flight.key}
          aria-hidden="true"
          style={{ color: flight.option.color }}
          initial={{
            x: flight.startX - 10,
            y: flight.startY - 10,
            scale: 1.15,
            rotate: 0,
            opacity: 1,
          }}
          animate={{
            x: flight.endX - 10,
            y: [flight.startY - 10, Math.min(flight.startY, flight.endY) - 28, flight.endY - 10],
            scale: [1.15, 1.4, 1],
            rotate: [0, -12, 0],
            opacity: 1,
          }}
          transition={{
            duration: FLIGHT_MS / 1000,
            x: { ease: "easeInOut", duration: FLIGHT_MS / 1000 },
            y: { ease: ["easeOut", "easeIn"], times: [0, 0.42, 1], duration: FLIGHT_MS / 1000 },
            scale: { times: [0, 0.45, 1], duration: FLIGHT_MS / 1000 },
            rotate: { times: [0, 0.45, 1], duration: FLIGHT_MS / 1000 },
          }}
          className="pointer-events-none absolute left-0 top-0 z-[var(--z-popover)] inline-flex size-5 items-center justify-center"
        >
          {flight.option.icon}
        </motion.span>
      ) : null}

      {/* 圆角胶囊触发钮 */}
      <motion.button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-label={selectedOption ? `已回应：${selectedOption.label}` : idleLabel}
        whileTap={reduce || disabled ? undefined : { scale: PRESS_SCALE_SMALL }}
        transition={SPRING_SNAPPY}
        onClick={toggleTray}
        onKeyDown={handleTriggerKeyDown}
        style={
          displayedOption
            ? {
                color: displayedOption.color,
                backgroundColor: displayedOption.softBg ?? "var(--surface-hover)",
              }
            : undefined
        }
        className={cn(
          "relative inline-flex h-control-md touch-manipulation select-none items-center justify-center gap-2 rounded-pill border px-3.5 text-xs font-medium outline-none transition-[background-color,border-color,color] duration-150",
          "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          "disabled:pointer-events-none disabled:opacity-45",
          displayedOption
            ? "border-line-strong"
            : "border-line bg-surface text-fg-muted hover:bg-surface-hover hover:text-fg"
        )}
      >
        <span
          ref={triggerIconRef}
          aria-hidden="true"
          className="relative inline-flex size-4 shrink-0 items-center justify-center"
        >
          {/* 接住落定瞬间爆出的八颗主题色火花 */}
          {!reduce && burst ? (
            <span
              key={burst.key}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              {SPARKS.map((spark) => (
                <motion.span
                  key={spark.id}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                  animate={{
                    x: spark.x,
                    y: spark.y,
                    scale: [0, 1.15, 0],
                    opacity: [1, 1, 0],
                  }}
                  transition={{ ...EASE_OUT, duration: 0.42, delay: spark.delay }}
                  style={{
                    width: spark.size,
                    height: spark.size,
                    backgroundColor: burst.color,
                  }}
                  className="absolute rounded-full"
                />
              ))}
            </span>
          ) : null}

          {/* 落定压扁回弹图标槽 */}
          <motion.span
            key={reduce ? "icon-reduced" : `catch-${catchSeq}`}
            initial={reduce || catchSeq === 0 ? false : { scaleX: 1.3, scaleY: 0.78 }}
            animate={{ scaleX: 1, scaleY: 1 }}
            transition={SPRING_BOUNCY}
            className="inline-flex size-4 items-center justify-center"
          >
            {displayedOption ? displayedOption.icon : (idleIcon ?? <SmilePlus className="size-4" />)}
          </motion.span>
        </span>

        {shouldRenderCount ? (
          <RollingCount value={totalCount} direction={countDirection} reduce={reduce} />
        ) : null}
      </motion.button>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
