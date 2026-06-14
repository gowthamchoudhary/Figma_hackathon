import { projectId, publicAnonKey } from "/utils/supabase/info";
import { supabase } from "./supabase";

export type MemoryType = "article" | "tweet" | "video" | "pdf" | "note";

export interface Memory {
  id: string;
  userId: string;
  title: string;
  content?: string;
  url?: string;
  type: MemoryType;
  source?: string;
  color?: string;
  createdAt: string;
}

const BASE = `https://${projectId}.supabase.co/functions/v1/make-server-f4354ed1`;

async function authHeaders(): Promise<HeadersInit> {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token ?? publicAnonKey;
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function getMemories(): Promise<Memory[]> {
  const headers = await authHeaders();
  const res = await fetch(`${BASE}/memories`, { headers });
  if (!res.ok) throw new Error(`Failed to fetch memories: ${await res.text()}`);
  const { memories } = await res.json();
  return (memories ?? []).filter(Boolean);
}

export async function addMemory(data: Omit<Memory, "id" | "userId" | "createdAt">): Promise<Memory> {
  const headers = await authHeaders();
  const res = await fetch(`${BASE}/memories`, {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Failed to save memory: ${await res.text()}`);
  const { memory } = await res.json();
  return memory;
}

export async function deleteMemory(id: string): Promise<void> {
  const headers = await authHeaders();
  await fetch(`${BASE}/memories/${id}`, { method: "DELETE", headers });
}

export function detectType(url: string): MemoryType {
  if (url.includes("twitter.com") || url.includes("x.com")) return "tweet";
  if (url.includes("youtube.com") || url.includes("youtu.be")) return "video";
  if (url.endsWith(".pdf")) return "pdf";
  return "article";
}

export function extractSource(url: string): string {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return url;
  }
}

export async function seedDemoMemories(): Promise<void> {
  const existing = await getMemories();
  if (existing.length > 0) return;
  const demos: Omit<Memory, "id" | "userId" | "createdAt">[] = [
    { title: "How compounding interest works in learning", url: "https://fs.blog/compounding-knowledge", type: "article", source: "fs.blog" },
    { title: '"The goal of reading is not more information, it\'s better thinking."', url: "https://twitter.com/naval", type: "tweet", source: "twitter.com" },
    { title: "Building a Second Brain — Tiago Forte keynote at Google", url: "https://youtube.com/watch?v=example", type: "video", source: "youtube.com" },
    { title: "Thinking, Fast and Slow — annotated key chapters", type: "pdf", source: "Uploaded" },
    { title: "Mental models for decision-making under uncertainty", type: "note", content: "Key frameworks: inversion, second-order thinking, Occam's razor, Bayes theorem." },
    { title: "The Feynman Technique: Learn anything by teaching it", url: "https://fs.blog/feynman-technique", type: "article", source: "fs.blog" },
  ];
  await Promise.all(demos.map((d) => addMemory(d)));
}
