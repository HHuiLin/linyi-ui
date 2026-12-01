"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Marquee } from "@/registry/motion/marquee/component";

export interface MarqueeLogo {
  id: string;
  /** 品牌名，图标缺省时作为文字标识显示 */
  name: string;
  /** 品牌图标节点，建议使用 currentColor 的单色矢量图 */
  icon?: React.ReactNode;
}

export interface TrustMetric {
  id: string;
  /** 已格式化的数值，如 “99.98%” “1.2 亿” */
  value: string;
  label: string;
  /** 数值下方的补充说明 */
  note?: string;
}

export interface LogoMarqueeWallProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** 标题标签层级，默认 h2 */
  headingAs?: "h2" | "h3";
  /** 第一轨标识；不传 secondRow 时，数量不少于 6 个会对半分到两轨 */
  logos: MarqueeLogo[];
  /** 第二轨标识，反向滚动 */
  secondRow?: MarqueeLogo[];
  /** 滚动速度，像素每秒，默认 32 */
  speed?: number;
  /** 悬停或键盘聚焦时暂停，默认开启 */
  pauseOnHover?: boolean;
  /** 底部信任指标，建议 4 项 */
  metrics?: TrustMetric[];
  /** 两条轨道的读屏名称 */
  rowLabels?: [string, string];
}

function LogoChip({ logo }: { logo: MarqueeLogo }) {
  return (
    <span className="inline-flex h-11 shrink-0 items-center gap-2.5 rounded-pill border border-line bg-surface px-4 text-sm font-medium text-fg-secondary transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg">
      {logo.icon && (
        <span aria-hidden="true" className="inline-flex size-5 items-center justify-center [&_svg]:size-5">
          {logo.icon}
        </span>
      )}
      <span className="whitespace-nowrap tracking-tight">{logo.name}</span>
    </span>
  );
}

/**
 * 双轨标识与指标带：两条跑马灯反向滚动的标识墙，下方 4 列等宽数字指标。
 * 滚动全部交给 marquee 的 CSS 关键帧，React 不参与逐帧更新；减弱动效时跑马灯停住。
 */
export function LogoMarqueeWall({
  eyebrow,
  title,
  description,
  headingAs: Heading = "h2",
  logos,
  secondRow,
  speed = 32,
  pauseOnHover = true,
  metrics = [],
  rowLabels = ["标识第一组", "标识第二组"],
  className,
  ...props
}: LogoMarqueeWallProps) {
  const [rowA, rowB] = React.useMemo(() => {
    if (secondRow) return [logos, secondRow];
    if (logos.length < 6) return [logos, logos];
    const half = Math.ceil(logos.length / 2);
    return [logos.slice(0, half), logos.slice(half)];
  }, [logos, secondRow]);

  return (
    <section className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 py-14 @3xl:py-20">
        {(eyebrow || title || description) && (
          <header className="mx-auto mb-10 max-w-2xl text-center">
            {eyebrow && <p className="mb-3 font-mono-num text-[11px] text-fg-muted">{eyebrow}</p>}
            {title && (
              <Heading className="text-balance text-2xl font-semibold tracking-tight text-fg @2xl:text-3xl">{title}</Heading>
            )}
            {description && <p className="mt-3 text-pretty text-sm leading-relaxed text-fg-secondary">{description}</p>}
          </header>
        )}

        <div className="space-y-3">
          <Marquee speed={speed} pauseOnHover={pauseOnHover} gap="0.75rem" repeat={4} role="group" aria-label={rowLabels[0]}>
            {rowA.map((logo) => (
              <LogoChip key={logo.id} logo={logo} />
            ))}
          </Marquee>
          <Marquee speed={speed} pauseOnHover={pauseOnHover} gap="0.75rem" repeat={4} reverse role="group" aria-label={rowLabels[1]}>
            {rowB.map((logo) => (
              <LogoChip key={logo.id} logo={logo} />
            ))}
          </Marquee>
        </div>

        {metrics.length > 0 && (
          <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line @3xl:grid-cols-4">
            {metrics.map((m) => (
              <div key={m.id} className="flex flex-col-reverse gap-1.5 bg-surface p-5 @3xl:p-6">
                <dt className="text-xs text-fg-secondary">
                  {m.label}
                  {m.note && <span className="mt-0.5 block text-[11px] text-fg-muted">{m.note}</span>}
                </dt>
                <dd className="font-mono-num text-2xl font-semibold tabular-nums tracking-tight text-fg @3xl:text-3xl">
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
