"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, useReducedMotion } from "motion/react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { SPRING_SMOOTH } from "@/lib/motion";

export const aspectRatioVariants = cva("relative w-full overflow-hidden", {
  variants: {
    radius: {
      none: "rounded-none",
      well: "rounded-well",
      panel: "rounded-panel",
    },
    surface: {
      none: "",
      well: "bg-well border border-line-well",
    },
  },
  defaultVariants: {
    radius: "well",
    surface: "well",
  },
});

/** 比例非法时回退 1:1，开发环境提示一次，不在渲染时抛错 */
function safeRatio(ratio: number) {
  if (Number.isFinite(ratio) && ratio > 0) return ratio;
  if (process.env.NODE_ENV !== "production") {
    console.warn(`[AspectRatio] ratio 需要是大于 0 的数字，收到 ${String(ratio)}，已按 1:1 显示`);
  }
  return 1;
}

const AspectRatioContext = React.createContext<{ ratio: number; animated: boolean }>({ ratio: 1, animated: false });

export interface AspectRatioProps extends useRender.ComponentProps<"div">, VariantProps<typeof aspectRatioVariants> {
  /** 宽高比，例如 16 / 9 */
  ratio?: number;
  /** 比例变化时外框平滑变形。开启后渲染为 motion 元素，render 不生效 */
  animated?: boolean;
}

/** 比例容器：只锁宽高比，内容放在槽里随便换 */
export function AspectRatio({
  ratio = 16 / 9,
  animated = false,
  radius,
  surface,
  className,
  style,
  render,
  ref,
  children,
  ...props
}: AspectRatioProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const value = safeRatio(ratio);
  const morph = animated && !reduceMotion;
  const ctx = React.useMemo(() => ({ ratio: value, animated: morph }), [value, morph]);
  const classes = cn(aspectRatioVariants({ radius, surface }), className);

  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      { className: classes, style: { aspectRatio: String(value), ...style }, children, "data-slot": "aspect-ratio" } as useRender.ElementProps<"div">,
      props
    ),
    enabled: !morph,
  });

  if (!morph) {
    return <AspectRatioContext.Provider value={ctx}>{element}</AspectRatioContext.Provider>;
  }

  return (
    <AspectRatioContext.Provider value={ctx}>
      <motion.div
        ref={ref as React.Ref<HTMLDivElement>}
        data-slot="aspect-ratio"
        // 只在比例变化时做布局动画，父级尺寸变化不触发
        layout
        layoutDependency={value}
        transition={SPRING_SMOOTH}
        className={classes}
        style={{ aspectRatio: String(value), ...(style as React.CSSProperties) }}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.div>)}
      >
        {children}
      </motion.div>
    </AspectRatioContext.Provider>
  );
}

export interface AspectRatioImageProps extends Omit<React.ComponentPropsWithRef<"img">, "alt"> {
  /** 必填。空字符串表示装饰图 */
  alt: string;
  /** 加载失败时的说明 */
  errorText?: string;
}

/** 铺满比例容器并按 cover 裁切的图片。加载中显示底色，失败显示占位 */
export function AspectRatioImage({ alt, errorText = "图片没有加载出来", className, onLoad, onError, ref, ...props }: AspectRatioImageProps) {
  const { ratio, animated } = React.useContext(AspectRatioContext);
  const [status, setStatus] = React.useState<"loading" | "loaded" | "error">("loading");

  // 已经在缓存里的图，onLoad 可能在注水前就触发了，这里补一次
  const setRef = (el: HTMLImageElement | null) => {
    if (el?.complete && el.naturalWidth > 0 && status === "loading") setStatus("loaded");
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };

  if (status === "error") {
    return (
      <div role={alt ? "img" : undefined} aria-label={alt || undefined} className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-fg-muted">
        <ImageOff className="h-5 w-5" aria-hidden="true" />
        <span className="text-[11px]">{errorText}</span>
      </div>
    );
  }

  const shared = {
    alt,
    className: cn(
      "absolute inset-0 h-full w-full object-cover transition-opacity duration-200 motion-reduce:transition-none",
      status === "loading" ? "opacity-0" : "opacity-100",
      className
    ),
    onLoad: (event: React.SyntheticEvent<HTMLImageElement>) => {
      setStatus("loaded");
      onLoad?.(event);
    },
    onError: (event: React.SyntheticEvent<HTMLImageElement>) => {
      setStatus("error");
      onError?.(event);
    },
  };

  if (animated) {
    return (
      <motion.img
        ref={setRef}
        layout
        layoutDependency={ratio}
        transition={SPRING_SMOOTH}
        {...shared}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.img>)}
      />
    );
  }
  return <img ref={setRef} {...shared} alt={alt} {...props} />;
}
