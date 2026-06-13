import { ReactNode, useRef } from "react";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "./ui/context-menu";
import { useCanvasContext } from "./InfiniteCanvas";

interface WorldContextMenuProps {
  children: ReactNode;
  onAddBoard: (x: number, y: number) => void;
  onAddSticky: (x: number, y: number) => void;
  onAddMemory: () => void;
}

export function WorldContextMenu({ children, onAddBoard, onAddSticky, onAddMemory }: WorldContextMenuProps) {
  const { viewport, containerRef } = useCanvasContext();
  const contextPos = useRef({ x: 0, y: 0 });

  function onContextMenu(e: React.MouseEvent) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    contextPos.current = { x: (e.clientX - rect.left - viewport.panX) / viewport.zoom, y: (e.clientY - rect.top - viewport.panY) / viewport.zoom };
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div onContextMenu={onContextMenu} style={{ width: "100%", height: "100%" }}>{children}</div>
      </ContextMenuTrigger>
      <ContextMenuContent style={{ background: "rgba(10,10,20,0.95)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "6px", boxShadow: "0 12px 40px rgba(0,0,0,0.5)", backdropFilter: "blur(12px)", minWidth: 180 }}>
        <ContextMenuItem onClick={() => onAddBoard(contextPos.current.x, contextPos.current.y)} style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, color: "rgba(255,255,255,0.75)", borderRadius: 8, padding: "8px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}>Add Board here</ContextMenuItem>
        <ContextMenuItem onClick={() => onAddSticky(contextPos.current.x, contextPos.current.y)} style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, color: "rgba(255,255,255,0.75)", borderRadius: 8, padding: "8px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}>Add Sticky Note</ContextMenuItem>
        <ContextMenuSeparator style={{ background: "rgba(255,255,255,0.06)", margin: "4px 0" }} />
        <ContextMenuItem onClick={onAddMemory} style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, color: "rgba(255,255,255,0.75)", borderRadius: 8, padding: "8px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}>Save a Memory</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
