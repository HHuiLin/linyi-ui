"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  AvatarStatus,
  type AvatarProps,
} from "./component";

export interface AvatarDemoProps {
  size?: AvatarProps["size"];
  shape?: AvatarProps["shape"];
  showStatus?: boolean;
  compact?: boolean;
}

const SAMPLE_SVG_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%232C6B5E'/%3E%3Ccircle cx='40' cy='31' r='13' fill='%23F9F7F1' fill-opacity='0.92'/%3E%3Cpath d='M16 74c3-14 12-22 24-22s21 8 24 22' fill='%23F9F7F1' fill-opacity='0.88'/%3E%3C/svg%3E";

export function AvatarDemo({
  size = "md",
  shape = "circle",
  showStatus = true,
  compact = false,
}: AvatarDemoProps) {
  if (compact) {
    return (
      <div className="flex items-center -space-x-2">
        <Avatar size="sm" className="ring-2 ring-well">
          <AvatarImage src={SAMPLE_SVG_AVATAR} alt="林屹" />
          <AvatarFallback>林</AvatarFallback>
        </Avatar>
        <Avatar size="sm" tone="accent" className="ring-2 ring-well">
          <AvatarFallback>陈</AvatarFallback>
        </Avatar>
        <Avatar size="sm" tone="well" className="ring-2 ring-well">
          <AvatarFallback>周</AvatarFallback>
        </Avatar>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Avatar size={size} shape={shape}>
        <AvatarImage src={SAMPLE_SVG_AVATAR} alt="林屹" />
        <AvatarFallback>林</AvatarFallback>
        {showStatus && <AvatarStatus status="online" size={size} />}
      </Avatar>

      <Avatar size={size} shape={shape} tone="accent">
        <AvatarFallback>SZ</AvatarFallback>
        {showStatus && <AvatarStatus status="busy" size={size} />}
      </Avatar>

      <Avatar size={size} shape={shape} tone="well">
        <AvatarImage src="/non-existent-avatar.png" alt="回退演示" />
        <AvatarFallback>Q2</AvatarFallback>
        {showStatus && <AvatarStatus status="away" size={size} />}
      </Avatar>

      <Avatar size={size} shape={shape}>
        <AvatarFallback>AI</AvatarFallback>
        {showStatus && <AvatarStatus status="offline" size={size} />}
      </Avatar>
    </div>
  );
}
