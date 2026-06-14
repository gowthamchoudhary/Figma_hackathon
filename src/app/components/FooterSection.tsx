import { useState } from "react";

const FONT = "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif";

const NAV_COLS = {
  Product: ["Features", "How It Works", "Extension", "Integrations", "Changelog"],
  Resources: ["Documentation", "API Reference", "Blog", "Community", "Status"],
  Company: ["About", "Careers", "Privacy Policy", "Terms of Service", "Contact"],
};

function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [focused, setFocused] = useState(false);

  return done ? (
    <div
      className="flex items-center gap-3 rounded-xl"
      style={{ background: "rgba(255,255,255,0.08)", padding: "13px 18px", width: "fit-content" }}
    >
      <span style={{ width: 7, height: 7, borderRadius: 9, background: "#22C55E", display: "inline-block" }} />
      <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 14, color: "rgba(255,255,255,0.7)" }}>
        You're on the list — we'll be in touch soon.
      </span>
    </div>
  ) : (
    <form
      onSubmit={(e) => { e.preventDefault(); if (email) setDone(true); }}
      className="flex gap-2.5"
      style={{ maxWidth: 420 }}
    >
      <input
        type="email"
        required
        placeholder="your@email.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          flex: 1,
          fontFamily: "'Inter',sans-serif",
          fontSize: 14,
          color: "#fff",
          background: "rgba(255,255,255,0.07)",
          border: `1px solid ${focused ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.1)"}`,
          borderRadius: 10,
          padding: "11px 16px",
          outline: "none",
          transition: "border-color 0.15s ease",
        }}
      />
      <JoinButton />
    </form>
  );
}

function JoinButton() {
  const [h, setH] = useState(false);
  return (
    <button
      type="submit"
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        fontFamily: FONT,
        fontWeight: 600,
        fontSize: 14,
        color: "#0D0D0D",
        background: h ? "#F0F0F0" : "#fff",
        border: "none",
        borderRadius: 10,
        padding: "11px 22px",
        cursor: "pointer",
        transition: "all 0.15s ease",
        whiteSpace: "nowrap",
        flexShrink: 0,
        boxShadow: h ? "0 4px 14px rgba(255,255,255,0.15)" : "none",
      }}
    >
      Join waitlist
    </button>
  );
}

export function FooterSection() {
  return (
    <footer style={{ padding: "0 24px 32px" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        {/* Dark CTA card */}
        <div
          className="relative overflow-hidden rounded-2xl"
          style={{
            background: "#0D0D0D",
            marginBottom: 16,
            padding: "64px 56px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
          }}
        >
          {/* Dot texture overlay */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.08) 1.5px, transparent 1.5px)",
              backgroundSize: "30px 30px",
            }}
          />
          {/* Subtle blue glow */}
          <div
            className="absolute pointer-events-none"
            style={{
              width: 480,
              height: 480,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%)",
              top: "50%",
              right: -80,
              transform: "translateY(-50%)",
            }}
          />

          <div className="relative" style={{ maxWidth: 560 }}>
            <div
              style={{
                fontFamily: FONT,
                fontWeight: 700,
                fontSize: 11,
                color: "rgba(255,255,255,0.35)",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                marginBottom: 16,
              }}
            >
              Early Access
            </div>
            <h2
              style={{
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: "clamp(30px, 4vw, 52px)",
                lineHeight: 1.08,
                letterSpacing: "-0.04em",
                color: "#fff",
                margin: "0 0 16px",
              }}
            >
              Stop losing the ideas<br />
              that matter most.
            </h2>
            <p
              style={{
                fontFamily: "'Inter',sans-serif",
                fontSize: 15.5,
                color: "rgba(255,255,255,0.45)",
                lineHeight: 1.65,
                margin: "0 0 36px",
              }}
            >
              Join the waitlist. We open spots weekly to beta users who want to rethink how they manage knowledge.
            </p>
            <WaitlistForm />
          </div>
        </div>

        {/* Footer nav */}
        <div
          style={{
            background: "#fff",
            border: "1px solid #E5E7EB",
            borderRadius: 20,
            padding: "40px 44px 32px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          }}
        >
          <div
            className="grid"
            style={{ gridTemplateColumns: "1.4fr 1fr 1fr 1fr", gap: 32, marginBottom: 40 }}
          >
            {/* Brand col */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div
                  className="flex items-center justify-center rounded-lg"
                  style={{ width: 28, height: 28, background: "#0D0D0D", flexShrink: 0 }}
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <circle cx="6" cy="6" r="2.2" fill="white" />
                    <path d="M6 1.5v1.2M6 9.3v1.2M1.5 6h1.2M9.3 6h1.2" stroke="white" strokeWidth="1.3" strokeLinecap="round" />
                  </svg>
                </div>
                <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, color: "#0D0D0D", letterSpacing: "-0.2px" }}>MemoryOS</span>
              </div>
              <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13.5, color: "#9CA3AF", lineHeight: 1.65, margin: "0 0 20px", maxWidth: 220 }}>
                Your knowledge, organized by context. Resurfaces exactly when you need it.
              </p>
              <div className="flex gap-3">
                {["𝕏", "GH", "in"].map((s, i) => (
                  <a
                    key={i}
                    href="#"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 30,
                      height: 30,
                      borderRadius: 8,
                      border: "1px solid #E5E7EB",
                      fontFamily: FONT,
                      fontWeight: 600,
                      fontSize: 11,
                      color: "#6B7280",
                      textDecoration: "none",
                    }}
                  >
                    {s}
                  </a>
                ))}
              </div>
            </div>

            {/* Link cols */}
            {Object.entries(NAV_COLS).map(([group, items]) => (
              <div key={group}>
                <p style={{ fontFamily: FONT, fontWeight: 700, fontSize: 12, color: "#0D0D0D", letterSpacing: "0.04em", textTransform: "uppercase", margin: "0 0 16px" }}>
                  {group}
                </p>
                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                  {items.map((item) => (
                    <li key={item}>
                      <a
                        href="#"
                        style={{ fontFamily: "'Inter',sans-serif", fontSize: 13.5, color: "#9CA3AF", textDecoration: "none" }}
                        onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "#374151")}
                        onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "#9CA3AF")}
                      >
                        {item}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-6"
            style={{ borderTop: "1px solid #F3F4F6" }}
          >
            <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 12.5, color: "#D1D5DB", margin: 0 }}>
              © 2025 MemoryOS, Inc. All rights reserved.
            </p>
            <div className="flex gap-4">
              {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((l) => (
                <a key={l} href="#" style={{ fontFamily: "'Inter',sans-serif", fontSize: 12.5, color: "#D1D5DB", textDecoration: "none" }}
                  onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "#9CA3AF")}
                  onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "#D1D5DB")}>
                  {l}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
