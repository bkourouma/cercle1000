"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

import {
  fadeInLeft,
  fadeInRight,
  fadeInUp,
  scaleIn,
  staggerParent
} from "@/lib/animations";

const variantsMap = {
  fadeInUp,
  fadeInLeft,
  fadeInRight,
  staggerParent,
  scaleIn
} as const;

type RevealProps = {
  children: ReactNode;
  className?: string;
  variant?: keyof typeof variantsMap;
};

export function Reveal({ children, className, variant = "fadeInUp" }: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      animate={shouldReduceMotion ? "visible" : undefined}
      className={className}
      initial="hidden"
      variants={variantsMap[variant]}
      viewport={{ once: true }}
      whileInView="visible"
    >
      {children}
    </motion.div>
  );
}
