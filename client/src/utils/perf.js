/**
 * Lightweight runtime performance guards for cheap Android phones and background tabs.
 * Zero external dependencies.
 */

export function isLowEndDevice() {
  if (typeof navigator === "undefined") return false;
  const cores = navigator.hardwareConcurrency;
  const memory = navigator.deviceMemory;
  return (
    (typeof cores === "number" && cores <= 4) ||
    (typeof memory === "number" && memory <= 4)
  );
}

export function initPerfGuards() {
  if (typeof document === "undefined") return () => {};
  const root = document.documentElement;

  if (isLowEndDevice()) {
    root.dataset.lowEnd = "true";
  }

  function syncVisibility() {
    if (document.hidden) {
      root.dataset.tabHidden = "true";
    } else {
      delete root.dataset.tabHidden;
    }
  }

  syncVisibility();
  document.addEventListener("visibilitychange", syncVisibility);

  return () => {
    document.removeEventListener("visibilitychange", syncVisibility);
  };
}

/**
 * Marks `.anim-scope` sections as `.is-offscreen` when outside the viewport so CSS
 * animations pause automatically while scrolled away.
 */
export function observeOffscreenAnimations(root = document) {
  if (typeof window === "undefined" || !root || typeof IntersectionObserver === "undefined") {
    return () => {};
  }
  const elements = Array.from(root.querySelectorAll(".anim-scope"));
  if (!elements.length) return () => {};

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-offscreen", !entry.isIntersecting);
      });
    },
    { rootMargin: "120px 0px" }
  );

  elements.forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}

export function debounce(fn, waitMs = 150) {
  let timer = 0;
  function debounced(...args) {
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      timer = 0;
      fn(...args);
    }, waitMs);
  }
  debounced.cancel = () => {
    if (timer) {
      window.clearTimeout(timer);
      timer = 0;
    }
  };
  return debounced;
}
