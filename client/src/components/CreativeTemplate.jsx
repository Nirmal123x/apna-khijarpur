import { useEffect, useMemo, useRef, useState } from "react";
import {
  animateNumber,
  attachSpotlight,
  generateFireflies,
  observeReveals,
  resetSpotlight,
} from "../utils/creativeEffects";
import { debounce } from "../utils/perf";

export function ScrollProgressBar() {
  const fillRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const desktopQuery = window.matchMedia?.("(min-width: 768px)");
    const reducedMotionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");

    let cleanup = null;

    function sync() {
      if (cleanup) {
        cleanup();
        cleanup = null;
      }

      const enabled =
        Boolean(desktopQuery ? desktopQuery.matches : window.innerWidth >= 768) &&
        !reducedMotionQuery?.matches &&
        document.documentElement.dataset.lowEnd !== "true";

      if (!enabled) {
        if (fillRef.current) fillRef.current.style.transform = "scaleX(0)";
        return;
      }

      let rafId = 0;
      // Cache scrollable height outside scroll handler to avoid forced layout reads during scroll.
      let cachedMaxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );

      function measureHeight() {
        cachedMaxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );
        update();
      }

      function update() {
        rafId = 0;
        if (!fillRef.current) return;
        const ratio =
          cachedMaxScroll > 0
            ? Math.min(1, Math.max(0, window.scrollY / cachedMaxScroll))
            : 0;
        fillRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      function onScroll() {
        if (!rafId) {
          rafId = window.requestAnimationFrame(update);
        }
      }

      const onResize = debounce(measureHeight, 150);
      let resizeObserver = null;
      if (typeof ResizeObserver !== "undefined") {
        const debouncedMeasure = debounce(measureHeight, 200);
        resizeObserver = new ResizeObserver(debouncedMeasure);
        resizeObserver.observe(document.body);
      }

      update();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize, { passive: true });

      cleanup = () => {
        if (rafId) window.cancelAnimationFrame(rafId);
        onResize.cancel();
        resizeObserver?.disconnect();
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
      };
    }

    sync();
    desktopQuery?.addEventListener?.("change", sync);
    reducedMotionQuery?.addEventListener?.("change", sync);
    return () => {
      desktopQuery?.removeEventListener?.("change", sync);
      reducedMotionQuery?.removeEventListener?.("change", sync);
      if (cleanup) cleanup();
    };
  }, []);

  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <div ref={fillRef} className="scroll-progress-fill" />
    </div>
  );
}

export function AmbientFireflies({ count = 16 }) {
  const particles = useMemo(() => generateFireflies(count), [count]);

  return (
    <div className="ambient-fireflies" aria-hidden="true">
      {particles.map((particle) => (
        <span key={particle.id} className="firefly" style={particle.style} />
      ))}
    </div>
  );
}

export function SpotlightCard({ children, className = "", maxTilt = 5, as = "div", ...props }) {
  const ref = useRef(null);
  const Component = as;

  return (
    <Component
      ref={ref}
      className={`spotlight-card ${className}`}
      onPointerMove={(event) => attachSpotlight(ref.current, event, { maxTilt })}
      onPointerLeave={() => resetSpotlight(ref.current)}
      {...props}
    >
      {children}
    </Component>
  );
}

export function AnimatedStat({ value, suffix = "", label, sublabel }) {
  const isNumeric = typeof value === "number" && Number.isFinite(value);
  const [display, setDisplay] = useState(isNumeric ? 0 : value);

  useEffect(() => {
    if (!isNumeric) {
      setDisplay(value);
      return undefined;
    }
    return animateNumber(value, { onUpdate: setDisplay });
  }, [value, isNumeric]);

  return (
    <SpotlightCard className="p-5">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-village-700 dark:text-luxury-gold">
        {label}
      </p>
      <p className="quick-stat-number mt-2 text-4xl font-bold text-village-900 dark:text-luxury-ivory">
        {display}
        {suffix}
      </p>
      {sublabel && (
        <p className="mt-1.5 text-xs text-slate-600 dark:text-luxury-muted">{sublabel}</p>
      )}
    </SpotlightCard>
  );
}

export function CreativeHeroTemplate({
  eyebrow,
  title,
  highlight,
  subtitle,
  actions,
  aside,
  className = "",
}) {
  return (
    <section className={`mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:pt-10 ${className}`}>
      <div className="creative-hero-frame hero-enter p-6 sm:p-10 lg:p-12">
        <div
          className={`relative z-10 grid items-center gap-8 ${
            aside ? "lg:grid-cols-[1.2fr_0.8fr]" : ""
          }`}
        >
          <div>
            {eyebrow && <span className="hero-eyebrow-pill">{eyebrow}</span>}
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              {title}
              {highlight && (
                <>
                  {" "}
                  <span className="creative-gradient-text">{highlight}</span>
                </>
              )}
            </h1>
            {subtitle && (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-amber-50/85 sm:text-lg">
                {subtitle}
              </p>
            )}
            {actions && <div className="mt-7 flex flex-wrap gap-3">{actions}</div>}
          </div>

          {aside && <div className="creative-glass-panel p-5 sm:p-6">{aside}</div>}
        </div>
      </div>
    </section>
  );
}

export function HeritageTimeline({ title, subtitle, steps = [] }) {
  const containerRef = useRef(null);

  useEffect(() => {
    return observeReveals(containerRef.current);
  }, [steps.length]);

  return (
    <div ref={containerRef} className="space-y-6">
      {(title || subtitle) && (
        <div>
          {title && <h2 className="section-title">{title}</h2>}
          {subtitle && (
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-luxury-muted">
              {subtitle}
            </p>
          )}
        </div>
      )}

      <ol className="heritage-timeline space-y-6">
        {steps.map((step, index) => (
          <li
            key={step.title || index}
            className="heritage-step reveal-on-scroll"
            style={{ transitionDelay: `${index * 60}ms` }}
          >
            <span className="heritage-dot" aria-hidden="true" />
            <SpotlightCard className="p-5">
              {step.eyebrow && (
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-village-700 dark:text-luxury-gold">
                  {step.eyebrow}
                </p>
              )}
              <h3 className="mt-1 text-lg font-bold text-village-900 dark:text-luxury-ivory">
                {step.title}
              </h3>
              {step.text && (
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-luxury-muted">
                  {step.text}
                </p>
              )}
            </SpotlightCard>
          </li>
        ))}
      </ol>
    </div>
  );
}
