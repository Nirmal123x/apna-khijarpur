import { useEffect, useState } from "react";

const STARS = [
  { cx: 110, cy: 90, r: 1.4, delay: "0s" },
  { cx: 230, cy: 140, r: 1.1, delay: "0.8s" },
  { cx: 340, cy: 70, r: 1.6, delay: "1.4s" },
  { cx: 470, cy: 165, r: 1.2, delay: "0.3s" },
  { cx: 590, cy: 88, r: 1.7, delay: "1.9s" },
  { cx: 710, cy: 130, r: 1.1, delay: "1.1s" },
  { cx: 830, cy: 65, r: 1.5, delay: "2.2s" },
  { cx: 950, cy: 155, r: 1.2, delay: "0.5s" },
  { cx: 1080, cy: 92, r: 1.8, delay: "1.7s" },
  { cx: 1210, cy: 140, r: 1.3, delay: "2.6s" },
  { cx: 1340, cy: 75, r: 1.4, delay: "0.9s" },
  { cx: 185, cy: 230, r: 1.0, delay: "1.5s" },
  { cx: 410, cy: 250, r: 1.3, delay: "2.1s" },
  { cx: 660, cy: 220, r: 1.1, delay: "0.4s" },
  { cx: 895, cy: 245, r: 1.5, delay: "1.8s" },
  { cx: 1140, cy: 215, r: 1.2, delay: "0.7s" },
  { cx: 1295, cy: 255, r: 1.0, delay: "2.4s" },
  { cx: 520, cy: 310, r: 1.1, delay: "1.2s" },
  { cx: 760, cy: 295, r: 1.4, delay: "2.9s" },
  { cx: 1020, cy: 305, r: 1.2, delay: "0.6s" },
];

const WHEAT_STALKS = Array.from({ length: 48 }, (_, index) => ({
  x: index * 31 + (index % 3) * 4,
  height: 44 + (index % 5) * 9,
  lean: ((index % 7) - 3) * 2.5,
  delay: `${(index % 8) * 0.35}s`,
}));

export function OrbitalSphere({ className = "" }) {
  return (
    <div className={`orbital-sphere-wrap ${className}`} aria-hidden="true">
      <div className="orbital-core-glow" />
      <div className="orbital-sphere-body" />
      <div className="orbital-axis" />
      <div className="orbital-ring orbital-ring-1" />
      <div className="orbital-ring orbital-ring-2" />
      <div className="orbital-ring orbital-ring-3" />
    </div>
  );
}

export function VillageBackground({ fixed = true, forcedProgress = null }) {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (forcedProgress !== null) return undefined;

    function handleScroll() {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        600
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / Math.min(maxScroll, 950)));
      setScrollProgress(ratio);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [forcedProgress]);

  const progress = forcedProgress !== null ? forcedProgress : scrollProgress;
  const nightOpacity = Math.min(1, Math.max(0, progress * 1.15));
  const sunsetOpacity = Math.max(0.08, 1 - progress * 0.92);
  const sunY = 470 + progress * 220;
  const sunGlowOpacity = Math.max(0.05, 0.88 - progress * 0.82);
  const windowGlow = 0.52 + progress * 0.48;
  const farHillY = progress * -14;
  const midHillY = progress * -26;
  const villageY = progress * -18;
  const fieldY = progress * -8;

  return (
    <div
      className={`${
        fixed ? "fixed inset-0" : "absolute inset-0"
      } pointer-events-none overflow-hidden select-none`}
      aria-hidden="true"
    >
      {/* VILLAGE BACKGROUND (SVG) */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="village-sky-sunset" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1c1512" />
            <stop offset="42%" stopColor="#562f1c" />
            <stop offset="76%" stopColor="#9f5829" />
            <stop offset="100%" stopColor="#c97d3b" />
          </linearGradient>

          <linearGradient id="village-sky-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#07080b" />
            <stop offset="50%" stopColor="#101216" />
            <stop offset="100%" stopColor="#1a1612" />
          </linearGradient>

          <radialGradient id="village-sun-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe5a3" stopOpacity="1" />
            <stop offset="35%" stopColor="#f2a649" stopOpacity="0.85" />
            <stop offset="75%" stopColor="#d16c29" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#d16c29" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="hut-door-glow" cx="50%" cy="60%" r="65%">
            <stop offset="0%" stopColor="#ffe99f" />
            <stop offset="55%" stopColor="#f5a73b" />
            <stop offset="100%" stopColor="#b9631c" />
          </radialGradient>

          <linearGradient id="hill-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#26201a" />
            <stop offset="100%" stopColor="#191612" />
          </linearGradient>

          <linearGradient id="hill-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f1b15" />
            <stop offset="100%" stopColor="#14120f" />
          </linearGradient>

          <linearGradient id="ground-dark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#17140f" />
            <stop offset="100%" stopColor="#0c0b09" />
          </linearGradient>

          {/* Reusable mud hut */}
          <g id="hut">
            {/* Mud walls */}
            <rect x="0" y="28" width="96" height="54" rx="3" fill="#231c15" stroke="#362b1f" strokeWidth="1" />
            {/* Thatched roof */}
            <path d="M-12 31 L48 -8 L108 31 Z" fill="#2f2419" stroke="#473726" strokeWidth="1.2" />
            <path d="M-6 29 L48 -3 L102 29" fill="none" stroke="#5a452d" strokeWidth="1" opacity="0.5" />
            {/* Glowing doorway */}
            <path
              d="M38 82 L38 50 Q48 43 58 50 L58 82 Z"
              fill="url(#hut-door-glow)"
              opacity={windowGlow}
            />
            {/* Glowing side windows */}
            <rect x="13" y="47" width="14" height="14" rx="2" fill="#f7b94b" opacity={windowGlow} />
            <rect x="69" y="47" width="14" height="14" rx="2" fill="#f7b94b" opacity={windowGlow} />
            {/* Warm spill light on ground */}
            <ellipse cx="48" cy="84" rx="26" ry="5" fill="#f5a73b" opacity={windowGlow * 0.22} />
          </g>

          {/* Reusable neem tree */}
          <g id="neem-tree">
            <path d="M36 95 Q38 65 34 45 Q42 62 44 95 Z" fill="#17130e" />
            <circle cx="38" cy="34" r="24" fill="#161b12" />
            <circle cx="20" cy="44" r="18" fill="#13180f" />
            <circle cx="56" cy="42" r="19" fill="#13180f" />
            <circle cx="38" cy="20" r="17" fill="#1b2116" />
          </g>

          {/* Rising smoke puff */}
          <g id="hut-smoke">
            <path
              d="M0 0 C-6 -16, 8 -28, 2 -46 C-4 -62, 10 -78, 3 -96"
              fill="none"
              stroke="#d4c6b0"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.22"
            />
          </g>
        </defs>

        {/* Golden-hour sunset sky + night sky blend */}
        <rect width="1440" height="900" fill="url(#village-sky-sunset)" opacity={sunsetOpacity} />
        <rect width="1440" height="900" fill="url(#village-sky-night)" opacity={nightOpacity} />

        {/* Stars (fade in on scroll) */}
        <g opacity={0.18 + nightOpacity * 0.82}>
          {STARS.map((star, idx) => (
            <circle
              key={idx}
              cx={star.cx}
              cy={star.cy}
              r={star.r}
              fill="#f8eed7"
              className="village-star"
              style={{ animationDelay: star.delay }}
            />
          ))}
        </g>

        {/* Setting sun */}
        <g transform={`translate(960 ${sunY})`} opacity={sunGlowOpacity}>
          <circle cx="0" cy="0" r="185" fill="url(#village-sun-glow)" />
          <circle cx="0" cy="0" r="46" fill="#ffd98a" opacity="0.9" />
        </g>

        {/* Flying birds */}
        <g className="village-birds" stroke="#2c1d13" strokeWidth="2" fill="none" opacity={sunsetOpacity * 0.75}>
          <path d="M240 245 Q248 237 256 245 Q264 237 272 245" />
          <path d="M285 262 Q291 256 297 262 Q303 256 309 262" />
          <path d="M325 232 Q331 226 337 232 Q343 226 349 232" />
        </g>

        {/* Distant hills */}
        <g transform={`translate(0 ${farHillY})`}>
          <path
            d="M0 640 Q210 530 430 600 T890 585 T1440 615 L1440 900 L0 900 Z"
            fill="url(#hill-far)"
          />
        </g>

        {/* Midground ridge */}
        <g transform={`translate(0 ${midHillY})`}>
          <path
            d="M0 695 Q280 620 560 675 T1120 650 T1440 685 L1440 900 L0 900 Z"
            fill="url(#hill-mid)"
          />
        </g>

        {/* Village layer: huts, smoke, neem trees, temple with flag */}
        <g transform={`translate(0 ${villageY})`}>
          {/* Ground plane */}
          <path
            d="M0 745 Q380 722 760 742 T1440 735 L1440 900 L0 900 Z"
            fill="url(#ground-dark)"
          />

          {/* Neem trees */}
          <use href="#neem-tree" transform="translate(85 655) scale(1.15)" />
          <use href="#neem-tree" transform="translate(360 668) scale(0.95)" />
          <use href="#neem-tree" transform="translate(845 650) scale(1.1)" />
          <use href="#neem-tree" transform="translate(1240 648) scale(1.25)" />

          {/* Smoke rising from two huts */}
          <use href="#hut-smoke" className="village-smoke" transform="translate(238 688)" />
          <use href="#hut-smoke" className="village-smoke village-smoke-delayed" transform="translate(742 695)" />

          {/* Mud huts */}
          <use href="#hut" transform="translate(185 696)" />
          <use href="#hut" transform="translate(520 712) scale(0.88)" />
          <use href="#hut" transform="translate(690 704)" />
          <use href="#hut" transform="translate(1110 702) scale(0.96)" />

          {/* Village temple with shikhara & flag */}
          <g transform="translate(945 628)">
            {/* Base platform */}
            <rect x="-12" y="132" width="116" height="14" rx="2" fill="#211a14" />
            {/* Temple sanctum */}
            <rect x="6" y="78" width="80" height="54" fill="#282018" stroke="#3c3024" strokeWidth="1" />
            {/* Shikhara spire */}
            <path
              d="M16 78 Q24 44 46 14 Q68 44 76 78 Z"
              fill="#2e241b"
              stroke="#4a3a2a"
              strokeWidth="1.2"
            />
            {/* Kalash */}
            <circle cx="46" cy="12" r="4" fill="#c9a86a" />
            {/* Flag pole & fluttering saffron flag */}
            <line x1="46" y1="8" x2="46" y2="-22" stroke="#c9a86a" strokeWidth="1.8" />
            <path
              d="M46 -21 L76 -14 L46 -6 Z"
              fill="#c94b2b"
              className="temple-flag"
            />
            {/* Glowing temple doorway */}
            <path
              d="M36 132 L36 99 Q46 90 56 99 L56 132 Z"
              fill="url(#hut-door-glow)"
              opacity={windowGlow}
            />
            <ellipse cx="46" cy="134" rx="24" ry="5" fill="#f5a73b" opacity={windowGlow * 0.25} />
          </g>
        </g>

        {/* Swaying wheat field foreground */}
        <g transform={`translate(0 ${fieldY})`}>
          <rect x="0" y="838" width="1440" height="70" fill="#0b0a08" />
          {WHEAT_STALKS.map((stalk, idx) => (
            <g
              key={idx}
              transform={`translate(${stalk.x} 855)`}
              className="wheat-stalk"
              style={{ animationDelay: stalk.delay }}
            >
              <path
                d={`M0 0 Q${stalk.lean} ${-stalk.height * 0.55} ${stalk.lean * 1.4} ${-stalk.height}`}
                fill="none"
                stroke="#6b5832"
                strokeWidth="1.8"
              />
              <ellipse
                cx={stalk.lean * 1.4}
                cy={-stalk.height - 5}
                rx="3.2"
                ry="8"
                transform={`rotate(${stalk.lean * 2.5} ${stalk.lean * 1.4} ${-stalk.height - 5})`}
                fill="#b8934b"
                opacity="0.72"
              />
            </g>
          ))}
        </g>
      </svg>

      {/* Subtle readability vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/45" />
    </div>
  );
}
