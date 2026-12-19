/**
 * Creative UI interactivity helpers for Apna Khijarpur.
 * Pure JS utilities with zero external dependencies and reduced-motion safeguards.
 */

export function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Generates deterministic ambient firefly particles so positions stay stable across renders.
 */
export function generateFireflies(count = 16) {
  return Array.from({ length: count }, (_, index) => {
    const seed = index + 1;
    const left = (seed * 37.3 + (seed % 5) * 11) % 96;
    const top = (seed * 23.7 + (seed % 4) * 13) % 90;
    const size = 3 + ((seed * 1.7) % 4);
    const dx = ((seed % 2 === 0 ? 1 : -1) * (14 + ((seed * 7) % 24)));
    const dy = -(18 + ((seed * 9) % 34));
    const duration = 8 + ((seed * 1.9) % 8);
    const delay = (seed * 0.75) % 6;

    return {
      id: `firefly-${index}`,
      style: {
        left: `${left.toFixed(1)}%`,
        top: `${top.toFixed(1)}%`,
        width: `${size.toFixed(1)}px`,
        height: `${size.toFixed(1)}px`,
        "--ff-dx": `${dx}px`,
        "--ff-dy": `${dy}px`,
        "--ff-duration": `${duration.toFixed(1)}s`,
        "--ff-delay": `${delay.toFixed(2)}s`,
      },
    };
  });
}

/**
 * Pointer-tracked spotlight glow and subtle 3D tilt for `.spotlight-card` elements.
 */
export function attachSpotlight(element, event, { maxTilt = 6 } = {}) {
  if (
    !element ||
    !event ||
    event.pointerType === "touch" ||
    document.documentElement.dataset.lowEnd === "true"
  ) {
    return;
  }
  const bounds = element.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;

  const relX = (event.clientX - bounds.left) / bounds.width;
  const relY = (event.clientY - bounds.top) / bounds.height;

  element.style.setProperty("--spot-x", `${(relX * 100).toFixed(1)}%`);
  element.style.setProperty("--spot-y", `${(relY * 100).toFixed(1)}%`);

  if (!prefersReducedMotion()) {
    const tiltX = (relY - 0.5) * -maxTilt * 2;
    const tiltY = (relX - 0.5) * maxTilt * 2;
    element.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
    element.style.setProperty("--tilt-y", `${tiltY.toFixed(2)}deg`);
  }
}

export function resetSpotlight(element) {
  if (!element) return;
  element.style.setProperty("--tilt-x", "0deg");
  element.style.setProperty("--tilt-y", "0deg");
}

/**
 * Returns normalized 0..1 document scroll progress.
 */
export function computeScrollProgress() {
  if (typeof window === "undefined" || typeof document === "undefined") return 0;
  const scrollable =
    document.documentElement.scrollHeight - window.innerHeight;
  if (scrollable <= 0) return 0;
  return Math.min(1, Math.max(0, window.scrollY / scrollable));
}

/**
 * Smooth cubic-out number counter animation with reduced-motion fallback.
 */
export function animateNumber(target, { duration = 850, onUpdate } = {}) {
  const numericTarget = Number(target);
  if (!Number.isFinite(numericTarget) || typeof onUpdate !== "function") {
    return () => {};
  }

  if (
    prefersReducedMotion() ||
    typeof window === "undefined" ||
    !window.requestAnimationFrame ||
    document.documentElement.dataset.lowEnd === "true"
  ) {
    onUpdate(numericTarget);
    return () => {};
  }

  let frameId = 0;
  const startTime = window.performance.now();

  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    onUpdate(Math.round(numericTarget * eased));
    if (progress < 1) {
      frameId = window.requestAnimationFrame(tick);
    }
  }

  frameId = window.requestAnimationFrame(tick);
  return () => window.cancelAnimationFrame(frameId);
}

/**
 * Observes `.reveal-on-scroll` descendants and marks them `.is-visible` when entering view.
 */
export function observeReveals(root = document, { maxSimultaneous = 6 } = {}) {
  if (typeof window === "undefined" || !root) return () => {};
  const nodes = Array.from(root.querySelectorAll(".reveal-on-scroll"));
  if (!nodes.length) return () => {};

  if (
    prefersReducedMotion() ||
    document.documentElement.dataset.lowEnd === "true" ||
    typeof IntersectionObserver === "undefined"
  ) {
    nodes.forEach((node) => node.classList.add("is-visible"));
    return () => {};
  }

  const pendingQueue = [];
  let flushRaf = 0;

  function flushBatch() {
    flushRaf = 0;
    const slice = pendingQueue.splice(0, maxSimultaneous);
    slice.forEach((node) => node.classList.add("is-visible"));
    if (pendingQueue.length > 0) {
      flushRaf = window.requestAnimationFrame(flushBatch);
    }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      let immediateCount = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (immediateCount < maxSimultaneous) {
          immediateCount += 1;
          entry.target.classList.add("is-visible");
        } else {
          pendingQueue.push(entry.target);
        }
      });
      if (pendingQueue.length > 0 && !flushRaf) {
        flushRaf = window.requestAnimationFrame(flushBatch);
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );

  nodes.forEach((node) => observer.observe(node));
  return () => {
    if (flushRaf) window.cancelAnimationFrame(flushRaf);
    observer.disconnect();
  };
}

/**
 * Parses lightweight AI response text (headings, bullet lists, **bold** spans)
 * into safe structured objects for React rendering (no dangerouslySetInnerHTML).
 */
export function parseInlineSegments(line = "") {
  const segments = [];
  const pattern = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", value: line.slice(lastIndex, match.index) });
    }
    segments.push({ type: "bold", value: match[1] });
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < line.length) {
    segments.push({ type: "text", value: line.slice(lastIndex) });
  }

  return segments.length ? segments : [{ type: "text", value: line }];
}

export function parseChatBlocks(text = "") {
  const lines = String(text || "").replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let bullets = [];

  function flushBullets() {
    if (bullets.length) {
      blocks.push({ type: "list", items: bullets });
      bullets = [];
    }
  }

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushBullets();
      continue;
    }

    const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      bullets.push(parseInlineSegments(bulletMatch[1]));
      continue;
    }

    flushBullets();

    const headingMatch = trimmed.match(/^#{1,3}\s+(.*)$/);
    if (headingMatch) {
      blocks.push({ type: "heading", segments: parseInlineSegments(headingMatch[1]) });
    } else {
      blocks.push({ type: "paragraph", segments: parseInlineSegments(trimmed) });
    }
  }

  flushBullets();
  return blocks;
}
