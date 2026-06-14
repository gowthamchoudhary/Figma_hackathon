import { projectId, publicAnonKey } from "/utils/supabase/info";
import { supabase } from "./supabase";

const BASE = `https://${projectId}.supabase.co/functions/v1/make-server-f4354ed1`;

async function authHeaders(): Promise<HeadersInit> {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token ?? publicAnonKey;
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

export type WorkspaceStyle =
  | "pastel-brainstorm"
  | "cutting-mat"
  | "sticky-wall"
  | "research-lab"
  | "product-roadmap"
  | "moodboard"
  | "personal-growth"
  | "design-inspiration"
  | "robotics"
  | "ai-research";

export interface Workspace {
  id: string;
  name: string;
  style: WorkspaceStyle;
  description?: string;
  createdAt: string;
  updatedAt: string;
  memoryCount: number;
  isFavorite?: boolean;
}

export interface WorkspaceStyle_Config {
  label: string;
  bg: string;
  accent: string;
  accent2: string;
  textColor: string;
  description: string;
  emoji: string;
  patternType: "dots" | "grid" | "cork" | "lines" | "none";
}

export const WORKSPACE_STYLES: Record<WorkspaceStyle, WorkspaceStyle_Config> = {
  "pastel-brainstorm": {
    label: "Pastel Brainstorm",
    bg: "linear-gradient(135deg, #FFF0F5 0%, #F0E6FF 50%, #E6F0FF 100%)",
    accent: "#D86B9A",
    accent2: "#9B6BD8",
    textColor: "#3D1A4F",
    description: "Free-flowing ideas in soft colors",
    emoji: "🌸",
    patternType: "dots",
  },
  "cutting-mat": {
    label: "Cutting Mat",
    bg: "linear-gradient(135deg, #1a3a2a 0%, #1e4030 100%)",
    accent: "#4ADE80",
    accent2: "#22C55E",
    textColor: "#DCFCE7",
    description: "Precise and focused work",
    emoji: "📐",
    patternType: "grid",
  },
  "sticky-wall": {
    label: "Sticky Note Wall",
    bg: "linear-gradient(135deg, #FAF0E6 0%, #F5E6D3 100%)",
    accent: "#D97706",
    accent2: "#F59E0B",
    textColor: "#451A03",
    description: "Ideas pinned everywhere",
    emoji: "📌",
    patternType: "cork",
  },
  "research-lab": {
    label: "Research Lab",
    bg: "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)",
    accent: "#2563EB",
    accent2: "#3B82F6",
    textColor: "#1E3A8A",
    description: "Deep research and analysis",
    emoji: "🔬",
    patternType: "lines",
  },
  "product-roadmap": {
    label: "Product Roadmap",
    bg: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
    accent: "#818CF8",
    accent2: "#A5B4FC",
    textColor: "#EEF2FF",
    description: "Ship features and track progress",
    emoji: "🚀",
    patternType: "lines",
  },
  "moodboard": {
    label: "Moodboard",
    bg: "linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 100%)",
    accent: "#F472B6",
    accent2: "#EC4899",
    textColor: "#FCE7F3",
    description: "Visual inspiration and aesthetics",
    emoji: "🎨",
    patternType: "none",
  },
  "personal-growth": {
    label: "Personal Growth",
    bg: "linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)",
    accent: "#16A34A",
    accent2: "#22C55E",
    textColor: "#14532D",
    description: "Track habits and milestones",
    emoji: "🌱",
    patternType: "dots",
  },
  "design-inspiration": {
    label: "Design Inspiration",
    bg: "linear-gradient(135deg, #0c0a1e 0%, #1a0533 100%)",
    accent: "#C084FC",
    accent2: "#A855F7",
    textColor: "#F5F3FF",
    description: "Curated visuals and references",
    emoji: "✨",
    patternType: "dots",
  },
  "robotics": {
    label: "Robotics",
    bg: "linear-gradient(135deg, #0a0f1e 0%, #0f172a 100%)",
    accent: "#06B6D4",
    accent2: "#0EA5E9",
    textColor: "#E0F2FE",
    description: "Engineering and automation",
    emoji: "🤖",
    patternType: "grid",
  },
  "ai-research": {
    label: "AI Research",
    bg: "linear-gradient(135deg, #0d0d2b 0%, #1a0a2e 100%)",
    accent: "#818CF8",
    accent2: "#34D399",
    textColor: "#E0E7FF",
    description: "Models, papers, and experiments",
    emoji: "🧠",
    patternType: "dots",
  },
};

export const DEFAULT_WORKSPACES: Omit<Workspace, "createdAt" | "updatedAt">[] = [
  { id: "ws-brainstorm", name: "Brainstorm", style: "pastel-brainstorm", memoryCount: 0 },
  { id: "ws-research", name: "Research Hub", style: "research-lab", memoryCount: 0 },
  { id: "ws-roadmap", name: "Product Roadmap", style: "product-roadmap", memoryCount: 0 },
  { id: "ws-moodboard", name: "Inspiration Board", style: "moodboard", memoryCount: 0 },
  { id: "ws-growth", name: "Personal Growth", style: "personal-growth", memoryCount: 0 },
  { id: "ws-ai", name: "AI Research", style: "ai-research", memoryCount: 0 },
];

export async function getWorkspaces(): Promise<Workspace[]> {
  try {
    const headers = await authHeaders();
    const res = await fetch(`${BASE}/workspaces`, { headers });
    if (!res.ok) return [];
    const { workspaces } = await res.json();
    return workspaces ?? [];
  } catch {
    return [];
  }
}

export async function saveWorkspaces(workspaces: Workspace[]): Promise<void> {
  try {
    const headers = await authHeaders();
    await fetch(`${BASE}/workspaces`, {
      method: "PUT",
      headers,
      body: JSON.stringify({ workspaces }),
    });
  } catch (err) {
    console.log("Error saving workspaces:", err);
  }
}

export async function createWorkspace(ws: Omit<Workspace, "createdAt" | "updatedAt">): Promise<Workspace> {
  const now = new Date().toISOString();
  return { ...ws, createdAt: now, updatedAt: now };
}

export function buildDefaultWorkspaces(): Workspace[] {
  const now = new Date().toISOString();
  return DEFAULT_WORKSPACES.map((w) => ({ ...w, createdAt: now, updatedAt: now }));
}
