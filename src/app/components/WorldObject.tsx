import { useRef, useState, ReactNode } from "react";
import { motion } from "motion/react";
import { WorldObject as WorldObjectType } from "../../lib/worldState";
import { useCanvasContext } from "./InfiniteCanvas";

interface WorldObjectProps {
  obj: WorldObjectType;
  children: ReactNode;
  dragHandle?: boolean;
  locked?: boolean;
  onAttemptDrag?: () => void;
}

export function WorldObject({ obj, children, dragHandle = true, locked = false, onAttemptDrag }: WorldObjectProps) {
  const { viewport, updateObjectPosition, setSelectedId, selectedId } = useCanvasContext();
  const isDragging = useRef(false);
  const dragStart = useRef({ mouseX: 0, mouseY: 0, objX: 0, objY: 0 });
  const hasMoved = useRef(false);
  const [dragging, setDragging] = useState(false);
  const isSelected = selectedId === obj.id;

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    // Don't start drag on interactive elements or no-drag zones
    if (
      target.tagName === "BUTTON" || target.tagName === "A" ||
      target.tagName === "INPUT" || target.tagName === "TEXTAREA" ||
      target.closest("[data-no-drag]")
    ) return;

    e.stopPropagation();
    setSelectedId(obj.id);

    if (locked) { onAttemptDrag?.(); return; }

    isDragging.current = true;
    hasMoved.current = false;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStart.current = { mouseX: e.clientX, mouseY: e.clientY, objX: obj.x, objY: obj.y };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging.current) return;
    const dx = (e.clientX - dragStart.current.mouseX) / viewport.zoom;
    const dy = (e.clientY - dragStart.current.mouseY) / viewport.zoom;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) hasMoved.current = true;
    updateObjectPosition(obj.id, dragStart.current.objX + dx, dragStart.current.objY + dy);
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    isDragging.current = false;
    setDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      onPointerDown={dragHandle ? onPointerDown : undefined}
      onPointerMove={dragHandle ? onPointerMove : undefined}
      onPointerUp={dragHandle ? onPointerUp : undefined}
      style={{
        position: "absolute",
        left: obj.x, top: obj.y,
        width: obj.width, height: obj.height,
        zIndex: dragging ? 9999 : (isSelected ? obj.zIndex + 50 : obj.zIndex),
        cursor: locked ? "default" : (dragging ? "grabbing" : "grab"),
        filter: dragging ? "drop-shadow(0 12px 32px rgba(0,0,0,0.18))" : "none",
        transition: dragging ? "none" : "filter 0.15s",
      }}
    >
      {children}
    </motion.div>
  );
}
