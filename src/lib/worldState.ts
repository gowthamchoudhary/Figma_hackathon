import { projectId, publicAnonKey } from "/utils/supabase/info";
import { supabase } from "./supabase";
import { Memory } from "./memories";

const BASE = `https://${projectId}.supabase.co/functions/v1/make-server-f4354ed1`;

async function authHeaders(): Promise<HeadersInit> {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token ?? publicAnonKey;
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export type WorldObjectType = "board" | "memory" | "sticky" | "image" | "cluster";

export interface BoardData {
  title: string;
  color: string;
  borderColor: string;
  childIds: string[];
}

export interface MemoryData {
  memoryId: string;
  color?: string;
}

export interface StickyData {
  title: string;
  content: string;
  color: string;
}

export interface WorldObject {
  id: string;
  type: WorldObjectType;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  data: BoardData | MemoryData | StickyData;
}

export interface CanvasViewport {
  panX: number;
  panY: number;
  zoom: number;
}

export type ZoomLevel = "full" | "medium" | "abstract";

export function getZoomLevel(zoom: number): ZoomLevel {
  if (zoom > 0.6) return "full";
  if (zoom > 0.3) return "medium";
  return "abstract";
}

export async function loadWorldObjects(): Promise<WorldObject[] | null> {
  try {
    const headers = await authHeaders();
    const res = await fetch(`${BASE}/world`, { headers });
    if (!res.ok) return null;
    const { objects } = await res.json();
    return objects ?? null;
  } catch {
    return null;
  }
}

export async function saveWorldObjects(objects: WorldObject[]): Promise<void> {
  try {
    const headers = await authHeaders();
    await fetch(`${BASE}/world`, {
      method: "PUT",
      headers,
      body: JSON.stringify({ objects }),
    });
  } catch (err) {
    console.log("Error saving world objects:", err);
  }
}

const BOARD_CONFIGS = [
  {
    title: "Learning",
    color: "#EFF6FF",
    borderColor: "#BFDBFE",
    types: ["article", "video"] as string[],
    x: -960,
    y: -520,
    width: 680,
    height: 460,
  },
  {
    title: "Quick Thoughts",
    color: "#FEFCE8",
    borderColor: "#FDE68A",
    types: ["note", "tweet"] as string[],
    x: 260,
    y: -420,
    width: 600,
    height: 420,
  },
  {
    title: "Research",
    color: "#F3E8FF",
    borderColor: "#DDD6FE",
    types: ["pdf"] as string[],
    x: 1060,
    y: 60,
    width: 580,
    height: 400,
  },
];

const STANDALONE_STICKIES: { title: string; content: string; color: string; x: number; y: number }[] = [
  {
    title: "Welcome to your world ✦",
    content: "Drag anything anywhere. Zoom out to see the full picture. This is your knowledge universe.",
    color: "mint",
    x: -200,
    y: -180,
  },
  {
    title: "Pan & Zoom",
    content: "Drag the background to pan. Scroll to zoom. Right-click to add new objects.",
    color: "sky",
    x: 100,
    y: 200,
  },
  {
    title: "Build your districts",
    content: "Group related ideas into boards. Each board becomes a district in your knowledge city.",
    color: "peach",
    x: -500,
    y: 180,
  },
  {
    title: "Ideas grow here",
    content: "The more you add, the richer your world becomes. Every thought deserves a place.",
    color: "lilac",
    x: 700,
    y: -200,
  },
];

export function buildInitialWorld(memories: Memory[]): WorldObject[] {
  const objects: WorldObject[] = [];
  let zCounter = 10;

  // Create boards with memories grouped by type
  for (const cfg of BOARD_CONFIGS) {
    const boardId = `board-${cfg.title.toLowerCase().replace(/\s+/g, "-")}`;
    const matchingMemories = memories.filter((m) => cfg.types.includes(m.type));
    const childIds: string[] = [];

    // Place memory nodes inside board
    matchingMemories.forEach((mem, idx) => {
      const cols = 3;
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const memObjId = `memobj-${mem.id}`;
      childIds.push(memObjId);

      objects.push({
        id: memObjId,
        type: "memory",
        x: cfg.x + 20 + col * 210,
        y: cfg.y + 70 + row * 220,
        width: 190,
        height: 200,
        zIndex: zCounter++,
        data: { memoryId: mem.id } as MemoryData,
      });
    });

    objects.push({
      id: boardId,
      type: "board",
      x: cfg.x,
      y: cfg.y,
      width: cfg.width,
      height: Math.max(cfg.height, 80 + Math.ceil(matchingMemories.length / 3) * 220 + 20),
      zIndex: 1,
      data: {
        title: cfg.title,
        color: cfg.color,
        borderColor: cfg.borderColor,
        childIds,
      } as BoardData,
    });
  }

  // Place any unmatched memories scattered in the world
  const matchedIds = new Set(
    BOARD_CONFIGS.flatMap((cfg) =>
      memories.filter((m) => cfg.types.includes(m.type)).map((m) => m.id)
    )
  );
  const unmatched = memories.filter((m) => !matchedIds.has(m.id));
  unmatched.forEach((mem, idx) => {
    objects.push({
      id: `memobj-${mem.id}`,
      type: "memory",
      x: -800 + idx * 220,
      y: 400,
      width: 190,
      height: 200,
      zIndex: zCounter++,
      data: { memoryId: mem.id } as MemoryData,
    });
  });

  // Place standalone sticky notes
  STANDALONE_STICKIES.forEach((s, i) => {
    objects.push({
      id: `sticky-welcome-${i}`,
      type: "sticky",
      x: s.x,
      y: s.y,
      width: 200,
      height: 180,
      zIndex: zCounter++,
      data: { title: s.title, content: s.content, color: s.color } as StickyData,
    });
  });

  return objects;
}
