import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { StickyData } from "../../../lib/worldState";
import { useCanvasContext } from "../InfiniteCanvas";
import { getStickyColor } from "../stickyColors";

interface StickyNoteNodeProps {
  data: StickyData;
  onDelete?: () => void;
}

function StickyFull({ data, onDelete }: { data: StickyData; onDelete?: () => void }) {
  const col = getStickyColor(data.color);
  const [hovered, setHovered] = useState(false);

  return (
    <div
      data-no-drag="true"
      style={{
        width: "100%",
        height: "100%",
        background: `linear-gradient(145deg, ${col.base} 0%, ${col.mid} 60%, ${col.edge} 100%)`,
        borderRadius: 4,
        padding: 14,
        position: "relative",
        boxShadow: hovered
          ? "3px 8px 28px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.6)"
          : "3px 5px 16px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.5)",
        transition: "box-shadow 0.2s",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Line texture */}
      <div style={{
        position: "absolute", inset: 0, borderRadius: 4, pointerEvents: "none",
        background: "repeating-linear-gradient(0deg, transparent, transparent 23px, rgba(0,0,0,0.025) 23px, rgba(0,0,0,0.025) 24px)",
      }} />

      {/* Fold corner */}
      <div style={{
        position: "absolute", bottom: 0, right: 0, width: 26, height: 26,
        background: "linear-gradient(225deg, rgba(0,0,0,0.08) 0%, transparent 70%)",
        borderRadius: "0 0 4px 0",
        pointerEvents: "none",
      }} />

      <p style={{
        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
        fontWeight: 700, fontSize: 12.5,
        color: col.textColor, margin: "0 0 6px",
        lineHeight: 1.35,
        position: "relative", zIndex: 1,
      }}>
        {data.title}
      </p>
      <p style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: 11.5, lineHeight: 1.55,
        color: col.textColor, opacity: 0.8, margin: 0,
        position: "relative", zIndex: 1,
        display: "-webkit-box",
        WebkitLineClamp: 5,
        WebkitBoxOrient: "vertical",
        overflow: "hidden",
      }}>
        {data.content}
      </p>

      {hovered && onDelete && (
        <button
          data-no-drag="true"
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          style={{
            position: "absolute", top: 6, right: 6,
            background: "rgba(0,0,0,0.1)", border: "none",
            borderRadius: 4, width: 22, height: 22,
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 4,
          }}
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M1 1l8 8M9 1L1 9" stroke={col.textColor} strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      )}
    </div>
  );
}

function StickyMedium({ data }: { data: StickyData }) {
  const col = getStickyColor(data.color);
  return (
    <div style={{
      width: "100%", height: 52,
      background: `linear-gradient(135deg, ${col.base}, ${col.mid})`,
      borderRadius: 8,
      border: `1px solid ${col.edge}`,
      display: "flex", alignItems: "center",
      padding: "0 12px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
      overflow: "hidden",
    }}>
      <span style={{ fontSize: 14, flexShrink: 0, marginRight: 8 }}>📌</span>
      <span style={{
        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
        fontWeight: 600, fontSize: 12,
        color: col.textColor,
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
      }}>
        {data.title}
      </span>
    </div>
  );
}

function StickyAbstract({ data }: { data: StickyData }) {
  const col = getStickyColor(data.color);
  return (
    <div style={{
      width: 44, height: 44, borderRadius: 8,
      background: `linear-gradient(135deg, ${col.base}, ${col.edge})`,
      border: `2px solid ${col.edge}`,
      boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
    }} />
  );
}

export function StickyNoteNode({ data, onDelete }: StickyNoteNodeProps) {
  const { zoomLevel } = useCanvasContext();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={zoomLevel}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        style={{ width: "100%", height: "100%" }}
      >
        {zoomLevel === "abstract" && <StickyAbstract data={data} />}
        {zoomLevel === "medium" && <StickyMedium data={data} />}
        {zoomLevel === "full" && <StickyFull data={data} onDelete={onDelete} />}
      </motion.div>
    </AnimatePresence>
  );
}
