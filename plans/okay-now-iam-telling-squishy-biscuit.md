# Memory Worlds — Playground Workspaces

## Context

The "All Memories" section is a flat grid. The user wants it reimagined as a Minecraft-inspired **world-select playground** where users can create named workspaces ("worlds"), assign memories to them, and navigate between worlds with a spatial, visual feel. This makes memory organization feel like exploration rather than filing.

---

## Architecture

Three layers of new code:

1. **Backend** — 6 new Hono routes in `supabase/functions/server/index.tsx`
2. **Frontend lib** — `src/lib/workspaces.ts` (mirrors pattern of `memories.ts`)
3. **Frontend components** — 4 new components + edits to `DashboardPage` and `MemoryCard`

---

## Step 1 — Backend (`supabase/functions/server/index.tsx`)

Add 6 routes before `Deno.serve(app.fetch)`. Follow the exact auth + try/catch pattern of the existing memory routes.

**KV key schema:**
- `ws:{userId}` → `Workspace[]` (JSON array, read-modify-write for create/delete)
- `wsm:{userId}:{workspaceId}` → `string[]` (array of memoryIds)

**Routes to add:**

| Method | Path | Logic |
|--------|------|-------|
| GET | `/make-server-f4354ed1/workspaces` | `kv.get("ws:{userId}") ?? []` → `{ workspaces }` |
| POST | `/make-server-f4354ed1/workspaces` | Read array, push `{id: randomUUID, userId, name, emoji, color, createdAt}`, `kv.set` → `{ workspace }` |
| DELETE | `/make-server-f4354ed1/workspaces/:id` | Filter array, `kv.set`, also `kv.del("wsm:{userId}:{id}")` → `{ success }` |
| GET | `/make-server-f4354ed1/workspaces/:id/members` | `kv.get("wsm:{userId}:{id}") ?? []` → `{ memoryIds }` |
| POST | `/make-server-f4354ed1/workspaces/:id/members` | Read array, push `memoryId` if not present, `kv.set` → `{ success }` |
| DELETE | `/make-server-f4354ed1/workspaces/:id/members/:memoryId` | Filter out memoryId, `kv.set` → `{ success }` |

---

## Step 2 — Frontend Lib (`src/lib/workspaces.ts`)

New file. Reuse `authHeaders()` and `BASE` pattern from `memories.ts` (`src/lib/memories.ts:17-26`).

```typescript
export interface Workspace {
  id: string; userId: string; name: string;
  emoji: string; color: string; createdAt: string;
}

export const WORKSPACE_PRESETS = {
  emojis: ["🌲","🌊","🏜️","🔥","⛏️","🌙","🏔️","🌺","🎯","🧪"],
  colors: [
    { name:"Forest", hex:"#22C55E" }, { name:"Ocean",  hex:"#3B82F6" },
    { name:"Desert", hex:"#F59E0B" }, { name:"Nether", hex:"#EF4444" },
    { name:"Stone",  hex:"#6B7280" }, { name:"Twilight",hex:"#8B5CF6" },
    { name:"Blossom",hex:"#EC4899" }, { name:"Ice",    hex:"#06B6D4" },
  ],
};

export async function getWorkspaces(): Promise<Workspace[]>
export async function createWorkspace(data: Pick<Workspace,"name"|"emoji"|"color">): Promise<Workspace>
export async function deleteWorkspace(id: string): Promise<void>
export async function getWorkspaceMembers(id: string): Promise<string[]>
export async function addMemberToWorkspace(workspaceId: string, memoryId: string): Promise<void>
export async function removeMemberFromWorkspace(workspaceId: string, memoryId: string): Promise<void>
```

---

## Step 3 — New Components

All go in `src/app/components/worlds/`.

### `BiomeCard.tsx`
- Size: `minHeight: 160, flex grows to fill grid cell`
- Animated gradient background: inject a `<style>` tag on mount with `@keyframes biomeFloat-{id}` that shifts `background-position` on a 5s infinite cycle. Background: `linear-gradient(135deg, {color}33, {color}88, {color}44)` at `background-size: 200% 200%`
- Content: large emoji circle (48px, white 15% opacity bg), workspace name bold 15px, memory count badge
- Hover: `transform: translateY(-4px) scale(1.02)`, spring transition `cubic-bezier(0.34,1.56,0.64,1) 200ms`
- Delete `×` button top-right, visible on hover via opacity transition, calls `onDelete` with `stopPropagation`

### `NewWorldCard.tsx`
- Same sizing as BiomeCard. Dashed border (#374151, 2px). Large `+` in a dashed circle, "New World" text below.
- Dashed border pulses opacity 0.3↔0.7 on 1.5s infinite alternate cycle.
- On click: calls `onCreateNew` prop.

### `WorldSelectScreen.tsx`
Props: `workspaces`, `workspaceMemberCounts`, `unsortedCount`, `onEnterWorld`, `onCreateWorld`, `onDeleteWorld`, `loading`

- Header: "Memory Worlds" (22px bold) + subtitle "Pick a world to explore"
- CSS grid: `repeat(auto-fill, minmax(240px, 1fr))`, gap 16
- Renders BiomeCard per workspace + hardcoded "Unsorted" BiomeCard (emoji `🗃️`, color `#6B7280`, id `"__unsorted"`) + NewWorldCard
- Loading: 4 pulsing placeholder cards (inline CSS `@keyframes skeletonPulse` opacity 0.4→0.8)

### `WorldView.tsx`
Props: `workspace` (null = Unsorted), `memories`, `allWorkspaces`, `onBack`, `onDelete`, `onMoveMemory`, `onAddMemory`

- Entry animation: inject `@keyframes worldEnter { from{opacity:0;transform:scale(0.97)} to{opacity:1;transform:scale(1)} }` on mount, applied to root div (220ms ease-out)
- Header: back `←` button + emoji + name, border-bottom tinted with `{color}33`
- Memory grid: same `repeat(auto-fill, minmax(280px, 1fr))` gap 14 as current dashboard
- Renders `MemoryCard` with `accentColor={workspace.color}` + `workspaces={allWorkspaces}` + `onMoveToWorld` prop
- Floating "Add memory" button: `position:fixed, bottom:28, right:28`, pill, background = workspace accent color

### `CreateWorldModal.tsx`
- Same backdrop + card structure as `SaveMemoryModal`
- Sections: Name input → Emoji picker (10 buttons, 40×40px, selected = ring + scale 1.15) → Color swatches (8 circles, 32px, selected = double ring)
- Disabled create button if name empty; spinner (CSS border-spin) while `isCreating`
- Default selections: emoji `"🌲"`, color `"#22C55E"`
- On submit: calls `onConfirm({name, emoji, color})`, parent handles async

---

## Step 4 — `DashboardPage.tsx` Changes

### New state
```typescript
const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
const [wsLoading, setWsLoading] = useState(true);
const [activeWorldId, setActiveWorldId] = useState<string | null>(null); // null=select screen
const [showCreateModal, setShowCreateModal] = useState(false);
const [memberMap, setMemberMap] = useState<Record<string, Set<string>>>({});
```

### New `useEffect` (alongside existing memory fetch)
Load workspaces + all member lists in parallel with `Promise.all`:
```typescript
getWorkspaces().then(async (wsList) => {
  setWorkspaces(wsList);
  const entries = await Promise.all(wsList.map(async (ws) => {
    const ids = await getWorkspaceMembers(ws.id);
    return [ws.id, new Set(ids)] as const;
  }));
  setMemberMap(Object.fromEntries(entries));
}).finally(() => setWsLoading(false));
```

### New derived values (useMemo)
- `workspaceMemberCounts`: `Record<wsId, number>` from memberMap
- `unsortedCount`: memories not in any workspace
- `worldMemories`: memories for active world (`"__unsorted"` = unassigned, else filter by memberMap[activeWorldId])

### Render logic change
Current content area switches on `filter`. Add outer branch:
```
if filter === "all":
  activeWorldId === null → <WorldSelectScreen .../>
  else → <WorldView .../>
else:
  existing flat grid/list (no change)
```

When filter changes away from "all", reset `activeWorldId` to `null`.

When inside a world, hide the top bar search and grid/list toggle (WorldView has its own header).

### New handlers
- `handleCreateWorld(data)` — calls `createWorkspace`, updates `workspaces` and `memberMap`
- `handleDeleteWorld(id)` — calls `deleteWorkspace`, removes from state, resets `activeWorldId` if needed
- `handleMoveMemory(memoryId, targetWorkspaceId)` — removes from all current workspaces first (optimistic), then adds to target; all updates reflected in `memberMap` immediately before async calls resolve

---

## Step 5 — `MemoryCard.tsx` Changes

### New optional props
```typescript
accentColor?: string;
workspaces?: Workspace[];
currentWorkspaceId?: string;
onMoveToWorld?: (memoryId: string, targetWorkspaceId: string | null) => void;
```
All optional — existing usages (type-filter views) require no changes.

### Context menu addition
Add "Move to world ›" item below "Open source". On click, toggle a `showWorldList` boolean that expands an inline world-list below the item:
- "🗃️ Unsorted" — `onMoveToWorld(memory.id, null)`
- One row per workspace: emoji + name, checkmark `✓` if `ws.id === currentWorkspaceId`

### Accent tinting (when `accentColor` provided)
- Grid: `border: 1px solid {accentColor}44`, `boxShadow` tinted
- List: `borderLeft: 3px solid {accentColor}`

---

## Implementation Order

1. Server routes in `index.tsx`
2. `src/lib/workspaces.ts`
3. `CreateWorldModal.tsx`
4. `BiomeCard.tsx` + `NewWorldCard.tsx`
5. `WorldSelectScreen.tsx`
6. DashboardPage state + rendering logic
7. `WorldView.tsx`
8. MemoryCard new props + "Move to world" menu

---

## Verification

1. Create a workspace → BiomeCard appears in WorldSelectScreen with animated gradient
2. Enter a workspace → WorldView fades in with workspace accent colors
3. Add a memory while inside a workspace → memory appears in that world
4. "Move to world" on a MemoryCard → memory moves between worlds instantly (optimistic)
5. Delete a workspace → clears the world and its membership KV key; reverts to WorldSelectScreen
6. Unsorted world shows all memories not assigned to any workspace
7. Switching to Articles/Tweets/etc. filter still shows the existing flat grid (no regression)
