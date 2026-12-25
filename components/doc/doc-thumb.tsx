"use client";

import { useEffect, useState } from "react";
import { A4_HEIGHT, A4_WIDTH } from "@/lib/doc/paginate";
import { useMeasure } from "@/lib/doc/use-measure";
import { cn } from "@/lib/utils";

/**
 * First page of a real document, scaled to its container. Nothing is
 * rendered until it is near the viewport, so a page can hold many.
 */
export function DocThumb({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { ref, width } = useMeasure<HTMLDivElement>();
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "300px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("sheet relative w-full overflow-hidden", className)}
      style={{ aspectRatio: `${A4_WIDTH} / ${A4_HEIGHT}` }}
    >
      {near && width > 0 && (
        <div
          className="pointer-events-none absolute left-0 top-0 origin-top-left select-none"
          style={{ width: A4_WIDTH, transform: `scale(${width / A4_WIDTH})` }}
        >
          {children}
        </div>
      )}
    </div>
  );
}
