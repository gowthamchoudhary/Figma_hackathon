import { useState } from "react";
import { Memory } from "../../lib/memories";
import { StickyNote } from "./StickyNote";
import { StickyNoteDetail } from "./StickyNoteDetail";

interface Props {
  memories: Memory[];
  loading: boolean;
  onDelete: (id: string) => void;
  onAdd: () => void;
}

const FONT = "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif";

function SkeletonNote({ rotation }: { rotation: number }) {
  return (
    <div style={{
      width: 180, minHeight: 185,
      borderRadius: 3,
      transform: `rotate(${rotation}deg)`,
      background: "linear-gradient(145deg, #FFF9C4 0%, #FFF176 100%)",
      boxShadow: "3px 5px 16px rgba(0,0,0,0.18)",
      opacity: 0.5,
      animation: "skPulse 1.4s ease-in-out infinite alternate",
      marginTop: 14,
    }} />
  );
}

export function CorkBoardView({ memories, loading, onDelete, onAdd }: Props) {
  const [selected, setSelected] = useState<Memory | null>(null);

  return (
    <div style={{
      flex: 1, display: "flex", flexDirection: "column",
      minHeight: 0, position: "relative",
    }}>
      <style>{`
        @keyframes skPulse { from { opacity: 0.35; } to { opacity: 0.6; } }
        @keyframes boardFadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>

      {/* Corkboard surface */}
      <div style={{
        flex: 1,
        overflowY: "auto",
        padding: "32px 36px 48px",
        animation: "boardFadeIn 0.3s ease",
        // Dot-grid canvas (Miro / FigJam aesthetic)
        backgroundColor: "#F7F7F5",
        backgroundImage: `radial-gradient(circle, rgba(0,0,0,0.08) 1px, transparent 1px)`,
        backgroundSize: "24px 24px",
      }}>
        {/* Board header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
          <div>
            <h2 style={{
              margin: 0, fontFamily: FONT, fontWeight: 800,
              fontSize: 22, letterSpacing: "-0.02em",
              color: "#1A1A1A",
            }}>
              My Board
            </h2>
            <p style={{
              margin: "3px 0 0", fontSize: 12.5,
              color: "#9CA3AF",
              fontFamily: "'Inter', sans-serif",
            }}>
              {loading ? "Loading…" : `${memories.length} ${memories.length === 1 ? "memory" : "memories"} pinned`}
            </p>
          </div>
          <button
            onClick={onAdd}
            style={{
              display: "flex", alignItems: "center", gap: 7,
              padding: "9px 18px",
              background: "#1A1A1A",
              border: "none", borderRadius: 10,
              cursor: "pointer",
              fontSize: 13, fontWeight: 700, fontFamily: FONT,
              color: "#fff",
              boxShadow: "0 2px 8px rgba(0,0,0,0.14)",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#333"; e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 18px rgba(0,0,0,0.22)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "#1A1A1A"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.14)"; }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M6 1v10M1 6h10" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Pin a memory
          </button>
        </div>

        {/* Notes grid */}
        {loading ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "24px 28px" }}>
            {[1.2, -2.1, 0.8, -1.5, 2.3, -0.6].map((r, i) => (
              <SkeletonNote key={i} rotation={r} />
            ))}
          </div>
        ) : memories.length === 0 ? (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", paddingTop: 80, paddingBottom: 80,
            textAlign: "center",
          }}>
            {/* Empty corkboard illustration */}
            <div style={{
              width: 180, height: 180, position: "relative", marginBottom: 28,
            }}>
              {/* Faded ghost note */}
              {[
                { top: 10, left: 0, rot: -8, opacity: 0.2, color: "#FFF9C4" },
                { top: 0, left: 48, rot: 4, opacity: 0.25, color: "#BBDEFB" },
                { top: 15, left: 96, rot: -3, opacity: 0.2, color: "#F8BBD9" },
              ].map((n, i) => (
                <div key={i} style={{
                  position: "absolute", top: n.top, left: n.left,
                  width: 70, height: 75,
                  background: n.color,
                  borderRadius: 2,
                  transform: `rotate(${n.rot}deg)`,
                  opacity: n.opacity,
                  boxShadow: "2px 3px 8px rgba(0,0,0,0.15)",
                }} />
              ))}
            </div>
            <p style={{
              margin: "0 0 6px", fontSize: 18, fontWeight: 700,
              color: "#374151", fontFamily: FONT,
            }}>
              Your board is empty
            </p>
            <p style={{
              margin: "0 0 24px", fontSize: 13.5,
              color: "#9CA3AF", fontFamily: "'Inter', sans-serif",
            }}>
              Pin your first memory as a sticky note
            </p>
            <button
              onClick={onAdd}
              style={{
                padding: "11px 24px",
                background: "#1A1A1A",
                border: "none", borderRadius: 10,
                cursor: "pointer",
                fontSize: 13.5, fontWeight: 700, fontFamily: FONT,
                color: "#fff",
                boxShadow: "0 3px 12px rgba(0,0,0,0.14)",
              }}
            >
              Pin a memory →
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "24px 28px", alignItems: "flex-start" }}>
            {memories.map((m) => (
              <StickyNote
                key={m.id}
                memory={m}
                onClick={() => setSelected(m)}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>

      {selected && (
        <StickyNoteDetail
          memory={selected}
          onClose={() => setSelected(null)}
          onDelete={(id) => { onDelete(id); setSelected(null); }}
        />
      )}
    </div>
  );
}
