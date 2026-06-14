import { projectId, publicAnonKey } from "/utils/supabase/info";
import { supabase } from "./supabase";
import { BOARD_SKINS } from "./boardSkins";

const BASE = `https://${projectId}.supabase.co/functions/v1/make-server-f4354ed1`;
const WORLD_SKINS_KEY = "memoryos:world-skins";

function readWorldSkins(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(WORLD_SKINS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function rememberWorldSkin(worldId: string, boardSkin?: string): void {
  if (typeof window === "undefined" || !boardSkin) return;
  const skins = readWorldSkins();
  skins[worldId] = boardSkin;
  window.localStorage.setItem(WORLD_SKINS_KEY, JSON.stringify(skins));
}

function forgetWorldSkin(worldId: string): void {
  if (typeof window === "undefined") return;
  const skins = readWorldSkins();
  delete skins[worldId];
  window.localStorage.setItem(WORLD_SKINS_KEY, JSON.stringify(skins));
}

function restoreWorldSkin(world: World): World {
  const accent = world.color?.dot?.toLowerCase();
  const inferredSkin = BOARD_SKINS.find((skin) => skin.accent.toLowerCase() === accent)?.id;
  const boardSkin = world.boardSkin ?? readWorldSkins()[world.id] ?? inferredSkin;
  if (boardSkin) rememberWorldSkin(world.id, boardSkin);
  return { ...world, boardSkin };
}

async function authHeaders(): Promise<HeadersInit> {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token ?? publicAnonKey;
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = await authHeaders();
  const res = await fetch(`${BASE}${path}`, { ...init, headers: { ...headers, ...(init?.headers ?? {}) } });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json();
}

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface WorldColor {
  bg: string;
  border: string;
  dot: string;
}

export interface WorldMember {
  userId: string;
  email: string;
  name: string;
  role: "owner" | "member";
  joinedAt: string;
}

export interface World {
  id: string;
  name: string;
  emoji: string;
  color: WorldColor;
  boardSkin?: string;   // key from BOARD_SKINS
  description?: string;
  ownerId: string;
  isTeam: boolean;
  members: WorldMember[];
  inviteCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Memory {
  id: string;
  userId: string;
  worldId?: string;
  title: string;
  content?: string;
  url?: string;
  type: "article" | "tweet" | "video" | "pdf" | "note";
  source?: string;
  color?: string;
  createdAt: string;
}

export interface CanvasPosition {
  worldId: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

// ─── Preset palette for world creation ────────────────────────────────────────

export const WORLD_COLOR_PRESETS: WorldColor[] = [
  { bg: "#EEF2FF", border: "#C7D2FE", dot: "#6366F1" },
  { bg: "#F0FDF4", border: "#BBF7D0", dot: "#22C55E" },
  { bg: "#FFFBEB", border: "#FDE68A", dot: "#F59E0B" },
  { bg: "#FFF1F2", border: "#FECDD3", dot: "#F43F5E" },
  { bg: "#F0FDFA", border: "#99F6E4", dot: "#14B8A6" },
  { bg: "#FDF4FF", border: "#E9D5FF", dot: "#A855F7" },
  { bg: "#FFF7ED", border: "#FED7AA", dot: "#F97316" },
  { bg: "#F0F9FF", border: "#BAE6FD", dot: "#0EA5E9" },
  { bg: "#FDF2F8", border: "#FBCFE8", dot: "#EC4899" },
  { bg: "#F9FAFB", border: "#E5E7EB", dot: "#6B7280" },
];

export const WORLD_EMOJIS = [
  "🧠","🤖","🚀","🌱","✈️","🎨","📚","💡","🔬","🎯",
  "📊","🌍","💎","🦋","⚡","🎭","🔥","🌊","🎪","🏆",
  "📝","🎵","🌸","🦄","⭐","🏔️","🎲","🔮","🌙","💫",
];

// ─── World API ─────────────────────────────────────────────────────────────────

export async function getWorlds(): Promise<World[]> {
  try {
    const data = await api<{ worlds: World[] }>("/worlds");
    return (data.worlds ?? []).map(restoreWorldSkin);
  } catch {
    return [];
  }
}

export async function createWorld(params: {
  name: string;
  emoji: string;
  color: WorldColor;
  boardSkin?: string;
  isTeam?: boolean;
  description?: string;
}): Promise<World> {
  const data = await api<{ world: World }>("/worlds", {
    method: "POST",
    body: JSON.stringify(params),
  });
  const world = restoreWorldSkin({
    ...data.world,
    boardSkin: data.world.boardSkin ?? params.boardSkin,
  });
  rememberWorldSkin(world.id, world.boardSkin);
  return world;
}

export async function updateWorld(id: string, params: Partial<Pick<World, "name" | "emoji" | "color" | "description" | "boardSkin">>): Promise<World> {
  const data = await api<{ world: World }>(`/worlds/${id}`, {
    method: "PUT",
    body: JSON.stringify(params),
  });
  const world = restoreWorldSkin({
    ...data.world,
    boardSkin: data.world.boardSkin ?? params.boardSkin,
  });
  rememberWorldSkin(world.id, world.boardSkin);
  return world;
}

export async function deleteWorld(id: string): Promise<void> {
  await api(`/worlds/${id}`, { method: "DELETE" });
  forgetWorldSkin(id);
}

export async function leaveWorld(id: string): Promise<void> {
  await api(`/worlds/${id}/leave`, { method: "POST" });
}

// ─── World Memories API ────────────────────────────────────────────────────────

export async function getWorldMemories(worldId: string): Promise<Memory[]> {
  try {
    const data = await api<{ memories: Memory[] }>(`/worlds/${worldId}/memories`);
    return data.memories ?? [];
  } catch {
    return [];
  }
}

export async function saveWorldMemories(worldId: string, memories: Memory[]): Promise<void> {
  await api(`/worlds/${worldId}/memories`, {
    method: "PUT",
    body: JSON.stringify({ memories }),
  });
}

export async function addMemoryToWorld(worldId: string, memory: Memory): Promise<void> {
  const existing = await getWorldMemories(worldId);
  if (!existing.find((m) => m.id === memory.id)) {
    await saveWorldMemories(worldId, [...existing, { ...memory, worldId }]);
  }
}

export async function removeMemoryFromWorld(worldId: string, memoryId: string): Promise<void> {
  const existing = await getWorldMemories(worldId);
  await saveWorldMemories(worldId, existing.filter((m) => m.id !== memoryId));
}

// ─── Team / Invite API ────────────────────────────────────────────────────────

export async function generateInviteCode(worldId: string): Promise<{ code: string; expiresAt: string }> {
  const data = await api<{ code: string; expiresAt: string }>(`/worlds/${worldId}/invite`, {
    method: "POST",
  });
  return data;
}

export async function joinWorldByCode(code: string): Promise<World> {
  const data = await api<{ world: World }>("/worlds/join", {
    method: "POST",
    body: JSON.stringify({ code }),
  });
  return restoreWorldSkin(data.world);
}

// ─── Canvas Positions API ──────────────────────────────────────────────────────

export async function getCanvasPositions(): Promise<CanvasPosition[]> {
  try {
    const data = await api<{ positions: CanvasPosition[] }>("/canvas");
    return data.positions ?? [];
  } catch {
    return [];
  }
}

export async function saveCanvasPositions(positions: CanvasPosition[]): Promise<void> {
  await api("/canvas", {
    method: "PUT",
    body: JSON.stringify({ positions }),
  });
}
