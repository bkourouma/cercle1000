"use client";

import { Progress as AntProgress } from "antd";

import { cn } from "@/lib/utils";

type ProgressBarProps = {
  className?: string;
  label?: string;
  value: number;
};

type CircularProgressProps = {
  className?: string;
  size?: number;
  strokeWidth?: number;
  value: number;
};

function clampValue(value: number) {
  return Math.max(0, Math.min(100, value));
}

export function ProgressBar({ className, label, value }: ProgressBarProps) {
  const safeValue = clampValue(value);

  return (
    <AntProgress
      aria-label={label ?? `Progression ${safeValue}%`}
      className={cn("progress-track", className)}
      percent={safeValue}
      railColor="rgba(255, 255, 255, 0.07)"
      showInfo={false}
      size={["100%", 12]}
      strokeColor={{
        from: "var(--color-primary)",
        to: "var(--color-accent)"
      }}
      strokeLinecap="round"
      type="line"
    />
  );
}

export function CircularProgress({
  className,
  size = 112,
  strokeWidth = 10,
  value
}: CircularProgressProps) {
  const safeValue = clampValue(value);

  return (
    <AntProgress
      className={cn("circular-progress", className)}
      format={(percent) => (
        <span className="circular-progress__content">
          <strong>{percent ?? safeValue}%</strong>
          <span>termine</span>
        </span>
      )}
      percent={safeValue}
      railColor="rgba(255, 255, 255, 0.08)"
      showInfo
      size={size}
      strokeColor={{
        from: "var(--color-primary)",
        to: "var(--color-accent)"
      }}
      strokeLinecap="round"
      strokeWidth={strokeWidth}
      type="circle"
    />
  );
}
