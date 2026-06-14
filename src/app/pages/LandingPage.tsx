import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { FeaturesSection } from "../components/FeaturesSection";
import { HowItWorksSection } from "../components/HowItWorksSection";
import { ExtensionSection } from "../components/ExtensionSection";
import { FooterSection } from "../components/FooterSection";
import { useAuth } from "../../context/AuthContext";
import lushImg from "../../imports/image.png";

const FONT = "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif";
const DOT_BG = {
  backgroundImage: "radial-gradient(circle, #C8CDD5 1.5px, transparent 1.5px)",
  backgroundSize: "30px 30px",
};

// ─── Dashboard sticky mini-cards ─────────────────────────────────────────────

interface MiniCardData {
  tag: string;
  title: string;
  sub: string;
  gradient: string;
  image?: string;
  width: number;   // actual rendered px width
  rotate: number;  // static tilt degrees
}

// Drop images into src/imports/ and add them here as:
// import xImg from "../../imports/x-card.png";  → set image: xImg
const MINI_CARDS: MiniCardData[] = [
  {
    tag: "x.com",
    title: "Think long-term",
    sub: "@naval",
    gradient: "linear-gradient(160deg, #1c1c2e 0%, #0a0a14 100%)",
    width: 108,
    rotate: -11,
  },
  {
    tag: "youtube.com",
    title: "Build a second brain",
    sub: "Tiago Forte",
    gradient: "linear-gradient(160deg, #2d1010 0%, #0e0303 100%)",
    width: 132,
    rotate: 8,
  },
  {
    tag: "instagram.com",
    title: "Morning light",
    sub: "@minimal.life",
    gradient: "linear-gradient(160deg, #f5c18a 0%, #e07840 60%, #b33a20 100%)",
    width: 98,
    rotate: 13,
  },
  {
    tag: "fs.blog",
    title: "Discovering peace",
    sub: "Blue Ridge, VA",
    gradient: "",
    image: lushImg,
    width: 120,
    rotate: -7,
  },
];

function PlatformLogo({ tag, size }: { tag: string; size: number }) {
  const s = size;
  if (tag === "x.com") return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.26 5.638L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
    </svg>
  );
  if (tag === "youtube.com") return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.54 3.55 12 3.55 12 3.55s-7.54 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14C4.46 20.45 12 20.45 12 20.45s7.54 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
    </svg>
  );
  if (tag === "instagram.com") return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
  // generic bookmark
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
    </svg>
  );
}

function MiniCard({ card }: { card: MiniCardData }) {
  const w = card.width;
  const imgH = Math.round(w * 0.60);

  return (
    <div style={{
      width: w,
      background: "#fff",
      borderRadius: 12,
      overflow: "hidden",
      boxShadow: "0 12px 32px rgba(0,0,0,0.18), 0 3px 8px rgba(0,0,0,0.10)",
      border: "1px solid rgba(0,0,0,0.06)",
      fontFamily: "Inter, sans-serif",
      transform: `rotate(${card.rotate}deg)`,
      flexShrink: 0,
    }}>
      {/* Text section */}
      <div style={{ padding: "8px 9px 7px" }}>
        {/* Platform pill with logo */}
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          background: "#1e1e1e",
          color: "#fff",
          borderRadius: 5,
          padding: "3px 7px 3px 5px",
          marginBottom: 6,
          maxWidth: "100%",
        }}>
          <PlatformLogo tag={card.tag} size={9} />
          <span style={{ fontSize: 8.5, fontWeight: 500, letterSpacing: "0.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{card.tag}</span>
        </div>
        {/* Title */}
        <div style={{
          fontSize: 10.5,
          fontWeight: 650,
          color: "#111",
          lineHeight: 1.28,
          letterSpacing: "-0.25px",
          overflow: "hidden",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical" as const,
        }}>{card.title}</div>
      </div>

      {/* Image / gradient bottom area */}
      <div style={{ height: imgH, position: "relative", overflow: "hidden" }}>
        {card.image ? (
          <img src={card.image} alt={card.title} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", display: "block" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", background: card.gradient }} />
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.5) 100%)" }} />
        <div style={{ position: "absolute", bottom: 6, left: 8, fontSize: 8, color: "rgba(255,255,255,0.85)", fontWeight: 500 }}>{card.sub}</div>
      </div>
    </div>
  );
}

// ─── Navbar ──────────────────────────────────────────────────────────────────

function Navbar({ scrolled }: { scrolled: boolean }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [hovered, setHovered] = useState(false);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        backgroundColor: scrolled ? "rgba(248,249,250,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(16px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(0,0,0,0.06)" : "1px solid transparent",
      }}
    >
      <div className="max-w-[1120px] mx-auto px-6 flex items-center justify-between" style={{ height: 64 }}>
        <a href="#" className="flex items-center gap-2.5" style={{ textDecoration: "none" }}>
          <div className="flex items-center justify-center rounded-lg" style={{ width: 30, height: 30, background: "#0D0D0D", flexShrink: 0 }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="2.8" fill="white" />
              <path d="M7 1.5v2M7 10.5v2M1.5 7h2M10.5 7h2" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </div>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 17, color: "#0D0D0D", letterSpacing: "-0.3px" }}>MemoryOS</span>
        </a>

        <nav className="hidden md:flex items-center gap-1">
          {["Features", "How It Works", "Extension", "Docs"].map((item) => (
            <a key={item} href={`#${item.toLowerCase().replace(/ /g, "-")}`}
              className="rounded-lg transition-colors"
              style={{ fontFamily: FONT, fontWeight: 500, fontSize: 14.5, color: "#4B5563", padding: "6px 14px", textDecoration: "none" }}
              onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "#0D0D0D")}
              onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "#4B5563")}
            >{item}</a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <button
              onClick={() => navigate("/app")}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              style={{ fontFamily: FONT, fontWeight: 600, fontSize: 14, color: "#fff", background: "linear-gradient(180deg, #312f37 0%, #18171c 100%)", border: "1px solid #18171c", borderRadius: 15, padding: "8px 18px", cursor: "pointer", transition: "all 0.15s ease", transform: hovered ? "translateY(-1px)" : "translateY(0)", boxShadow: hovered ? "inset 0 4px 4px rgba(255,255,255,0.18), 0 6px 20px rgba(0,0,0,0.28), 0 4px 4px rgba(180,178,189,0.2)" : "inset 0 4px 4px rgba(255,255,255,0.15), 0 2px 4px rgba(1,1,1,0.15), 0 4px 4px rgba(180,178,189,0.2)" }}
            >
              Open App →
            </button>
          ) : (
            <>
              <button onClick={() => navigate("/login")}
                style={{ fontFamily: FONT, fontWeight: 500, fontSize: 14.5, color: "#4B5563", background: "none", border: "none", cursor: "pointer", padding: "6px 4px" }}
                onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "#0D0D0D")}
                onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "#4B5563")}
              >Sign In</button>
              <button
                onClick={() => navigate("/signup")}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                style={{ fontFamily: FONT, fontWeight: 600, fontSize: 14, color: "#fff", background: "linear-gradient(180deg, #312f37 0%, #18171c 100%)", border: "1px solid #18171c", borderRadius: 15, padding: "8px 18px", cursor: "pointer", transition: "all 0.15s ease", transform: hovered ? "translateY(-1px)" : "translateY(0)", boxShadow: hovered ? "inset 0 4px 4px rgba(255,255,255,0.18), 0 6px 20px rgba(0,0,0,0.28), 0 4px 4px rgba(180,178,189,0.2)" : "inset 0 4px 4px rgba(255,255,255,0.15), 0 2px 4px rgba(1,1,1,0.15), 0 4px 4px rgba(180,178,189,0.2)", whiteSpace: "nowrap" }}
              >Get Early Access</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

// ─── Hero ────────────────────────────────────────────────────────────────────

function Hero() {
  const navigate = useNavigate();
  const [ph, setPh] = useState(false);
  const [sh, setSh] = useState(false);

  return (
    <section className="relative flex flex-col items-center" style={{ paddingTop: 148, paddingBottom: 0 }}>
      {/* ── Hero text content ── */}
      <div className="relative w-full flex flex-col items-center" style={{ zIndex: 2 }}>
        <div className="flex items-center gap-2 rounded-full mb-8"
          style={{ border: "1px solid #E5E7EB", background: "#fff", padding: "5px 14px 5px 6px", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
        >
          <span className="rounded-full" style={{ background: "#2563EB", color: "#fff", fontFamily: FONT, fontWeight: 700, fontSize: 10, letterSpacing: "0.06em", padding: "3px 9px" }}>NEW</span>
          <span style={{ fontFamily: FONT, fontWeight: 500, fontSize: 12.5, color: "#6B7280", letterSpacing: "0.04em" }}>YOUR MEMORY, ORGANIZED BY CONTEXT</span>
        </div>

        <h1 className="text-center" style={{ fontFamily: FONT, fontWeight: 800, fontSize: "clamp(44px, 6.5vw, 82px)", lineHeight: 1.04, letterSpacing: "-0.04em", color: "#0D0D0D", maxWidth: 820, margin: "0 auto 28px", padding: "0 24px" }}>
          Saving is solved.<br />
          <span style={{ color: "#2563EB" }}>Remembering</span> is broken.
        </h1>

        <p className="text-center" style={{ fontFamily: "'Inter', sans-serif", fontWeight: 400, fontSize: "clamp(15px, 1.8vw, 18px)", color: "#6B7280", lineHeight: 1.7, maxWidth: 560, margin: "0 auto 44px", padding: "0 24px" }}>
          MemoryOS remembers your tweets, videos, notes, PDFs, bookmarks and ideas, then resurfaces them exactly when you need them.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 mb-16 px-6">
          <button onClick={() => navigate("/signup")} onMouseEnter={() => setPh(true)} onMouseLeave={() => setPh(false)}
            style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, color: "#fff", background: "linear-gradient(180deg, #312f37 0%, #18171c 100%)", border: "1px solid #18171c", borderRadius: 15, padding: "13px 28px", cursor: "pointer", transition: "all 0.18s ease", transform: ph ? "translateY(-2px)" : "translateY(0)", boxShadow: ph ? "inset 0 4px 4px rgba(255,255,255,0.18), 0 12px 32px rgba(0,0,0,0.28), 0 4px 4px rgba(180,178,189,0.2)" : "inset 0 4px 4px rgba(255,255,255,0.15), 0 2px 4px rgba(1,1,1,0.15), 0 4px 4px rgba(180,178,189,0.2)", letterSpacing: "-0.15px" }}>
            Get Early Access →
          </button>
          <button onMouseEnter={() => setSh(true)} onMouseLeave={() => setSh(false)}
            style={{ fontFamily: FONT, fontWeight: 500, fontSize: 15, color: sh ? "#0D0D0D" : "#4B5563", background: sh ? "#fff" : "transparent", border: "1px solid", borderColor: sh ? "#D1D5DB" : "#E5E7EB", borderRadius: 12, padding: "13px 28px", cursor: "pointer", transition: "all 0.18s ease", display: "flex", alignItems: "center", gap: 8, boxShadow: sh ? "0 4px 12px rgba(0,0,0,0.06)" : "none" }}>
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><circle cx="7.5" cy="7.5" r="6.5" stroke="currentColor" strokeWidth="1.2" /><path d="M6 5.5l4 2-4 2V5.5z" fill="currentColor" /></svg>
            Watch Demo
          </button>
        </div>

        <ProductPreview />
      </div>
    </section>
  );
}

// ─── Product preview mock ─────────────────────────────────────────────────────

function ProductPreview() {
  return (
    <div className="w-full max-w-[1120px] mx-auto px-6 relative" style={{ marginBottom: -2 }}>

      {/* ── Mini cards stuck to the dashboard ── */}
      {/* X card — top-left corner */}
      <div className="hidden md:block" style={{ position: "absolute", top: -28, left: 14, zIndex: 10, pointerEvents: "none" }}>
        <MiniCard card={MINI_CARDS[0]} />
      </div>
      {/* YouTube card — top-right area */}
      <div className="hidden md:block" style={{ position: "absolute", top: -38, right: 55, zIndex: 10, pointerEvents: "none" }}>
        <MiniCard card={MINI_CARDS[1]} />
      </div>
      {/* Instagram card — right side, mid-way */}
      <div className="hidden md:block" style={{ position: "absolute", top: 90, right: -12, zIndex: 10, pointerEvents: "none" }}>
        <MiniCard card={MINI_CARDS[2]} />
      </div>
      {/* Lush card — left side, mid-way */}
      <div className="hidden md:block" style={{ position: "absolute", top: 70, left: -4, zIndex: 10, pointerEvents: "none" }}>
        <MiniCard card={MINI_CARDS[3]} />
      </div>
      <div className="w-full rounded-t-2xl overflow-hidden relative" style={{ background: "#111318", border: "1px solid rgba(255,255,255,0.08)", borderBottom: "none", boxShadow: "0 -4px 60px rgba(0,0,0,0.15), 0 40px 80px rgba(0,0,0,0.2)", minHeight: 400 }}>
        <div className="flex items-center gap-2 px-5" style={{ height: 44, borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}>
          <span className="rounded-full" style={{ width: 10, height: 10, background: "#FF5F57" }} />
          <span className="rounded-full" style={{ width: 10, height: 10, background: "#FEBC2E" }} />
          <span className="rounded-full" style={{ width: 10, height: 10, background: "#28C840" }} />
          <div className="flex-1 rounded-md flex items-center justify-center" style={{ background: "rgba(255,255,255,0.04)", height: 26, maxWidth: 320, margin: "0 auto" }}>
            <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, color: "rgba(255,255,255,0.25)" }}>app.memoryos.com</span>
          </div>
        </div>
        <div className="grid" style={{ gridTemplateColumns: "220px 1fr", minHeight: 360 }}>
          <div style={{ borderRight: "1px solid rgba(255,255,255,0.06)", padding: "20px 16px" }}>
            <div className="flex items-center gap-2.5 mb-6">
              <div className="rounded-lg flex items-center justify-center" style={{ width: 26, height: 26, background: "#2563EB" }}><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="2.2" fill="white" /><path d="M6 1.5v1.2M6 9.3v1.2M1.5 6h1.2M9.3 6h1.2" stroke="white" strokeWidth="1.2" strokeLinecap="round" /></svg></div>
              <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 13, color: "rgba(255,255,255,0.9)" }}>MemoryOS</span>
            </div>
            {["All Memories", "Saved Today", "Articles", "Videos", "Tweets", "PDFs", "Notes"].map((item, i) => (
              <div key={item} className="flex items-center gap-2.5 rounded-lg mb-0.5" style={{ padding: "7px 10px", background: i === 0 ? "rgba(37,99,235,0.15)" : "transparent", cursor: "pointer" }}>
                <div className="rounded" style={{ width: 5, height: 5, background: i === 0 ? "#2563EB" : "rgba(255,255,255,0.2)", borderRadius: 9 }} />
                <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 12.5, color: i === 0 ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.4)", fontWeight: i === 0 ? 600 : 400 }}>{item}</span>
                {i === 0 && <span className="ml-auto" style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, color: "#2563EB", background: "rgba(37,99,235,0.2)", borderRadius: 6, padding: "1px 6px", fontWeight: 600 }}>127</span>}
              </div>
            ))}
          </div>
          <div style={{ padding: "20px 24px" }}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, color: "rgba(255,255,255,0.9)", margin: 0 }}>All Memories</h3>
                <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 11.5, color: "rgba(255,255,255,0.3)", margin: 0 }}>127 items · updated just now</p>
              </div>
              <div className="flex gap-2">{["Grid", "List"].map((v, i) => (<button key={v} style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, color: i === 1 ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.3)", background: i === 1 ? "rgba(255,255,255,0.08)" : "transparent", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, padding: "4px 10px", cursor: "pointer" }}>{v}</button>))}</div>
            </div>
            <div className="grid gap-2.5" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
              {[{ type: "Article", title: "How compounding interest works in learning", source: "Farnam Street", color: "#DBEAFE", tc: "#1D4ED8" }, { type: "Tweet", title: '"The goal of reading is not more information, it\'s better thinking."', source: "@naval", color: "#DCFCE7", tc: "#16A34A" }, { type: "Video", title: "Building a Second Brain — Tiago Forte keynote at Google", source: "YouTube", color: "#FEF3C7", tc: "#B45309" }, { type: "PDF", title: "Thinking, Fast and Slow — key excerpts", source: "Uploaded", color: "#F3E8FF", tc: "#7C3AED" }, { type: "Note", title: "Mental models for decision-making under uncertainty", source: "Notes", color: "#FFE4E6", tc: "#BE123C" }, { type: "Article", title: "The Feynman Technique: Learn anything faster", source: "fs.blog", color: "#DBEAFE", tc: "#1D4ED8" }].map((card, i) => (
                <div key={i} className="rounded-xl" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", padding: "14px" }}>
                  <div className="flex items-center gap-1.5 mb-2.5"><span className="rounded" style={{ background: card.color + "22", color: card.tc, fontFamily: "'Inter',sans-serif", fontSize: 9.5, fontWeight: 700, padding: "2px 7px", borderRadius: 5, letterSpacing: "0.04em" }}>{card.type.toUpperCase()}</span></div>
                  <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 11.5, color: "rgba(255,255,255,0.75)", lineHeight: 1.5, margin: "0 0 6px" }}>{card.title}</p>
                  <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 10.5, color: "rgba(255,255,255,0.25)", margin: 0 }}>{card.source}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen relative" style={{ background: "#F8F9FA", fontFamily: FONT, overflowX: "hidden" }}>
      <div className="fixed inset-0 pointer-events-none" style={{ ...DOT_BG, opacity: 0.45, zIndex: 0 }} />
      <div className="relative z-10">
        <Navbar scrolled={scrolled} />
        <Hero />
        <div className="max-w-[1120px] mx-auto px-6">
          <div style={{ height: 1, background: "linear-gradient(90deg, transparent, #E5E7EB 20%, #E5E7EB 80%, transparent)" }} />
        </div>
        <FeaturesSection />
        <HowItWorksSection />
        <ExtensionSection />
        <FooterSection />
      </div>
    </div>
  );
}
