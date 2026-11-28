"use client";

import React, { useEffect, useRef, useState } from "react";
import { Scale } from "lucide-react";

/**
 * 1. Scroll-Reveal Choreography Wrapper
 * Smoothly reveals legal sections, cards, and pillars as the visitor scrolls.
 */
export function RevealOnScroll({
  children,
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * 2. Animated Scales of Justice Jurisprudential Seal
 * Features a slow-rotating brass seal ring and a damped harmonic equilibrium balance beam.
 */
export function AnimatedScalesSeal({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full overflow-visible"
        fill="none"
      >
        {/* Outer Rotating Seal Ring */}
        <g className="animate-seal-spin">
          <circle
            cx="100"
            cy="100"
            r="90"
            stroke="rgba(212,175,99,0.28)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <defs>
            <path
              id="egosaSealTextPath"
              d="M 100, 100 m -76, 0 a 76,76 0 1,1 152,0 a 76,76 0 1,1 -152,0"
            />
          </defs>
          <text
            fill="rgba(212,175,99,0.72)"
            fontSize="8.5"
            fontWeight="600"
            letterSpacing="3.3px"
          >
            <textPath href="#egosaSealTextPath" startOffset="0%">
              EGOSA LEGAL PLLC • COUNSEL WITH CLARITY • SAN ANTONIO •
            </textPath>
          </text>
        </g>

        {/* Inner Architectural Circle */}
        <circle
          cx="100"
          cy="100"
          r="62"
          stroke="rgba(212,175,99,0.35)"
          strokeWidth="1.2"
          fill="rgba(8,14,26,0.78)"
        />

        {/* Central Pillar & Pedestal of Justice */}
        <line
          x1="100"
          y1="46"
          x2="100"
          y2="138"
          stroke="#D4AF63"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M78 138 H122 M85 133 H115"
          stroke="#D4AF63"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="100" cy="45" r="3.5" fill="#D4AF63" />

        {/* Harmonic Swaying Balance Beam + Counter-Balanced Pans */}
        <g className="animate-beam-sway">
          <line
            x1="50"
            y1="58"
            x2="150"
            y2="58"
            stroke="#F3DFB2"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="100" cy="58" r="4" fill="#D4AF63" />

          {/* Left Scale Pan */}
          <g className="animate-pan-counter-left">
            <line
              x1="50"
              y1="58"
              x2="38"
              y2="96"
              stroke="rgba(212,175,99,0.8)"
              strokeWidth="1.2"
            />
            <line
              x1="50"
              y1="58"
              x2="62"
              y2="96"
              stroke="rgba(212,175,99,0.8)"
              strokeWidth="1.2"
            />
            <path
              d="M34 96 Q50 108 66 96 Z"
              fill="rgba(212,175,99,0.28)"
              stroke="#D4AF63"
              strokeWidth="1.6"
            />
          </g>

          {/* Right Scale Pan */}
          <g className="animate-pan-counter-right">
            <line
              x1="150"
              y1="58"
              x2="138"
              y2="96"
              stroke="rgba(212,175,99,0.8)"
              strokeWidth="1.2"
            />
            <line
              x1="150"
              y1="58"
              x2="162"
              y2="96"
              stroke="rgba(212,175,99,0.8)"
              strokeWidth="1.2"
            />
            <path
              d="M134 96 Q150 108 166 96 Z"
              fill="rgba(212,175,99,0.28)"
              stroke="#D4AF63"
              strokeWidth="1.6"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}

/**
 * 3. Self-Drawing Legal Engagement & Signature Seal Card
 * Animates a fountain-pen calligraphic execution stroke and official brass seal stamp.
 */
export function AnimatedContractExecution() {
  return (
    <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 flex items-center justify-between gap-4 overflow-hidden">
      <div className="space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4AF63]">
          Precision Drafting &amp; Execution
        </p>
        <p className="text-xs text-slate-300 leading-relaxed">
          Every agreement, entity charter, and estate instrument is structured for clarity and enforceability.
        </p>
        {/* Self-drawing calligraphic signature SVG */}
        <svg
          viewBox="0 0 220 44"
          className="w-44 h-9 pt-1 overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          <line
            x1="0"
            y1="36"
            x2="195"
            y2="36"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
          />
          <path
            d="M8 28 C22 10, 34 32, 46 18 C56 8, 62 29, 76 22 C92 14, 104 28, 122 16 C136 8, 148 26, 178 20"
            stroke="#D4AF63"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-signature-stroke"
          />
        </svg>
      </div>

      {/* Animated Official Brass Legal Seal */}
      <div className="animate-seal-stamp shrink-0 h-14 w-14 rounded-full bg-gradient-to-br from-[#D4AF63]/25 to-[#A67F38]/10 border border-[#D4AF63]/60 flex items-center justify-center shadow-inner">
        <Scale className="w-6 h-6 text-[#D4AF63]" />
      </div>
    </div>
  );
}

/**
 * 4. Seamless Practice-Area Ticker Ribbon
 */
const MARQUEE_ITEMS = [
  "Business & LLC Formation",
  "Commercial Contracts & Negotiations",
  "Corporate Governance & Compliance",
  "Proactive Asset Protection",
  "Real Estate Acquisitions & Leases",
  "Wills & Revocable Living Trusts",
  "Probate Administration",
  "Partner & Civil Dispute Resolution",
  "Intellectual Property & Employment Basics",
];

export function LegalPracticeMarquee() {
  const doubled = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="bg-[#060A12] border-b border-white/10 py-3.5 overflow-hidden select-none">
      <div className="animate-legal-marquee items-center">
        {doubled.map((item, idx) => (
          <div key={`${item}_${idx}`} className="inline-flex items-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300 px-6 whitespace-nowrap">
              {item}
            </span>
            <span className="text-[#D4AF63] text-xs" aria-hidden="true">
              ⚖
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
