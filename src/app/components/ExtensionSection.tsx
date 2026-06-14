import { useState } from "react";

const FONT = "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif";

function PrimaryCTA({ children }: { children: React.ReactNode }) {
  const [h, setH] = useState(false);
  return (
    <button
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        fontFamily: FONT,
        fontWeight: 600,
        fontSize: 14,
        color: "#fff",
        background: h ? "#1a1a1a" : "#0D0D0D",
        border: "none",
        borderRadius: 10,
        padding: "11px 22px",
        cursor: "pointer",
        transition: "all 0.17s ease",
        transform: h ? "translateY(-1px)" : "translateY(0)",
        boxShadow: h ? "0 8px 24px rgba(0,0,0,0.2)" : "0 2px 6px rgba(0,0,0,0.12)",
        letterSpacing: "-0.1px",
        whiteSpace: "nowrap",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
      }}
    >
      {children}
    </button>
  );
}

function SecondaryCTA({ children }: { children: React.ReactNode }) {
  const [h, setH] = useState(false);
  return (
    <button
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        fontFamily: FONT,
        fontWeight: 500,
        fontSize: 14,
        color: h ? "#0D0D0D" : "#4B5563",
        background: h ? "#F9FAFB" : "transparent",
        border: "1px solid #E5E7EB",
        borderRadius: 10,
        padding: "11px 22px",
        cursor: "pointer",
        transition: "all 0.17s ease",
        letterSpacing: "-0.1px",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </button>
  );
}

export function ExtensionSection() {
  return (
    <section id="extension" style={{ padding: "0 24px 100px" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "stretch" }}
        >
          {/* Left: copy */}
          <div
            style={{
              background: "#fff",
              border: "1px solid #E5E7EB",
              borderRadius: 20,
              padding: "40px 44px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
            }}
          >
            <div>
              <div
                className="inline-flex items-center rounded-full mb-6"
                style={{
                  border: "1px solid #E5E7EB",
                  background: "#F3F4F6",
                  padding: "4px 12px",
                  fontFamily: FONT,
                  fontWeight: 600,
                  fontSize: 10.5,
                  color: "#6B7280",
                  letterSpacing: "0.07em",
                  textTransform: "uppercase",
                }}
              >
                Chrome Extension
              </div>
              <h2
                style={{
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: "clamp(26px, 3vw, 40px)",
                  lineHeight: 1.1,
                  letterSpacing: "-0.03em",
                  color: "#0D0D0D",
                  margin: "0 0 16px",
                }}
              >
                Save from anywhere.
                <br />
                <span style={{ color: "#2563EB" }}>Never lose a thought.</span>
              </h2>
              <p
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 15,
                  color: "#6B7280",
                  lineHeight: 1.65,
                  margin: "0 0 28px",
                }}
              >
                One click to clip any page, tweet, or video. The extension detects content type, extracts what matters, and files it automatically — no folder decisions required.
              </p>
              <div className="flex flex-wrap gap-2 mb-8">
                {["One-click save", "Auto-tagging", "Works offline", "Smart excerpts"].map((f) => (
                  <span
                    key={f}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      fontFamily: FONT,
                      fontWeight: 500,
                      fontSize: 13,
                      color: "#374151",
                      background: "#F3F4F6",
                      border: "1px solid #E5E7EB",
                      borderRadius: 8,
                      padding: "5px 12px",
                    }}
                  >
                    <span style={{ width: 5, height: 5, borderRadius: 9, background: "#2563EB", flexShrink: 0, display: "inline-block" }} />
                    {f}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <PrimaryCTA>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke="white" strokeWidth="1.2"/><path d="M5 7h4M7 5l2 2-2 2" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Add to Chrome — free
              </PrimaryCTA>
              <SecondaryCTA>View docs</SecondaryCTA>
            </div>
          </div>

          {/* Right: live feed mock */}
          <div
            style={{
              background: "#0D0D0D",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 20,
              padding: "28px 24px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 14, color: "rgba(255,255,255,0.85)", marginBottom: 2 }}>Recent Saves</div>
                <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 11.5, color: "rgba(255,255,255,0.3)" }}>Live feed · Chrome extension active</div>
              </div>
              <div className="flex items-center gap-1.5">
                <span style={{ width: 6, height: 6, borderRadius: 9, background: "#22C55E", display: "inline-block" }} />
                <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)" }}>Live</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 flex-1">
              {[
                { type: "Article", title: "How compounding interest works in learning", source: "Farnam Street", time: "2 min ago", tc: "#3B82F6" },
                { type: "Tweet", title: '"The goal of reading is not more information, it\'s better thinking."', source: "@naval", time: "Yesterday", tc: "#22C55E" },
                { type: "Video", title: "Building a Second Brain — Tiago Forte at Google", source: "YouTube", time: "3 days ago", tc: "#F59E0B" },
                { type: "PDF", title: "Thinking, Fast and Slow — key chapter excerpts", source: "Uploaded", time: "1 week ago", tc: "#A855F7" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="rounded-xl"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    padding: "13px 15px",
                    cursor: "pointer",
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="flex items-center gap-2 mb-2">
                        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 9.5, color: item.tc, background: item.tc + "18", borderRadius: 5, padding: "2px 7px", letterSpacing: "0.05em" }}>
                          {item.type.toUpperCase()}
                        </span>
                        <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, color: "rgba(255,255,255,0.25)" }}>{item.source}</span>
                      </div>
                      <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, color: "rgba(255,255,255,0.75)", lineHeight: 1.5 }}>{item.title}</div>
                    </div>
                    <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 10.5, color: "rgba(255,255,255,0.2)", flexShrink: 0, paddingTop: 2 }}>{item.time}</span>
                  </div>
                </div>
              ))}
            </div>

            <div
              className="flex items-center justify-between mt-4 pt-4"
              style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div className="flex items-center gap-2">
                <span style={{ width: 6, height: 6, borderRadius: 9, background: "#22C55E", display: "inline-block" }} />
                <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)" }}>127 memories this week</span>
              </div>
              <button style={{ fontFamily: FONT, fontWeight: 600, fontSize: 12, color: "#3B82F6", background: "none", border: "none", cursor: "pointer" }}>View all →</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
