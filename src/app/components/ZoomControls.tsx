import { useState } from "react";
import { useCanvasContext } from "./InfiniteCanvas";
import { getZoomLevel } from "../../lib/worldState";

const ZOOM_LEVEL_LABELS: Record<string, string> = {
  full: "Detail View",
  medium: "Overview",
  abstract: "World View",
};

export function ZoomControls() {
  const { viewport, setZoom } = useCanvasContext();
  const pct = Math.round(viewport.zoom * 100);
  const [hovReset, setHovReset] = useState(false);
  const zoomLevel = getZoomLevel(viewport.zoom);
  const levelLabel = ZOOM_LEVEL_LABELS[zoomLevel];

  const btnStyle = (hov: boolean): React.CSSProperties => ({
    width: 32, height: 32,
    background: hov ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 8,
    color: "rgba(255,255,255,0.7)",
    display: "flex", alignItems: "center", justifyContent: "center",
    cursor: "pointer",
    transition: "background 0.12s",
    fontFamily: "'Inter', sans-serif",
    fontWeight: 600,
    fontSize: 16,
  });

  return (
    <div style={{
      position: "fixed",
      bottom: 220,
      right: 20,
      display: "flex",
      flexDirection: "column",
      gap: 4,
      zIndex: 100,
      alignItems: "center",
    }}>
      <div style={{
        fontSize: 9,
        fontFamily: "'Inter', sans-serif",
        fontWeight: 600,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color: "rgba(255,255,255,0.2)",
        marginBottom: 2,
        whiteSpace: "nowrap",
      }}>
        {levelLabel}
      </div>
      <HovButton onClick={() => setZoom(viewport.zoom * 1.25)} title="Zoom in (+)">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
      </HovButton>

      <button
        onMouseEnter={() => setHovReset(true)}
        onMouseLeave={() => setHovReset(false)}
        onClick={() => setZoom(1.0)}
        title="Reset zoom (0)"
        style={{
          ...btnStyle(hovReset),
          fontSize: 10, letterSpacing: "-0.01em",
          minWidth: 40, width: "auto", padding: "0 6px",
        }}
      >
        {pct}%
      </button>

      <HovButton onClick={() => setZoom(viewport.zoom * 0.8)} title="Zoom out (-)">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M2 7h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
      </HovButton>
    </div>
  );
}

function HovButton({ onClick, title, children }: { onClick: () => void; title?: string; children: React.ReactNode }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      title={title}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: 32, height: 32,
        background: hov ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 8,
        color: "rgba(255,255,255,0.7)",
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer",
        transition: "background 0.12s",
      }}
    >
      {children}
    </button>
  );
}
