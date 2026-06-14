import { createContext, useContext, useRef, useState, useEffect, useCallback, ReactNode } from "react";
import { CanvasViewport, WorldObject, ZoomLevel, getZoomLevel } from "../../lib/worldState";

interface CanvasContextValue {
  viewport: CanvasViewport;
  zoomLevel: ZoomLevel;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  updateObjectPosition: (id: string, x: number, y: number) => void;
  addObject: (obj: WorldObject) => void;
  removeObject: (id: string) => void;
  flyTo: (wx: number, wy: number, targetZoom?: number) => void;
  fitAll: (objects: WorldObject[]) => void;
  setZoom: (zoom: number) => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
  locked: boolean;
}

const CanvasContext = createContext<CanvasContextValue | null>(null);

export function useCanvasContext() {
  const ctx = useContext(CanvasContext);
  if (!ctx) throw new Error("useCanvasContext must be used inside InfiniteCanvas");
  return ctx;
}

const MIN_ZOOM = 0.08;
const MAX_ZOOM = 3.0;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

interface InfiniteCanvasProps {
  objects: WorldObject[];
  onObjectsChange: (objects: WorldObject[]) => void;
  initialViewport?: CanvasViewport;
  targetViewport?: CanvasViewport | null;
  locked?: boolean;
  onAttemptDragWhileLocked?: () => void;
  theme?: "light" | "dark";
  onViewportChange?: (vp: CanvasViewport) => void;
  children: ReactNode;
  chrome?: ReactNode;
}

export function InfiniteCanvas({
  objects, onObjectsChange, initialViewport,
  targetViewport, locked = false,
  onAttemptDragWhileLocked, theme = "dark",
  onViewportChange, children, chrome,
}: InfiniteCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewportRaw] = useState<CanvasViewport>(
    initialViewport ?? { panX: 0, panY: 0, zoom: 0.7 }
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const isPanning = useRef(false);
  const panStart = useRef({ mouseX: 0, mouseY: 0, panX: 0, panY: 0 });
  const velocity = useRef({ x: 0, y: 0 });
  const lastMoveTime = useRef(0);
  const lastMovePos = useRef({ x: 0, y: 0 });
  const inertiaFrame = useRef<number>();

  function setViewport(v: CanvasViewport | ((prev: CanvasViewport) => CanvasViewport)) {
    setViewportRaw(v);
  }

  // Notify parent of viewport changes outside of render
  useEffect(() => {
    onViewportChange?.(viewport);
  }, [viewport.panX, viewport.panY, viewport.zoom]);

  const zoomLevel = getZoomLevel(viewport.zoom);

  // React to external targetViewport changes (sidebar navigation)
  useEffect(() => {
    if (targetViewport) setViewport(targetViewport);
  }, [targetViewport]);

  // Wheel zoom
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    function onWheel(e: WheelEvent) {
      e.preventDefault();
      const rect = el!.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      setViewport((v) => {
        const factor = e.deltaY < 0 ? 1.08 : 0.93;
        const newZoom = clamp(v.zoom * factor, MIN_ZOOM, MAX_ZOOM);
        const worldX = (mouseX - v.panX) / v.zoom;
        const worldY = (mouseY - v.panY) / v.zoom;
        return { zoom: newZoom, panX: mouseX - worldX * newZoom, panY: mouseY - worldY * newZoom };
      });
    }
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if ((e.key === "=" || e.key === "+") && !e.metaKey) setViewport((v) => zoomCenter(v, 1.2));
      if (e.key === "-" && !e.metaKey) setViewport((v) => zoomCenter(v, 0.83));
      if (e.key === "0" && !e.metaKey) setViewport((v) => ({ ...v, zoom: 1.0 }));
      if (e.key === "Escape") setSelectedId(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function zoomCenter(v: CanvasViewport, factor: number): CanvasViewport {
    if (!containerRef.current) return v;
    const rect = containerRef.current.getBoundingClientRect();
    const cx = rect.width / 2, cy = rect.height / 2;
    const newZoom = clamp(v.zoom * factor, MIN_ZOOM, MAX_ZOOM);
    const worldX = (cx - v.panX) / v.zoom;
    const worldY = (cy - v.panY) / v.zoom;
    return { zoom: newZoom, panX: cx - worldX * newZoom, panY: cy - worldY * newZoom };
  }

  function stopInertia() {
    if (inertiaFrame.current) cancelAnimationFrame(inertiaFrame.current);
  }

  function startInertia() {
    stopInertia();
    const FRICTION = 0.88;
    function tick() {
      velocity.current.x *= FRICTION;
      velocity.current.y *= FRICTION;
      if (Math.abs(velocity.current.x) < 0.3 && Math.abs(velocity.current.y) < 0.3) return;
      setViewport((v) => ({ ...v, panX: v.panX + velocity.current.x, panY: v.panY + velocity.current.y }));
      inertiaFrame.current = requestAnimationFrame(tick);
    }
    inertiaFrame.current = requestAnimationFrame(tick);
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    const isBg = target === e.currentTarget || target.dataset.canvasBg === "true";
    if (!isBg) return;
    stopInertia();
    isPanning.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    panStart.current = { mouseX: e.clientX, mouseY: e.clientY, panX: viewport.panX, panY: viewport.panY };
    lastMovePos.current = { x: e.clientX, y: e.clientY };
    lastMoveTime.current = performance.now();
    velocity.current = { x: 0, y: 0 };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isPanning.current) return;
    const dx = e.clientX - panStart.current.mouseX;
    const dy = e.clientY - panStart.current.mouseY;
    const now = performance.now();
    const dt = now - lastMoveTime.current;
    if (dt > 0 && dt < 50) {
      velocity.current.x = (e.clientX - lastMovePos.current.x) / dt * 16;
      velocity.current.y = (e.clientY - lastMovePos.current.y) / dt * 16;
    }
    lastMovePos.current = { x: e.clientX, y: e.clientY };
    lastMoveTime.current = now;
    setViewport((v) => ({ ...v, panX: panStart.current.panX + dx, panY: panStart.current.panY + dy }));
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    isPanning.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
    const speed = Math.sqrt(velocity.current.x ** 2 + velocity.current.y ** 2);
    if (speed > 1.5) startInertia();
  }

  const updateObjectPosition = useCallback((id: string, x: number, y: number) => {
    onObjectsChange(objects.map((o) => (o.id === id ? { ...o, x, y } : o)));
  }, [objects, onObjectsChange]);

  const addObject = useCallback((obj: WorldObject) => {
    onObjectsChange([...objects, obj]);
  }, [objects, onObjectsChange]);

  const removeObject = useCallback((id: string) => {
    onObjectsChange(objects.filter((o) => o.id !== id));
  }, [objects, onObjectsChange]);

  const flyTo = useCallback((wx: number, wy: number, targetZoom = 0.85) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setViewport({ zoom: targetZoom, panX: rect.width / 2 - wx * targetZoom, panY: rect.height / 2 - wy * targetZoom });
  }, []);

  const fitAll = useCallback((objs: WorldObject[]) => {
    if (!objs.length || !containerRef.current) return;
    const pad = 60;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    objs.forEach((o) => { minX = Math.min(minX, o.x); minY = Math.min(minY, o.y); maxX = Math.max(maxX, o.x + o.width); maxY = Math.max(maxY, o.y + o.height); });
    const rect = containerRef.current.getBoundingClientRect();
    const zoom = clamp(Math.min(rect.width / (maxX - minX + pad * 2), rect.height / (maxY - minY + pad * 2)), MIN_ZOOM, MAX_ZOOM);
    setViewport({ zoom, panX: rect.width / 2 - (minX + (maxX - minX) / 2) * zoom, panY: rect.height / 2 - (minY + (maxY - minY) / 2) * zoom });
  }, []);

  const setZoom = useCallback((zoom: number) => {
    setViewport((v) => zoomCenter(v, zoom / v.zoom));
  }, []);

  return (
    <CanvasContext.Provider value={{
      viewport, zoomLevel, selectedId, setSelectedId,
      updateObjectPosition, addObject, removeObject,
      flyTo, fitAll, setZoom, containerRef, locked,
    }}>
      <div
        ref={containerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        style={{
          position: "relative", width: "100%", height: "100%", overflow: "hidden",
          cursor: isPanning.current ? "grabbing" : "default",
          background: theme === "light" ? "#F7F8FA" : "radial-gradient(ellipse at 30% 40%, #1a1a2e 0%, #0f0f1a 55%, #070710 100%)",
          userSelect: "none",
        }}
      >
        {/* Dot grid */}
        <div data-canvas-bg="true" style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage: theme === "light"
            ? "radial-gradient(circle, rgba(0,0,0,0.09) 1px, transparent 1px)"
            : "radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: `${24 * viewport.zoom}px ${24 * viewport.zoom}px`,
          backgroundPosition: `${viewport.panX % (24 * viewport.zoom)}px ${viewport.panY % (24 * viewport.zoom)}px`,
        }} />

        {/* World layer */}
        <div style={{
          position: "absolute", top: 0, left: 0,
          transformOrigin: "0 0",
          transform: `translate(${viewport.panX}px, ${viewport.panY}px) scale(${viewport.zoom})`,
          willChange: "transform",
        }}>
          {children}
        </div>

        {chrome}
      </div>
    </CanvasContext.Provider>
  );
}
