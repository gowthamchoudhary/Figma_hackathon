import { ReactNode, useRef } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./ui/context-menu";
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
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;
    contextPos.current = {
      x: (screenX - viewport.panX) / viewport.zoom,
      y: (screenY - viewport.panY) / viewport.zoom,
    };
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div onContextMenu={onContextMenu} style={{ width: "100%", height: "100%" }}>
          {children}
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent
        style={{
          background: "rgba(10,10,20,0.95)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 12,
          padding: "6px",
          boxShadow: "0 12px 40px rgba(0,0,0,0.5)",
          backdropFilter: "blur(12px)",
          minWidth: 180,
        }}
      >
        <ContextMenuItem
          onClick={() => onAddBoard(contextPos.current.x, contextPos.current.y)}
          style={{
            fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500,
            color: "rgba(255,255,255,0.75)",
            borderRadius: 8, padding: "8px 12px",
            cursor: "pointer", display: "flex", alignItems: "center", gap: 10,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <rect x="1" y="1" width="12" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.2"/>
            <path d="M7 4v6M4 7h6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
          Add Board here
        </ContextMenuItem>

        <ContextMenuItem
          onClick={() => onAddSticky(contextPos.current.x, contextPos.current.y)}
          style={{
            fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500,
            color: "rgba(255,255,255,0.75)",
            borderRadius: 8, padding: "8px 12px",
            cursor: "pointer", display: "flex", alignItems: "center", gap: 10,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M1.5 1.5h11v8.5l-3 3H1.5V1.5z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
            <path d="M9.5 10v3l3-3h-3z" fill="currentColor" opacity=".5"/>
          </svg>
          Add Sticky Note here
        </ContextMenuItem>

        <ContextMenuSeparator style={{ background: "rgba(255,255,255,0.06)", margin: "4px 0" }} />

        <ContextMenuItem
          onClick={onAddMemory}
          style={{
            fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500,
            color: "rgba(255,255,255,0.75)",
            borderRadius: 8, padding: "8px 12px",
            cursor: "pointer", display: "flex", alignItems: "center", gap: 10,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2"/>
            <path d="M7 4.5v5M4.5 7h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
          Save a Memory
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
