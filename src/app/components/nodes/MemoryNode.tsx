import { motion, AnimatePresence } from "motion/react";
import { Memory } from "../../../lib/memories";
import { MemoryData } from "../../../lib/worldState";
import { useCanvasContext } from "../InfiniteCanvas";
import { StickyNote } from "../StickyNote";
import { getStickyColor } from "../stickyColors";

const TYPE_ICONS: Record<string, string> = {
  article: "📄",
  tweet: "🐦",
  video: "🎬",
  pdf: "📑",
  note: "📝",
};

interface MemoryNodeProps {
  data: MemoryData;
  memory: Memory | undefined;
  onDelete: (id: string) => void;
  onClick: (memory: Memory) => void;
}

function MemoryNodeFull({ memory, onDelete, onClick }: { memory: Memory; onDelete: (id: string) => void; onClick: (m: Memory) => void }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "flex-start", justifyContent: "center" }}>
      <StickyNote memory={memory} onClick={() => onClick(memory)} onDelete={onDelete} />
    </div>
  );
}

function MemoryNodeMedium({ memory }: { memory: Memory }) {
  const col = getStickyColor(memory.color);
  return (
    <div style={{
      width: "100%",
      height: 52,
      background: `linear-gradient(135deg, ${col.base}, ${col.mid})`,
      borderRadius: 10,
      border: `1px solid ${col.edge}`,
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "0 12px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
      overflow: "hidden",
    }}>
      <span style={{ fontSize: 16, flexShrink: 0 }}>{TYPE_ICONS[memory.type] ?? "📌"}</span>
      <span style={{
        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
        fontWeight: 600,
        fontSize: 12,
        color: col.textColor,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        flex: 1,
      }}>
        {memory.title}
      </span>
    </div>
  );
}

function MemoryNodeAbstract({ memory }: { memory: Memory }) {
  const col = getStickyColor(memory.color);
  return (
    <div style={{
      width: 44,
      height: 44,
      borderRadius: "50%",
      background: `linear-gradient(135deg, ${col.base}, ${col.mid})`,
      border: `2px solid ${col.edge}`,
      boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 18,
    }}>
      {TYPE_ICONS[memory.type] ?? "📌"}
    </div>
  );
}

function MemoryPlaceholder() {
  return (
    <div style={{
      width: "100%", height: "100%",
      background: "#1e1e2e",
      borderRadius: 10,
      border: "1px dashed rgba(255,255,255,0.15)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <span style={{ color: "rgba(255,255,255,0.2)", fontSize: 12, fontFamily: "'Inter', sans-serif" }}>Loading…</span>
    </div>
  );
}

export function MemoryNode({ data, memory, onDelete, onClick }: MemoryNodeProps) {
  const { zoomLevel } = useCanvasContext();

  if (!memory) return <MemoryPlaceholder />;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={zoomLevel}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.15 }}
        style={{ width: "100%", height: "100%" }}
      >
        {zoomLevel === "abstract" && <MemoryNodeAbstract memory={memory} />}
        {zoomLevel === "medium" && <MemoryNodeMedium memory={memory} />}
        {zoomLevel === "full" && <MemoryNodeFull memory={memory} onDelete={onDelete} onClick={onClick} />}
      </motion.div>
    </AnimatePresence>
  );
}
