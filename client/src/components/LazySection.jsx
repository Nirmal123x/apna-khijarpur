import { useEffect, useRef, useState } from "react";

/**
 * Lazily mounts heavy below-the-fold sections when scrolled near the viewport,
 * reserving space with `minHeight` to avoid layout shifts.
 */
export default function LazySection({
  children,
  minHeight = 260,
  rootMargin = "240px 0px",
  className = "",
}) {
  const hostRef = useRef(null);
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === "undefined"
  );

  useEffect(() => {
    if (visible || !hostRef.current) return undefined;
    const node = hostRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, rootMargin]);

  return (
    <div
      ref={hostRef}
      className={`cv-section ${className}`}
      style={visible ? undefined : { minHeight }}
    >
      {visible ? children : null}
    </div>
  );
}
