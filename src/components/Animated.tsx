import { useEffect, useRef, useState } from "react";

/** Triggers `true` once when element enters viewport. */
export function useInView<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/** SaaS-style count-up. Animates from 0 → `value` on scroll-in. */
export function CountUp({
  value,
  suffix = "",
  duration = 1600,
  className,
}: {
  value: number;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLSpanElement>(0.4);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      // easeOutExpo
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      setN(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);
  return (
    <span ref={ref} className={className}>
      {n.toLocaleString()}
      {suffix}
    </span>
  );
}

/** Word-by-word blur-up reveal on scroll. */
export function SplitText({
  text,
  className,
  delayStep = 80,
}: {
  text: string;
  className?: string;
  delayStep?: number;
}) {
  const { ref, inView } = useInView<HTMLSpanElement>(0.25);
  const words = text.split(" ");
  return (
    <span ref={ref} className={className}>
      {words.map((w, i) => (
        <span
          key={i}
          className="inline-block transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
          style={{
            transitionDelay: `${i * delayStep}ms`,
            opacity: inView ? 1 : 0,
            transform: inView ? "translateY(0)" : "translateY(0.5em)",
            filter: inView ? "blur(0)" : "blur(10px)",
          }}
        >
          {w}
          {i < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </span>
  );
}

/** Animated horizontal progress bar — fills to `value`% on scroll-in. */
export function ProgressBar({
  label,
  value,
  delay = 0,
}: {
  label: string;
  value: number;
  delay?: number;
}) {
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  return (
    <div ref={ref} className="space-y-1.5">
      <div className="flex justify-between items-baseline">
        <span className="text-[0.7rem] uppercase tracking-[0.12em] font-bold text-muted-foreground">
          {label}
        </span>
        <CountUp value={value} suffix="%" className="text-sm font-black italic text-accent" />
      </div>
      <div className="h-1.5 bg-surface-2 overflow-hidden rounded-full">
        <div
          className="h-full bg-gradient-to-r from-accent-2 to-accent rounded-full transition-[width] duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            width: inView ? `${value}%` : "0%",
            transitionDelay: `${delay}ms`,
            boxShadow: "0 0 12px oklch(0.82 0.10 295 / 0.5)",
          }}
        />
      </div>
    </div>
  );
}
