const FONT = "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif";

const steps = [
  {
    n: "01",
    title: "Save anything, from anywhere",
    body: "Use the Chrome extension to clip pages and tweets. Paste YouTube URLs. Forward emails. Drop in PDFs. Connect Notion, Readwise, and Apple Notes. Zero friction.",
    chips: ["Chrome extension", "Email forwarding", "Drag & drop PDFs"],
  },
  {
    n: "02",
    title: "MemoryOS understands the context",
    body: "Our semantic engine reads meaning — not just keywords. It builds a private knowledge graph that understands relationships between ideas, running on your encrypted data.",
    chips: ["Semantic search", "Knowledge graph", "End-to-end encrypted"],
  },
  {
    n: "03",
    title: "Get reminded at the right moment",
    body: "When you're writing, related memories appear in the sidebar. When you open a topic, linked ideas surface. Your daily digest shows what's worth revisiting.",
    chips: ["Writing sidebar", "Daily digest", "Smart notifications"],
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" style={{ padding: "80px 24px 100px" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 64 }}>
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
            How It Works
          </div>
          <h2
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: "clamp(30px, 4vw, 50px)",
              lineHeight: 1.08,
              letterSpacing: "-0.035em",
              color: "#0D0D0D",
              margin: "0",
              maxWidth: 540,
            }}
          >
            Three steps to a memory that actually works
          </h2>
        </div>

        {/* Steps + right panel */}
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}
        >
          {/* Left: steps */}
          <div className="flex flex-col gap-0">
            {steps.map((step, i) => (
              <div
                key={i}
                className="relative"
                style={{ paddingLeft: 48, paddingBottom: i < steps.length - 1 ? 40 : 0 }}
              >
                {/* Line */}
                {i < steps.length - 1 && (
                  <div
                    style={{
                      position: "absolute",
                      left: 15,
                      top: 32,
                      bottom: 0,
                      width: 1,
                      background: "linear-gradient(180deg, #E5E7EB 0%, transparent 100%)",
                    }}
                  />
                )}
                {/* Number circle */}
                <div
                  className="absolute flex items-center justify-center rounded-full"
                  style={{
                    left: 0,
                    top: 0,
                    width: 32,
                    height: 32,
                    background: "#fff",
                    border: "1px solid #E5E7EB",
                    fontFamily: FONT,
                    fontWeight: 700,
                    fontSize: 11,
                    color: "#0D0D0D",
                    letterSpacing: "-0.2px",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                  }}
                >
                  {step.n}
                </div>
                <div
                  style={{
                    fontFamily: FONT,
                    fontWeight: 700,
                    fontSize: 18,
                    color: "#0D0D0D",
                    lineHeight: 1.3,
                    letterSpacing: "-0.25px",
                    marginBottom: 10,
                    paddingTop: 4,
                  }}
                >
                  {step.title}
                </div>
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 14.5,
                    color: "#6B7280",
                    lineHeight: 1.65,
                    marginBottom: 14,
                  }}
                >
                  {step.body}
                </div>
                <div className="flex flex-wrap gap-2">
                  {step.chips.map((chip) => (
                    <span
                      key={chip}
                      style={{
                        fontFamily: FONT,
                        fontWeight: 500,
                        fontSize: 12,
                        color: "#4B5563",
                        background: "#F3F4F6",
                        border: "1px solid #E5E7EB",
                        borderRadius: 8,
                        padding: "4px 10px",
                      }}
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Right: visual panel */}
          <div
            className="rounded-2xl overflow-hidden"
            style={{
              background: "#0D0D0D",
              border: "1px solid rgba(255,255,255,0.06)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
              padding: 28,
              position: "sticky",
              top: 88,
            }}
          >
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 14, color: "rgba(255,255,255,0.7)", marginBottom: 4 }}>
              Daily Digest
            </div>
            <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)", marginBottom: 20 }}>
              Monday, June 9 · 8 items worth revisiting
            </div>
            {[
              { tag: "Resurfaced", tagColor: "#2563EB", title: "How compounding interest works in learning", saved: "Saved 4 months ago", match: "Matches your current writing on learning systems" },
              { tag: "Connected", tagColor: "#16A34A", title: '"The goal of reading is not more information, it\'s better thinking."', saved: "@naval · 2 months ago", match: "Links to 3 other saved ideas" },
              { tag: "Trending", tagColor: "#D97706", title: "Mental models for decision-making under uncertainty", saved: "Your note · 1 week ago", match: "Referenced 5× in recent saves" },
            ].map((item, i) => (
              <div
                key={i}
                className="rounded-xl"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  padding: "14px 16px",
                  marginBottom: 10,
                  cursor: "pointer",
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    style={{
                      fontFamily: FONT,
                      fontWeight: 700,
                      fontSize: 9.5,
                      color: item.tagColor,
                      background: item.tagColor + "18",
                      borderRadius: 5,
                      padding: "2px 7px",
                      letterSpacing: "0.05em",
                    }}
                  >
                    {item.tag.toUpperCase()}
                  </span>
                  <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, color: "rgba(255,255,255,0.25)" }}>{item.saved}</span>
                </div>
                <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, color: "rgba(255,255,255,0.8)", lineHeight: 1.5, marginBottom: 6 }}>{item.title}</div>
                <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 11.5, color: "rgba(255,255,255,0.3)" }}>{item.match}</div>
              </div>
            ))}
            <div className="flex items-center justify-between mt-4 pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "rgba(255,255,255,0.25)" }}>5 more items in digest</span>
              <button style={{ fontFamily: FONT, fontWeight: 600, fontSize: 12, color: "#2563EB", background: "none", border: "none", cursor: "pointer" }}>View all →</button>
            </div>
          </div>
        </div>

        {/* Bottom stats strip */}
        <div
          className="grid mt-10"
          style={{
            gridTemplateColumns: "repeat(4, 1fr)",
            background: "#fff",
            border: "1px solid #E5E7EB",
            borderRadius: 16,
            overflow: "hidden",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          }}
        >
          {[
            { v: "2,400+", l: "People on the waitlist" },
            { v: "127k", l: "Memories saved in beta" },
            { v: "94%", l: "Replaced 2+ other tools" },
            { v: "4.9 ★", l: "Average beta rating" },
          ].map((stat, i) => (
            <div
              key={i}
              className="flex flex-col"
              style={{
                padding: "24px 28px",
                borderRight: i < 3 ? "1px solid #E5E7EB" : "none",
              }}
            >
              <span
                style={{
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 28,
                  color: "#0D0D0D",
                  letterSpacing: "-0.04em",
                  lineHeight: 1,
                  marginBottom: 5,
                }}
              >
                {stat.v}
              </span>
              <span
                style={{
                  fontFamily: "'Inter',sans-serif",
                  fontSize: 13,
                  color: "#9CA3AF",
                }}
              >
                {stat.l}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
