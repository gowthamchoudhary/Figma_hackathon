import { useState } from "react";

const FONT = "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif";

const features = [
  {
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="2" y="2" width="14" height="14" rx="3" stroke="#2563EB" strokeWidth="1.5" />
        <path d="M6 9h6M9 6v6" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    label: "Universal capture",
    title: "Saves everything you encounter",
    body: "Clips web pages, tweets, YouTube videos, PDFs, and voice memos. Native integrations plus a one-click browser extension.",
  },
  {
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="9" r="6.5" stroke="#2563EB" strokeWidth="1.5" />
        <path d="M9 5.5v3.5l2.5 1.5" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    label: "Smart resurfacing",
    title: "Resurfaces exactly when relevant",
    body: "Context-aware memory detection brings related ideas to the surface when you're writing, browsing, or thinking.",
  },
  {
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M3 9a6 6 0 1012 0A6 6 0 003 9zM9 6v3l2 2" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    label: "Semantic graph",
    title: "Organizes by context, not folders",
    body: "No manual tagging or sorting. MemoryOS builds a semantic graph that clusters related concepts automatically.",
  },
  {
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="5" cy="9" r="2" stroke="#2563EB" strokeWidth="1.5" />
        <circle cx="13" cy="5" r="2" stroke="#2563EB" strokeWidth="1.5" />
        <circle cx="13" cy="13" r="2" stroke="#2563EB" strokeWidth="1.5" />
        <path d="M7 8.2l4-2.4M7 9.8l4 2.4" stroke="#2563EB" strokeWidth="1.25" />
      </svg>
    ),
    label: "Unexpected connections",
    title: "Finds links you'd never notice",
    body: "Surfaces surprising connections between ideas saved months apart. Patterns in your thinking, revealed automatically.",
  },
  {
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="2" y="4" width="14" height="10" rx="2.5" stroke="#2563EB" strokeWidth="1.5" />
        <path d="M5 8h8M5 11h5" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    label: "Anywhere access",
    title: "Works inside every tool you use",
    body: "Chrome extension, iOS shortcut, Raycast plugin, Slack bot. Save from wherever you are without breaking flow.",
  },
  {
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M9 2L3 5v5c0 3.5 2.5 6.5 6 7.5C12.5 16.5 15 13.5 15 10V5L9 2z" stroke="#2563EB" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M6.5 9l2 2 3-3" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    label: "Private by design",
    title: "End-to-end encrypted, always",
    body: "MemoryOS cannot read your content. Your memories are fully encrypted. Export everything at any time — no lock-in.",
  },
];

function FeatureCard({ feat }: { feat: typeof features[0] }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "#fff",
        border: `1px solid ${hovered ? "#D1D5DB" : "#E5E7EB"}`,
        borderRadius: 16,
        padding: "28px 28px 30px",
        transition: "all 0.2s ease",
        boxShadow: hovered ? "0 8px 30px rgba(0,0,0,0.07)" : "0 1px 3px rgba(0,0,0,0.04)",
        transform: hovered ? "translateY(-2px)" : "translateY(0)",
        cursor: "default",
      }}
    >
      <div
        className="flex items-center justify-center rounded-xl mb-5"
        style={{ width: 38, height: 38, background: "#EFF6FF" }}
      >
        {feat.icon}
      </div>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 11,
          color: "#2563EB",
          letterSpacing: "0.07em",
          textTransform: "uppercase",
          marginBottom: 8,
        }}
      >
        {feat.label}
      </div>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 16,
          color: "#0D0D0D",
          lineHeight: 1.35,
          marginBottom: 10,
          letterSpacing: "-0.2px",
        }}
      >
        {feat.title}
      </div>
      <div
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 14,
          color: "#6B7280",
          lineHeight: 1.65,
        }}
      >
        {feat.body}
      </div>
    </div>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" style={{ padding: "100px 24px 80px" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        {/* Header */}
        <div className="text-center" style={{ marginBottom: 56 }}>
          <div
            className="inline-flex items-center rounded-full mb-5"
            style={{
              border: "1px solid #E5E7EB",
              background: "#fff",
              padding: "4px 14px",
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: 11,
              color: "#6B7280",
              letterSpacing: "0.07em",
              textTransform: "uppercase",
            }}
          >
            Features
          </div>
          <h2
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: "clamp(32px, 4vw, 52px)",
              lineHeight: 1.08,
              letterSpacing: "-0.035em",
              color: "#0D0D0D",
              margin: "0 0 18px",
            }}
          >
            Your second brain,
            <br />
            <span style={{ color: "#2563EB" }}>without the busywork</span>
          </h2>
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 16.5,
              color: "#6B7280",
              lineHeight: 1.65,
              maxWidth: 500,
              margin: "0 auto",
            }}
          >
            Stop fighting your tools. MemoryOS handles capture, organization, and retrieval so you can focus on thinking.
          </p>
        </div>

        {/* Grid */}
        <div
          className="grid"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: 16,
          }}
        >
          {features.map((f, i) => (
            <FeatureCard key={i} feat={f} />
          ))}
        </div>
      </div>
    </section>
  );
}
