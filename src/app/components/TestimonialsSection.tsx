import { useState } from "react";

const FONT = "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif";

const testimonials = [
  {
    quote: "I used to lose half my best ideas between Notion, Twitter bookmarks, and my browser history. MemoryOS is the missing layer — it's like having a researcher that knows everything I've ever read.",
    name: "Maya Chen",
    role: "Product Designer at Figma",
    initials: "MC",
    bg: "#DBEAFE",
    tc: "#1D4ED8",
  },
  {
    quote: "The moment it surfaced a note I saved eight months ago — right as I was writing a proposal on the same topic — I knew this was different. It's not a PKM tool, it's memory augmentation.",
    name: "James O'Brien",
    role: "Independent Researcher · Substack",
    initials: "JO",
    bg: "#DCFCE7",
    tc: "#16A34A",
  },
  {
    quote: "Tried Roam, Obsidian, Logseq. All of them required too much maintenance. MemoryOS just works. I save things and they come back when relevant. That's literally all I ever wanted.",
    name: "Priya Nair",
    role: "Engineering Manager at Linear",
    initials: "PN",
    bg: "#FEF3C7",
    tc: "#B45309",
  },
];

function TestimonialCard({ t }: { t: typeof testimonials[0] }) {
  const [h, setH] = useState(false);
  return (
    <div
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        background: "#fff",
        border: `1px solid ${h ? "#D1D5DB" : "#E5E7EB"}`,
        borderRadius: 18,
        padding: "32px 32px 30px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        transition: "all 0.2s ease",
        boxShadow: h ? "0 8px 30px rgba(0,0,0,0.07)" : "0 1px 3px rgba(0,0,0,0.04)",
        transform: h ? "translateY(-2px)" : "translateY(0)",
        cursor: "default",
      }}
    >
      <div>
        {/* Stars */}
        <div className="flex gap-1 mb-6">
          {[0, 1, 2, 3, 4].map((i) => (
            <svg key={i} width="14" height="14" viewBox="0 0 14 14" fill="#F59E0B">
              <path d="M7 1l1.6 3.3L12 4.9l-2.5 2.4.6 3.4L7 9 3.9 10.7l.6-3.4L2 4.9l3.4-.6L7 1z" />
            </svg>
          ))}
        </div>
        <p
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 15,
            color: "#111827",
            lineHeight: 1.7,
            margin: "0 0 28px",
          }}
        >
          "{t.quote}"
        </p>
      </div>
      <div className="flex items-center gap-3">
        <div
          className="rounded-full flex items-center justify-center flex-shrink-0"
          style={{ width: 36, height: 36, background: t.bg, color: t.tc, fontFamily: FONT, fontWeight: 700, fontSize: 12 }}
        >
          {t.initials}
        </div>
        <div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 14, color: "#0D0D0D" }}>{t.name}</div>
          <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 12.5, color: "#9CA3AF" }}>{t.role}</div>
        </div>
      </div>
    </div>
  );
}

export function TestimonialsSection() {
  return (
    <section style={{ padding: "0 24px 100px" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4" style={{ marginBottom: 40 }}>
          <div>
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
              Early Users
            </div>
            <h2
              style={{
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: "clamp(28px, 3.5vw, 46px)",
                lineHeight: 1.1,
                letterSpacing: "-0.035em",
                color: "#0D0D0D",
                margin: 0,
              }}
            >
              People who stopped forgetting
            </h2>
          </div>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, color: "#9CA3AF", flexShrink: 0 }}>
            From our private beta · June 2025
          </p>
        </div>

        {/* Cards */}
        <div
          className="grid"
          style={{ gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}
        >
          {testimonials.map((t, i) => (
            <TestimonialCard key={i} t={t} />
          ))}
        </div>
      </div>
    </section>
  );
}
