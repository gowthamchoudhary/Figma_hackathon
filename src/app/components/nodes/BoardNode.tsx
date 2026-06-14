import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BoardData, WorldObject } from "../../../lib/worldState";
import { useCanvasContext } from "../InfiniteCanvas";
import { Memory } from "../../../lib/memories";
import { MemoryNode } from "./MemoryNode";

interface BoardNodeProps {
  obj: WorldObject;
  data: BoardData;
  memoriesMap: Map<string, Memory>;
  childObjects: WorldObject[];
  onDelete: (memId: string) => void;
  onMemoryClick: (memory: Memory) => void;
  onAddMemory?: () => void;
}

function BoardFull({ obj, data, memoriesMap, childObjects, onDelete, onMemoryClick, onAddMemory }: BoardNodeProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        width: obj.width,
        height: obj.height,
        background: data.color,
        border: `2px solid ${data.borderColor}`,
        borderRadius: 20,
        position: "relative",
        boxShadow: hovered
          ? `0 20px 60px rgba(0,0,0,0.25), 0 0 0 1px ${data.borderColor}`
          : `0 8px 32px rgba(0,0,0,0.15)`,
        transition: "box-shadow 0.2s",
        overflow: "hidden",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Board header */}
      <div style={{
        padding: "14px 20px 10px",
        borderBottom: `1px solid ${data.borderColor}`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div>
          <h3 style={{
            fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
            fontWeight: 800, fontSize: 18,
            color: "#0D0D0D", margin: 0,
            letterSpacing: "-0.02em",
          }}>
            {data.title}
          </h3>
          <span style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 11, color: "rgba(0,0,0,0.4)", marginTop: 2, display: "block",
          }}>
            {childObjects.length} {childObjects.length === 1 ? "memory" : "memories"}
          </span>
        </div>
        {onAddMemory && (
          <button
            data-no-drag="true"
            onClick={(e) => { e.stopPropagation(); onAddMemory(); }}
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 600, fontSize: 11,
              color: "rgba(0,0,0,0.5)",
              background: "rgba(0,0,0,0.06)", border: "none",
              borderRadius: 8, padding: "5px 10px",
              cursor: "pointer", display: "flex", alignItems: "center", gap: 4,
              transition: "background 0.12s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0,0,0,0.1)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(0,0,0,0.06)")}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M5 1v8M1 5h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
            Add
          </button>
        )}
      </div>

      {/* Board content — child nodes in wrapped flex */}
      <div style={{
        padding: "14px 16px",
        display: "flex", flexWrap: "wrap", gap: 14,
        overflowY: "auto",
        maxHeight: obj.height - 64,
      }}>
        {childObjects.map((child) => {
          const memData = child.data as { memoryId: string };
          const memory = memoriesMap.get(memData.memoryId);
          return (
            <div key={child.id} style={{ flexShrink: 0 }}>
              <MemoryNode
                data={child.data as { memoryId: string }}
                memory={memory}
                onDelete={onDelete}
                onClick={onMemoryClick}
              />
            </div>
          );
        })}

        {childObjects.length === 0 && (
          <div style={{
            width: "100%", padding: "30px 0",
            textAlign: "center",
            fontFamily: "'Inter', sans-serif",
            fontSize: 12, color: "rgba(0,0,0,0.3)",
          }}>
            Drop memories here
          </div>
        )}
      </div>
    </div>
  );
}

function BoardMedium({ data, childCount }: { data: BoardData; childCount: number }) {
  return (
    <div style={{
      width: "100%", height: "100%",
      background: data.color,
      border: `2px solid ${data.borderColor}`,
      borderRadius: 16,
      padding: "12px 16px",
      boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
      display: "flex", flexDirection: "column", justifyContent: "space-between",
    }}>
      <h3 style={{
        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
        fontWeight: 800, fontSize: 15,
        color: "#0D0D0D", margin: 0, letterSpacing: "-0.02em",
      }}>
        {data.title}
      </h3>
      <span style={{
        fontFamily: "'Inter', sans-serif",
        fontWeight: 600, fontSize: 11,
        color: "rgba(0,0,0,0.35)",
        background: "rgba(0,0,0,0.07)",
        borderRadius: 6, padding: "2px 8px",
        alignSelf: "flex-start",
      }}>
        {childCount} memories
      </span>
    </div>
  );
}

function BoardAbstract({ data, width }: { data: BoardData; width: number }) {
  return (
    <div style={{
      width: "100%", height: "100%",
      background: `${data.color}cc`,
      border: `3px solid ${data.borderColor}`,
      borderRadius: 24,
      display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: `0 8px 40px rgba(0,0,0,0.18), inset 0 0 60px ${data.color}`,
    }}>
      <span style={{
        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
        fontWeight: 900,
        fontSize: Math.max(14, Math.min(width * 0.1, 40)),
        color: "#0D0D0D",
        letterSpacing: "-0.03em",
        opacity: 0.7,
        textAlign: "center",
        padding: "0 16px",
      }}>
        {data.title}
      </span>
    </div>
  );
}

export function BoardNode({ obj, data, memoriesMap, childObjects, onDelete, onMemoryClick, onAddMemory }: BoardNodeProps) {
  const { zoomLevel } = useCanvasContext();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={zoomLevel}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        style={{ width: "100%", height: "100%" }}
      >
        {zoomLevel === "abstract" && <BoardAbstract data={data} width={obj.width} />}
        {zoomLevel === "medium" && <BoardMedium data={data} childCount={childObjects.length} />}
        {zoomLevel === "full" && (
          <BoardFull
            obj={obj}
            data={data}
            memoriesMap={memoriesMap}
            childObjects={childObjects}
            onDelete={onDelete}
            onMemoryClick={onMemoryClick}
            onAddMemory={onAddMemory}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
