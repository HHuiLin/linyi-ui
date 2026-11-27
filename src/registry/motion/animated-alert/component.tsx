"use client";

import * as React from "react";
import { motion } from "motion/react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";

export type AnimatedAlertTone = "info" | "success" | "warning" | "danger";

export interface AnimatedAlertProps {
  tone?: AnimatedAlertTone;
  title: string;
  description?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
  compact?: boolean;
  className?: string;
}

const TONE_CONFIG: Record<
  AnimatedAlertTone,
  {
    container: string;
    iconColor: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  info: {
    container: "bg-info-soft border-info-border",
    iconColor: "text-info",
    Icon: Info,
  },
  success: {
    container: "bg-success-soft border-success-border",
    iconColor: "text-success",
    Icon: CheckCircle2,
  },
  warning: {
    container: "bg-warning-soft border-warning-border",
    iconColor: "text-warning",
    Icon: AlertTriangle,
  },
  danger: {
    container: "bg-danger-soft border-danger-border",
    iconColor: "text-danger",
    Icon: AlertCircle,
  },
};

export function AnimatedAlert({
  tone = "info",
  title,
  description,
  dismissible = false,
  onDismiss,
  compact = false,
  className,
}: AnimatedAlertProps) {
  const { container, iconColor, Icon } = TONE_CONFIG[tone];
  const role = tone === "danger" || tone === "warning" ? "alert" : "status";

  return (
    <motion.div
      role={role}
      initial={{ opacity: 0, y: 6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.97 }}
      transition={SPRING_SNAPPY}
      className={cn(
        "w-full rounded-well border flex items-start gap-2.5",
        compact ? "px-3 py-2" : "px-3.5 py-3",
        container,
        className
      )}
    >
      <Icon className={cn("w-4 h-4 flex-shrink-0 mt-0.5", iconColor)} />

      <div className="min-w-0 flex-1">
        <div className="text-xs font-medium text-fg leading-snug truncate">
          {title}
        </div>
        {description && !compact && (
          <p className="text-[11px] text-fg-secondary leading-relaxed mt-0.5">
            {description}
          </p>
        )}
      </div>

      {dismissible && onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="关闭提示"
          className="flex-shrink-0 w-6 h-6 -mr-1 -mt-0.5 rounded-badge flex items-center justify-center text-fg-muted hover:text-fg hover:bg-surface/60 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </motion.div>
  );
}
