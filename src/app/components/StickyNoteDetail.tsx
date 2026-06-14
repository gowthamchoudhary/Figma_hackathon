import { Memory } from "../../lib/memories";
import { getStickyColor } from "./stickyColors";

interface Props {
  memory: Memory;
  onClose: () => void;
  onDelete: (id: string) => void;
}

const FONT = "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "short", year: "numeric", month: "short", day: "numeric",
  });
}

function getTypeLabel(type: string): string {
  const map: Record<string, string> = {
    article: "Article", tweet: "Tweet", video: "Video", pdf: "PDF", note: "Note",
  };
  return map[type] ?? type;
}

export function StickyNoteDetail({ memory, onClose, onDelete }: Props) {
  const col = getStickyColor(memory.color);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{
          width: "100%", maxWidth: 480,
          background: `linear-gradient(145deg, ${col.base} 0%, ${col.mid} 60%, ${col.edge} 100%)`,
          borderRadius: 6,
          boxShadow: "0 24px 80px rgba(0,0,0,0.35), 0 8px 24px rgba(0,0,0,0.2)",
          overflow: "hidden",
          position: "relative",
          animation: "noteExpand 0.22s cubic-bezier(0.34,1.56,0.64,1) both",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <style>{`@keyframes noteExpand { from { opacity:0; transform:scale(0.88) translateY(12px); } to { opacity:1; transform:scale(1) translateY(0); } }`}</style>

        {/* Paper lines */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          background: "repeating-linear-gradient(0deg, transparent, transparent 27px, rgba(0,0,0,0.04) 27px, rgba(0,0,0,0.04) 28px)",
        }} />

        {/* Header */}
        <div style={{
          padding: "20px 20px 16px",
          borderBottom: `1px solid rgba(0,0,0,0.08)`,
          position: "relative", zIndex: 1,
          display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              display: "inline-block",
              fontSize: 10, fontWeight: 700, letterSpacing: "0.07em",
              color: col.subTextColor, background: "rgba(0,0,0,0.08)",
              borderRadius: 3, padding: "2px 7px", marginBottom: 10,
              textTransform: "uppercase", fontFamily: "'Inter', sans-serif",
            }}>
              {getTypeLabel(memory.type)}
            </div>
            <h2 style={{
              margin: 0, fontSize: 18, fontWeight: 700, lineHeight: 1.4,
              color: col.textColor, fontFamily: FONT, letterSpacing: "-0.02em",
              wordBreak: "break-word",
            }}>
              {memory.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              flexShrink: 0, width: 30, height: 30,
              background: "rgba(0,0,0,0.1)", border: "none",
              borderRadius: 6, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: col.textColor, marginTop: 2,
            }}
          >
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <path d="M1.5 1.5l10 10M11.5 1.5l-10 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "16px 20px 20px", position: "relative", zIndex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
          {memory.content && (
            <div>
              <p style={{
                margin: 0, fontSize: 14, lineHeight: 1.65,
                color: col.textColor, fontFamily: "'Inter', sans-serif",
                whiteSpace: "pre-wrap", wordBreak: "break-word",
              }}>
                {memory.content}
              </p>
            </div>
          )}

          {memory.url && (
            <a
              href={memory.url} target="_blank" rel="noopener noreferrer"
              style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "10px 13px",
                background: "rgba(0,0,0,0.07)",
                borderRadius: 8,
                textDecoration: "none",
                color: col.textColor,
                fontSize: 12.5, fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
                wordBreak: "break-all",
                transition: "background 0.12s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0,0,0,0.12)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(0,0,0,0.07)")}
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style={{ flexShrink: 0 }}>
                <path d="M5 2H2a1 1 0 00-1 1v8a1 1 0 001 1h8a1 1 0 001-1V8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                <path d="M8 1h4v4M12 1L6.5 6.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {memory.source ?? memory.url}
            </a>
          )}

          {/* Meta row */}
          <div style={{
            display: "flex", gap: 16, flexWrap: "wrap",
            paddingTop: 8, borderTop: "1px solid rgba(0,0,0,0.07)",
          }}>
            {memory.source && (
              <div>
                <p style={{ margin: "0 0 2px", fontSize: 9.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: col.subTextColor, fontFamily: "'Inter', sans-serif" }}>Source</p>
                <p style={{ margin: 0, fontSize: 12.5, color: col.textColor, fontFamily: "'Inter', sans-serif" }}>{memory.source}</p>
              </div>
            )}
            <div>
              <p style={{ margin: "0 0 2px", fontSize: 9.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: col.subTextColor, fontFamily: "'Inter', sans-serif" }}>Saved</p>
              <p style={{ margin: 0, fontSize: 12.5, color: col.textColor, fontFamily: "'Inter', sans-serif" }}>{formatDate(memory.createdAt)}</p>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            {memory.url && (
              <a
                href={memory.url} target="_blank" rel="noopener noreferrer"
                style={{
                  flex: 1, padding: "10px", textAlign: "center",
                  background: "rgba(0,0,0,0.1)", borderRadius: 8,
                  fontSize: 13, fontWeight: 600, fontFamily: FONT,
                  color: col.textColor, textDecoration: "none",
                  transition: "background 0.12s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0,0,0,0.16)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(0,0,0,0.1)")}
              >
                Open →
              </a>
            )}
            <button
              onClick={() => { onDelete(memory.id); onClose(); }}
              style={{
                flex: memory.url ? "0 0 auto" : 1,
                padding: "10px 16px",
                background: "rgba(185,28,28,0.12)", border: "none",
                borderRadius: 8, cursor: "pointer",
                fontSize: 13, fontWeight: 600, fontFamily: FONT,
                color: "#B91C1C",
                transition: "background 0.12s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(185,28,28,0.2)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(185,28,28,0.12)")}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
