"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "info" | "warning";

type ToastProps = {
  duration?: number;
  message: string;
  title?: string;
  variant?: ToastVariant;
};

const iconMap = {
  error: AlertCircle,
  info: Info,
  success: CheckCircle2,
  warning: TriangleAlert
} as const;

export function Toast({
  duration = 4000,
  message,
  title,
  variant = "info"
}: ToastProps) {
  const [isVisible, setIsVisible] = useState(true);
  const Icon = iconMap[variant];

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsVisible(false), duration);
    return () => window.clearTimeout(timeout);
  }, [duration]);

  return (
    <AnimatePresence>
      {isVisible ? (
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className={cn("toast", `toast--${variant}`)}
          exit={{ opacity: 0, y: 14 }}
          initial={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          role="status"
        >
          <div className="toast__icon">
            <Icon size={18} />
          </div>
          <div className="toast__content">
            {title ? <strong>{title}</strong> : null}
            <span>{message}</span>
          </div>
          <motion.span
            animate={{ scaleX: 0 }}
            className="toast__progress"
            initial={{ scaleX: 1 }}
            transition={{ duration: duration / 1000, ease: "linear" }}
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
