import { useState } from "react";
import { Memory } from "../../lib/memories";

const FONT = "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif";

const TYPE_CONFIG: Record<string, { bg: string; color: string; label: string }> = {
  article: { bg: "#DBEAFE22", color: "#1D4ED8", label: "ARTICLE" },
  tweet:   { bg: "#DCFCE722", color: "#16A34A", label: "TWEET" },
  video:   { bg: "#FEF3C722", color: "#B45309", label: "VIDEO" },
  pdf:     { bg: "#F3E8FF22", color: "#7C3AED", label: "PDF" },
  note:    { bg: "#FFE4E622", color: "#BE123C", label: "NOTE" },
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

interface Props {
  memory: Memory;
  onDelete: (id: string) => void;
  view: "grid" | "list";
}

export function MemoryCard({ memory, onDelete, view }: Props) {
  const [hovered, setHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const cfg = TYPE_CONFIG[memory.type] ?? TYPE_CONFIG.article;

  if (view === "list") {
    return (
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => { setHovered(false); setMenuOpen(false); }}
        style={{
          background: "#fff",
          border: `1px solid ${hovered ? "#D1D5DB" : "#E5E7EB"}`,
          borderRadius: 12,
          padding: "14px 18px",
          display: "flex",
          alignItems: "center",
          gap: 14,
          transition: "all 0.15s ease",
          boxShadow: hovered ? "0 2px 12px rgba(0,0,0,0.06)" : "none",
          cursor: "default",
          position: "relative",
        }}
      >
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 9.5, color: cfg.color, background: cfg.bg, borderRadius: 5, padding: "3px 8px", letterSpacing: "0.05em", flexShrink: 0 }}>{cfg.label}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13.5, color: "#111827", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{memory.title}</p>
        </div>
        <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "#9CA3AF", flexShrink: 0 }}>{memory.source ?? "—"}</span>
        <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "#9CA3AF", flexShrink: 0 }}>{timeAgo(memory.createdAt)}</span>
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#9CA3AF", padding: "4px", borderRadius: 6, display: "flex", alignItems: "center" }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="3" r="1.2" fill="currentColor"/><circle cx="7" cy="7" r="1.2" fill="currentColor"/><circle cx="7" cy="11" r="1.2" fill="currentColor"/></svg>
          </button>
          {menuOpen && (
            <div style={{ position: "absolute", right: 0, top: "100%", marginTop: 4, background: "#fff", border: "1px solid #E5E7EB", borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.08)", zIndex: 10, minWidth: 130, overflow: "hidden" }}>
              {memory.url && <a href={memory.url} target="_blank" rel="noreferrer" style={{ display: "block", padding: "9px 14px", fontFamily: FONT, fontWeight: 500, fontSize: 13, color: "#374151", textDecoration: "none" }}>Open source ↗</a>}
              <button onClick={() => onDelete(memory.id)} style={{ display: "block", width: "100%", textAlign: "left", padding: "9px 14px", fontFamily: FONT, fontWeight: 500, fontSize: 13, color: "#DC2626", background: "none", border: "none", cursor: "pointer" }}>Delete</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setMenuOpen(false); }}
      style={{
        background: "#fff",
        border: `1px solid ${hovered ? "#D1D5DB" : "#E5E7EB"}`,
        borderRadius: 14,
        padding: "18px",
        display: "flex",
        flexDirection: "column",
        transition: "all 0.18s ease",
        boxShadow: hovered ? "0 6px 24px rgba(0,0,0,0.08)" : "0 1px 3px rgba(0,0,0,0.04)",
        transform: hovered ? "translateY(-2px)" : "translateY(0)",
        cursor: "default",
        position: "relative",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 9.5, color: cfg.color, background: cfg.bg, borderRadius: 5, padding: "3px 8px", letterSpacing: "0.05em" }}>{cfg.label}</span>
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#D1D5DB", padding: "2px 4px", borderRadius: 5, display: "flex", alignItems: "center", transition: "color 0.1s" }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "#6B7280")}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "#D1D5DB")}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="3" r="1.2" fill="currentColor"/><circle cx="7" cy="7" r="1.2" fill="currentColor"/><circle cx="7" cy="11" r="1.2" fill="currentColor"/></svg>
          </button>
          {menuOpen && (
            <div style={{ position: "absolute", right: 0, top: "100%", marginTop: 4, background: "#fff", border: "1px solid #E5E7EB", borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.1)", zIndex: 10, minWidth: 140, overflow: "hidden" }}>
              {memory.url && <a href={memory.url} target="_blank" rel="noreferrer" style={{ display: "block", padding: "9px 14px", fontFamily: FONT, fontWeight: 500, fontSize: 13, color: "#374151", textDecoration: "none" }}>Open source ↗</a>}
              <button onClick={() => onDelete(memory.id)} style={{ display: "block", width: "100%", textAlign: "left", padding: "9px 14px", fontFamily: FONT, fontWeight: 500, fontSize: 13, color: "#DC2626", background: "none", border: "none", cursor: "pointer" }}>Delete</button>
            </div>
          )}
        </div>
      </div>
      <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13.5, color: "#111827", lineHeight: 1.55, margin: "0 0 auto", flex: 1 }}>{memory.title}</p>
      {memory.content && (
        <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "#6B7280", lineHeight: 1.5, margin: "10px 0 0", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{memory.content}</p>
      )}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14, paddingTop: 12, borderTop: "1px solid #F3F4F6" }}>
        <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 11.5, color: "#9CA3AF" }}>{memory.source ?? "—"}</span>
        <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 11.5, color: "#9CA3AF" }}>{timeAgo(memory.createdAt)}</span>
      </div>
    </div>
  );
}
