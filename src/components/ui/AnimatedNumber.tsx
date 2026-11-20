"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";

export function AnimatedNumber({
  value,
  format,
  className,
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const reduce = useReducedMotion();
  const [initial] = useState(() => format(value));

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (reduce) {
      shown.current = value;
      node.textContent = format(value);
      return;
    }

    const controls = animate(shown.current, value, {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        shown.current = v;
        node.textContent = format(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [value, reduce, format]);

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ""}`}>
      {initial}
    </span>
  );
}
