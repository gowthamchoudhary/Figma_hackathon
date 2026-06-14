import { useState } from "react";
import { Memory } from "../../lib/memories";
import { getStickyColor, getRotationFromId, StickyColor } from "./stickyColors";

interface Props {
  memory: Memory;
  onClick: () => void;
  onDelete: (id: string) => void;
}

function Pushpin({ color, highlight, id }: { color: string; highlight: string; id: string }) {
  const gId = `pin-${id}`;
  return (
    <svg
      width="26" height="34" viewBox="0 0 26 34" fill="none"
      style={{ filter: "drop-shadow(1px 3px 4px rgba(0,0,0,0.4))", display: "block" }}
    >
      <defs>
        <radialGradient id={gId} cx="36%" cy="30%" r="68%">
          <stop offset="0%" stopColor={highlight} />
          <stop offset="55%" stopColor={color} />
          <stop offset="100%" stopColor={color} stopOpacity="0.85" />
        </radialGradient>
      </defs>
      {/* Shadow under head */}
      <ellipse cx="14" cy="13" rx="9" ry="9" fill="rgba(0,0,0,0.18)" />
      {/* Head */}
      <circle cx="13" cy="11" r="9" fill={`url(#${gId})`} />
      {/* Specular highlight */}
      <ellipse cx="9.5" cy="7.5" rx="3.2" ry="2.1" fill="rgba(255,255,255,0.5)" transform="rotate(-25,9.5,7.5)" />
      {/* Rim shadow at bottom of head */}
      <path d="M5 16 Q13 20 21 16" stroke="rgba(0,0,0,0.15)" strokeWidth="1.5" fill="none" />
      {/* Needle */}
      <line x1="13" y1="20" x2="13" y2="32" stroke="#BDBDBD" strokeWidth="2" strokeLinecap="round" />
      <line x1="13" y1="20" x2="13" y2="28" stroke="#E0E0E0" strokeWidth="1" strokeLinecap="round" />
      {/* Tip */}
      <ellipse cx="13" cy="32.5" rx="1.5" ry="1" fill="#757575" />
    </svg>
  );
}

function getTypeLabel(type: string): string {
  const map: Record<string, string> = {
    article: "Article", tweet: "Tweet", video: "Video", pdf: "PDF", note: "Note",
  };
  return map[type] ?? type;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function StickyNote({ memory, onClick, onDelete }: Props) {
  const [hovered, setHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const col: StickyColor = getStickyColor(memory.color);
  const rotation = getRotationFromId(memory.id);

  return (
    <div
      style={{
        position: "relative",
        display: "inline-block",
        // Extra space at top for pushpin overhang
        paddingTop: 14,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setMenuOpen(false); }}
    >
      {/* Pushpin — sits above the note, centered */}
      <div style={{
        position: "absolute",
        top: 0,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 3,
        pointerEvents: "none",
      }}>
        <Pushpin color={col.pinFill} highlight={col.pinHighlight} id={memory.id} />
      </div>

      {/* The note itself */}
      <div
        onClick={onClick}
        style={{
          width: 180,
          minHeight: 185,
          cursor: "pointer",
          borderRadius: 3,
          position: "relative",
          transform: `rotate(${hovered ? rotation * 0.5 : rotation}deg) translateY(${hovered ? -6 : 0}px)`,
          transition: "transform 0.2s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.2s ease",
          background: `linear-gradient(145deg, ${col.base} 0%, ${col.mid} 55%, ${col.edge} 100%)`,
          boxShadow: hovered
            ? `3px 8px 28px rgba(0,0,0,0.28), 1px 2px 6px rgba(0,0,0,0.14), inset 0 1px 0 rgba(255,255,255,0.6)`
            : `3px 5px 16px rgba(0,0,0,0.2), 1px 1px 4px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.5)`,
          // Paper fold effect on bottom-right
          overflow: "hidden",
        }}
      >
        {/* Subtle paper texture overlay */}
        <div style={{
          position: "absolute", inset: 0, borderRadius: 3, pointerEvents: "none",
          background: "repeating-linear-gradient(0deg, transparent, transparent 23px, rgba(0,0,0,0.025) 23px, rgba(0,0,0,0.025) 24px)",
          zIndex: 1,
        }} />

        {/* Fold shadow at bottom-right corner */}
        <div style={{
          position: "absolute", bottom: 0, right: 0, width: 28, height: 28,
          background: "linear-gradient(225deg, rgba(0,0,0,0.08) 0%, transparent 70%)",
          borderRadius: "0 0 3px 0",
          zIndex: 2, pointerEvents: "none",
        }} />

        {/* Content */}
        <div style={{ padding: "14px 13px 13px", position: "relative", zIndex: 2 }}>
          {/* Type badge */}
          <div style={{
            display: "inline-block",
            fontSize: 9.5, fontWeight: 700, letterSpacing: "0.06em",
            color: col.subTextColor,
            background: `rgba(0,0,0,0.07)`,
            borderRadius: 3,
            padding: "2px 6px",
            marginBottom: 8,
            textTransform: "uppercase",
            fontFamily: "'Inter', sans-serif",
          }}>
            {getTypeLabel(memory.type)}
          </div>

          {/* Title */}
          <p style={{
            margin: "0 0 10px",
            fontSize: 13,
            fontWeight: 600,
            lineHeight: 1.45,
            color: col.textColor,
            fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
            display: "-webkit-box",
            WebkitLineClamp: 4,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            wordBreak: "break-word",
          }}>
            {memory.title}
          </p>

          {/* Footer */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            marginTop: "auto",
          }}>
            <span style={{
              fontSize: 10, color: col.subTextColor, opacity: 0.75,
              fontFamily: "'Inter', sans-serif",
              maxWidth: 100, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>
              {memory.source ?? formatDate(memory.createdAt)}
            </span>
            <span style={{ fontSize: 10, color: col.subTextColor, opacity: 0.6, fontFamily: "'Inter', sans-serif" }}>
              {formatDate(memory.createdAt)}
            </span>
          </div>
        </div>

        {/* 3-dot menu button */}
        {hovered && (
          <button
            onClick={(e) => { e.stopPropagation(); setMenuOpen(o => !o); }}
            style={{
              position: "absolute", top: 6, right: 6,
              background: "rgba(0,0,0,0.1)", border: "none",
              borderRadius: 4, width: 22, height: 22,
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              zIndex: 4,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <circle cx="6" cy="2" r="1.2" fill={col.textColor} />
              <circle cx="6" cy="6" r="1.2" fill={col.textColor} />
              <circle cx="6" cy="10" r="1.2" fill={col.textColor} />
            </svg>
          </button>
        )}

        {menuOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "absolute", top: 30, right: 6,
              background: "#fff",
              border: "1px solid rgba(0,0,0,0.1)",
              borderRadius: 8,
              boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
              overflow: "hidden",
              zIndex: 10, minWidth: 120,
            }}
          >
            {memory.url && (
              <a
                href={memory.url} target="_blank" rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                style={{
                  display: "block", padding: "9px 13px",
                  fontSize: 12.5, fontFamily: "'Inter', sans-serif",
                  color: "#374151", textDecoration: "none",
                  borderBottom: "1px solid #F3F4F6",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#F9FAFB")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                Open link ↗
              </a>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(memory.id); }}
              style={{
                display: "block", width: "100%", padding: "9px 13px", textAlign: "left",
                fontSize: 12.5, fontFamily: "'Inter', sans-serif",
                color: "#DC2626", background: "none", border: "none", cursor: "pointer",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#FEF2F2")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
