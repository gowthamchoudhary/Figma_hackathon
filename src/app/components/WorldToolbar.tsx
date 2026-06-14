import { useState } from "react";
import { useCanvasContext } from "./InfiniteCanvas";
import { WorldObject } from "../../lib/worldState";

interface WorldToolbarProps {
  objects: WorldObject[];
  onAddMemory: () => void;
  onAddBoard: () => void;
  onAddSticky: () => void;
  locked?: boolean;
  onToggleLock?: () => void;
  user?: { name: string; email: string };
  onSignOut?: () => void;
}

function ToolBtn({ active, title, onClick, children, danger }: {
  active?: boolean; title: string; onClick: () => void; children: React.ReactNode; danger?: boolean;
}) {
  const [hov, setHov] = useState(false);
  return (
    <button
      title={title}
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: 40, height: 40,
        background: active
          ? "rgba(99,102,241,0.25)"
          : hov ? "rgba(255,255,255,0.1)" : "transparent",
        border: active ? "1px solid rgba(99,102,241,0.45)" : "1px solid transparent",
        borderRadius: 10,
        color: danger ? (hov ? "#F87171" : "rgba(255,255,255,0.4)") : active ? "#A5B4FC" : "rgba(255,255,255,0.55)",
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", transition: "all 0.12s",
      }}
    >
      {children}
    </button>
  );
}

const Divider = () => (
  <div style={{ width: 24, height: 1, background: "rgba(255,255,255,0.08)", margin: "2px 8px" }} />
);

export function WorldToolbar({ objects, onAddMemory, onAddBoard, onAddSticky, locked, onToggleLock, user, onSignOut }: WorldToolbarProps) {
  const { fitAll } = useCanvasContext();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div style={{
      position: "fixed",
      left: 16, top: "50%", transform: "translateY(-50%)",
      zIndex: 100,
      display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
      background: "rgba(10,10,20,0.9)",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: 16, padding: "10px 6px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      backdropFilter: "blur(12px)",
    }}>
      {/* Logo */}
      <div style={{ width: 28, height: 28, background: "linear-gradient(135deg, #6366F1, #8B5CF6)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 6, flexShrink: 0 }}>
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <circle cx="6.5" cy="6.5" r="2.4" fill="white"/>
          <path d="M6.5 1.2v1.3M6.5 10.5v1.3M1.2 6.5h1.3M10.5 6.5h1.3" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
      </div>

      <Divider />

      <ToolBtn title="Add Board" onClick={onAddBoard}>
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
          <rect x="1" y="1" width="13" height="13" rx="3" stroke="currentColor" strokeWidth="1.3"/>
          <path d="M7.5 4.5v6M4.5 7.5h6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
        </svg>
      </ToolBtn>

      <ToolBtn title="Add Sticky Note" onClick={onAddSticky}>
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
          <path d="M2 2h11v9l-3 3H2V2z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
          <path d="M10 11v3l3-3h-3z" fill="currentColor" opacity=".5"/>
          <path d="M4.5 5.5h6M4.5 7.5h4" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
        </svg>
      </ToolBtn>

      <ToolBtn title="Save Memory" onClick={onAddMemory}>
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
          <circle cx="7.5" cy="7.5" r="6" stroke="currentColor" strokeWidth="1.3"/>
          <path d="M7.5 4.5v6M4.5 7.5h6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
        </svg>
      </ToolBtn>

      <Divider />

      <ToolBtn title="Fit all objects" onClick={() => fitAll(objects)}>
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
          <path d="M1.5 5.5V2h3.5M9.5 2H13v3.5M13 9.5V13h-3.5M5.5 13H2v-3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </ToolBtn>

      {/* Lock/Unlock toggle */}
      {onToggleLock && (
        <>
          <Divider />
          <ToolBtn title={locked ? "Enable Move Mode" : "Lock Canvas"} active={!locked} onClick={onToggleLock}>
            {locked ? (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="2" y="6.5" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
                <path d="M4 6.5V5a3 3 0 016 0v1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="2" y="6.5" width="10" height="7" rx="1.5" stroke="#A5B4FC" strokeWidth="1.2"/>
                <path d="M4 6.5V5a3 3 0 016 0" stroke="#A5B4FC" strokeWidth="1.2" strokeLinecap="round"/>
                <circle cx="7" cy="10" r="1.2" fill="#A5B4FC"/>
              </svg>
            )}
          </ToolBtn>
        </>
      )}

      {user && (
        <>
          <Divider />
          <div style={{ position: "relative" }}>
            <button onClick={() => setMenuOpen((o) => !o)} title={user.name} style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg, #6366F1, #8B5CF6)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: 11, color: "#fff" }}>
              {user.name[0]?.toUpperCase() ?? "U"}
            </button>
            {menuOpen && (
              <div style={{ position: "absolute", left: "calc(100% + 10px)", bottom: 0, background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, overflow: "hidden", boxShadow: "0 8px 24px rgba(0,0,0,0.4)", minWidth: 160, zIndex: 200 }}>
                <div style={{ padding: "10px 14px 8px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 12.5, fontWeight: 600, color: "rgba(255,255,255,0.8)", margin: 0 }}>{user.name}</p>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 10.5, color: "rgba(255,255,255,0.3)", margin: 0 }}>{user.email}</p>
                </div>
                <button onClick={() => { setMenuOpen(false); onSignOut?.(); }} style={{ width: "100%", textAlign: "left", padding: "9px 14px", fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: 13, color: "#F87171", background: "none", border: "none", cursor: "pointer" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(248,113,113,0.08)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
