import { useCanvasContext } from "./InfiniteCanvas";
import { WorldObject, BoardData } from "../../lib/worldState";

const MINIMAP_W = 180;
const MINIMAP_H = 120;
const PAD = 300;

const NODE_COLORS: Record<string, string> = {
  board: "rgba(99,102,241,0.12)",
  memory: "rgba(59,130,246,0.4)",
  sticky: "rgba(245,158,11,0.4)",
  cluster: "rgba(168,85,247,0.4)",
};

interface MinimapProps {
  objects: WorldObject[];
}

export function WorldMinimap({ objects }: MinimapProps) {
  const { viewport, flyTo, containerRef } = useCanvasContext();

  if (objects.length === 0) return null;

  // Compute bounding box of all objects
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  objects.forEach((o) => {
    minX = Math.min(minX, o.x);
    minY = Math.min(minY, o.y);
    maxX = Math.max(maxX, o.x + o.width);
    maxY = Math.max(maxY, o.y + o.height);
  });
  minX -= PAD; minY -= PAD; maxX += PAD; maxY += PAD;
  const worldW = maxX - minX;
  const worldH = maxY - minY;

  const scaleX = MINIMAP_W / worldW;
  const scaleY = MINIMAP_H / worldH;
  const scale = Math.min(scaleX, scaleY);

  function toMiniX(wx: number) { return (wx - minX) * scale; }
  function toMiniY(wy: number) { return (wy - minY) * scale; }

  // Viewport rect in world coords
  const container = containerRef.current;
  const vw = container ? container.clientWidth : 1200;
  const vh = container ? container.clientHeight : 800;

  const vpLeft = (-viewport.panX) / viewport.zoom;
  const vpTop = (-viewport.panY) / viewport.zoom;
  const vpRight = vpLeft + vw / viewport.zoom;
  const vpBottom = vpTop + vh / viewport.zoom;

  function handleClick(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / scale + minX;
    const my = (e.clientY - rect.top) / scale + minY;
    flyTo(mx, my, viewport.zoom);
  }

  return (
    <div style={{
      position: "fixed",
      bottom: 20,
      right: 20,
      zIndex: 100,
      background: "rgba(255,255,255,0.95)",
      border: "1px solid #E5E7EB",
      borderRadius: 12,
      overflow: "hidden",
      boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
      backdropFilter: "blur(8px)",
    }}>
      <div style={{
        padding: "5px 8px 3px",
        fontFamily: "'Inter', sans-serif",
        fontSize: 9,
        fontWeight: 600,
        color: "#9CA3AF",
        letterSpacing: "0.08em",
        textTransform: "uppercase",
      }}>
        World Map
      </div>
      <svg
        width={MINIMAP_W}
        height={MINIMAP_H}
        onClick={handleClick}
        style={{ display: "block", cursor: "crosshair" }}
      >
        {objects.map((o) => {
          const x = toMiniX(o.x);
          const y = toMiniY(o.y);
          const w = Math.max(3, o.width * scale);
          const h = Math.max(3, o.height * scale);

          if (o.type === "board") {
            const bd = o.data as BoardData;
            return (
              <rect
                key={o.id}
                x={x} y={y} width={w} height={h}
                rx={3}
                fill={bd.color + "88"}
                stroke={bd.borderColor}
                strokeWidth={0.8}
              />
            );
          }

          return (
            <rect
              key={o.id}
              x={x} y={y}
              width={Math.max(4, w)} height={Math.max(4, h)}
              rx={2}
              fill={NODE_COLORS[o.type] ?? "rgba(255,255,255,0.3)"}
            />
          );
        })}

        {/* Viewport indicator */}
        <rect
          x={toMiniX(vpLeft)} y={toMiniY(vpTop)}
          width={Math.max(4, (vpRight - vpLeft) * scale)}
          height={Math.max(4, (vpBottom - vpTop) * scale)}
          rx={2}
          fill="rgba(99,102,241,0.06)"
          stroke="rgba(99,102,241,0.5)"
          strokeWidth={1.5}
          strokeDasharray="3 2"
        />
      </svg>
    </div>
  );
}
