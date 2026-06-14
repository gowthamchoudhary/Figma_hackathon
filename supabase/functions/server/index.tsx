import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();
app.use("*", logger(console.log));
app.use("/*", cors({ origin: "*", allowHeaders: ["Content-Type", "Authorization"], allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], exposeHeaders: ["Content-Length"], maxAge: 600 }));

const BASE = "/make-server-f4354ed1";
function getSupabase() { return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!); }
async function getAuthUser(authHeader: string | null) {
  if (!authHeader) return null;
  const token = authHeader.replace("Bearer ", "");
  const { data: { user }, error } = await getSupabase().auth.getUser(token);
  if (error || !user) return null;
  return { id: user.id, email: user.email ?? "", name: (user.user_metadata?.name as string) ?? user.email?.split("@")[0] ?? "User" };
}
function randomCode(len = 6): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

app.get(`${BASE}/health`, (c) => c.json({ status: "ok" }));

app.get(`${BASE}/memories`, async (c) => {
  const me = await getAuthUser(c.req.header("Authorization") ?? null);
  if (!me) return c.json({ error: "Unauthorized" }, 401);
  try {
    const items = await kv.getByPrefix(`memories:${me.id}:`);
    const memories = items.map((i: any) => i.value);
    memories.sort((a: any, b: any) => b.createdAt.localeCompare(a.createdAt));
    return c.json({ memories });
  } catch (err) { return c.json({ error: `${err}` }, 500); }
});

app.post(`${BASE}/memories`, async (c) => {
  const me = await getAuthUser(c.req.header("Authorization") ?? null);
  if (!me) return c.json({ error: "Unauthorized" }, 401);
  try {
    const body = await c.req.json();
    const memory = { id: crypto.randomUUID(), userId: me.id, title: body.title || body.url || "Untitled", content: body.content ?? null, url: body.url ?? null, type: body.type ?? "article", source: body.source ?? null, color: body.color ?? null, createdAt: new Date().toISOString() };
    await kv.set(`memories:${me.id}:${memory.id}`, memory);
    return c.json({ memory });
  } catch (err) { return c.json({ error: `${err}` }, 500); }
});

app.delete(`${BASE}/memories/:id`, async (c) => {
  const me = await getAuthUser(c.req.header("Authorization") ?? null);
  if (!me) return c.json({ error: "Unauthorized" }, 401);
  try { await kv.del(`memories:${me.id}:${c.req.param("id")}`); return c.json({ success: true }); }
  catch (err) { return c.json({ error: `${err}` }, 500); }
});

app.get(`${BASE}/worlds`, async (c) => {
  const me = await getAuthUser(c.req.header("Authorization") ?? null);
  if (!me) return c.json({ error: "Unauthorized" }, 401);
  try {
    const worldIds: string[] = (await kv.get(`user-worlds:${me.id}`)) ?? [];
    const worlds = (await Promise.all(worldIds.map((id) => kv.get(`world:${id}`)))).filter(Boolean);
    return c.json({ worlds });
  } catch (err) { return c.json({ error: `${err}` }, 500); }
});

app.post(`${BASE}/worlds`, async (c) => {
  const me = await getAuthUser(c.req.header("Authorization") ?? null);
  if (!me) return c.json({ error: "Unauthorized" }, 401);
  try {
    const body = await c.req.json();
    const now = new Date().toISOString();
    const world = {
      id: crypto.randomUUID(),
      name: body.name,
      emoji: body.emoji ?? "🌍",
      color: body.color ?? { bg: "#EEF2FF", border: "#C7D2FE", dot: "#6366F1" },
      boardSkin: body.boardSkin,
      description: body.description ?? "",
      ownerId: me.id,
      isTeam: body.isTeam ?? false,
      members: [{ userId: me.id, email: me.email, name: me.name, role: "owner", joinedAt: now }],
      createdAt: now,
      updatedAt: now,
    };
    await kv.set(`world:${world.id}`, world);
    const existing: string[] = (await kv.get(`user-worlds:${me.id}`)) ?? [];
    await kv.set(`user-worlds:${me.id}`, [...existing, world.id]);
    return c.json({ world });
  } catch (err) { return c.json({ error: `${err}` }, 500); }
});

app.put(`${BASE}/worlds/:id`, async (c) => {
  const me = await getAuthUser(c.req.header("Authorization") ?? null);
  if (!me) return c.json({ error: "Unauthorized" }, 401);
  try {
    const world = await kv.get(`world:${c.req.param("id")}`);
    if (!world) return c.json({ error: "Not found" }, 404);
    if (world.ownerId !== me.id) return c.json({ error: "Forbidden" }, 403);
    const body = await c.req.json();
    const updated = { ...world, ...body, id: world.id, ownerId: world.ownerId, updatedAt: new Date().toISOString() };
    await kv.set(`world:${world.id}`, updated);
    return c.json({ world: updated });
  } catch (err) { return c.json({ error: `${err}` }, 500); }
});

app.delete(`${BASE}/worlds/:id`, async (c) => {
  const me = await getAuthUser(c.req.header("Authorization") ?? null);
  if (!me) return c.json({ error: "Unauthorized" }, 401);
  try {
    const worldId = c.req.param("id");
    const world = await kv.get(`world:${worldId}`);
    if (!world) return c.json({ error: "Not found" }, 404);
    if (world.ownerId !== me.id) return c.json({ error: "Forbidden" }, 403);
    await kv.del(`world:${worldId}`); await kv.del(`world-memories:${worldId}`);
    const ids: string[] = (await kv.get(`user-worlds:${me.id}`)) ?? [];
    await kv.set(`user-worlds:${me.id}`, ids.filter((id) => id !== worldId));
    return c.json({ success: true });
  } catch (err) { return c.json({ error: `${err}` }, 500); }
});

app.get(`${BASE}/worlds/:id/memories`, async (c) => {
  const me = await getAuthUser(c.req.header("Authorization") ?? null);
  if (!me) return c.json({ error: "Unauthorized" }, 401);
  try {
    const worldId = c.req.param("id");
    const world = await kv.get(`world:${worldId}`);
    if (!world) return c.json({ error: "Not found" }, 404);
    if (!world.members.some((m: any) => m.userId === me.id)) return c.json({ error: "Forbidden" }, 403);
    const memories = (await kv.get(`world-memories:${worldId}`)) ?? [];
    return c.json({ memories });
  } catch (err) { return c.json({ error: `${err}` }, 500); }
});

app.put(`${BASE}/worlds/:id/memories`, async (c) => {
  const me = await getAuthUser(c.req.header("Authorization") ?? null);
  if (!me) return c.json({ error: "Unauthorized" }, 401);
  try {
    const worldId = c.req.param("id");
    const world = await kv.get(`world:${worldId}`);
    if (!world) return c.json({ error: "Not found" }, 404);
    if (!world.members.some((m: any) => m.userId === me.id)) return c.json({ error: "Forbidden" }, 403);
    const body = await c.req.json();
    await kv.set(`world-memories:${worldId}`, body.memories ?? []);
    return c.json({ success: true });
  } catch (err) { return c.json({ error: `${err}` }, 500); }
});

app.post(`${BASE}/worlds/:id/invite`, async (c) => {
  const me = await getAuthUser(c.req.header("Authorization") ?? null);
  if (!me) return c.json({ error: "Unauthorized" }, 401);
  try {
    const worldId = c.req.param("id");
    const world = await kv.get(`world:${worldId}`);
    if (!world) return c.json({ error: "Not found" }, 404);
    if (world.ownerId !== me.id) return c.json({ error: "Forbidden" }, 403);
    const code = randomCode(6);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    await kv.set(`invite:${code}`, { worldId, createdBy: me.id, expiresAt });
    const updatedWorld = { ...world, inviteCode: code, updatedAt: new Date().toISOString() };
    await kv.set(`world:${worldId}`, updatedWorld);
    return c.json({ code, expiresAt });
  } catch (err) { return c.json({ error: `${err}` }, 500); }
});

app.post(`${BASE}/worlds/join`, async (c) => {
  const me = await getAuthUser(c.req.header("Authorization") ?? null);
  if (!me) return c.json({ error: "Unauthorized" }, 401);
  try {
    const { code } = await c.req.json();
    if (!code) return c.json({ error: "Code required" }, 400);
    const invite = await kv.get(`invite:${code.toUpperCase().trim()}`);
    if (!invite) return c.json({ error: "Invalid or expired invite code" }, 404);
    if (new Date(invite.expiresAt) < new Date()) return c.json({ error: "Invite code has expired" }, 410);
    const world = await kv.get(`world:${invite.worldId}`);
    if (!world) return c.json({ error: "World not found" }, 404);
    if (!world.members.some((m: any) => m.userId === me.id)) {
      const updatedWorld = { ...world, members: [...world.members, { userId: me.id, email: me.email, name: me.name, role: "member", joinedAt: new Date().toISOString() }], updatedAt: new Date().toISOString() };
      await kv.set(`world:${world.id}`, updatedWorld);
      const ids: string[] = (await kv.get(`user-worlds:${me.id}`)) ?? [];
      if (!ids.includes(world.id)) await kv.set(`user-worlds:${me.id}`, [...ids, world.id]);
      return c.json({ world: updatedWorld });
    }
    return c.json({ world });
  } catch (err) { return c.json({ error: `${err}` }, 500); }
});

app.post(`${BASE}/worlds/:id/leave`, async (c) => {
  const me = await getAuthUser(c.req.header("Authorization") ?? null);
  if (!me) return c.json({ error: "Unauthorized" }, 401);
  try {
    const worldId = c.req.param("id");
    const world = await kv.get(`world:${worldId}`);
    if (!world) return c.json({ error: "Not found" }, 404);
    if (world.ownerId === me.id) return c.json({ error: "Owner cannot leave" }, 400);
    const updatedWorld = { ...world, members: world.members.filter((m: any) => m.userId !== me.id), updatedAt: new Date().toISOString() };
    await kv.set(`world:${worldId}`, updatedWorld);
    const ids: string[] = (await kv.get(`user-worlds:${me.id}`)) ?? [];
    await kv.set(`user-worlds:${me.id}`, ids.filter((id) => id !== worldId));
    return c.json({ success: true });
  } catch (err) { return c.json({ error: `${err}` }, 500); }
});

app.get(`${BASE}/canvas`, async (c) => {
  const me = await getAuthUser(c.req.header("Authorization") ?? null);
  if (!me) return c.json({ error: "Unauthorized" }, 401);
  try { return c.json({ positions: (await kv.get(`canvas:${me.id}`)) ?? [] }); }
  catch (err) { return c.json({ error: `${err}` }, 500); }
});

app.put(`${BASE}/canvas`, async (c) => {
  const me = await getAuthUser(c.req.header("Authorization") ?? null);
  if (!me) return c.json({ error: "Unauthorized" }, 401);
  try { const body = await c.req.json(); await kv.set(`canvas:${me.id}`, body.positions ?? []); return c.json({ success: true }); }
  catch (err) { return c.json({ error: `${err}` }, 500); }
});

Deno.serve(app.fetch);
