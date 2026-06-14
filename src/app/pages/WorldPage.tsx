import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useParams, Link } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../../context/AuthContext";
import { Memory, getMemories, deleteMemory, seedDemoMemories } from "../../lib/memories";
import {
  WorldObject, WorldObjectType, BoardData, MemoryData, StickyData,
  loadWorldObjects, saveWorldObjects, buildInitialWorld, CanvasViewport,
} from "../../lib/worldState";
import {
  Workspace, getWorkspaces, WORKSPACE_STYLES,
} from "../../lib/workspaces";
import { InfiniteCanvas } from "../components/InfiniteCanvas";
import { WorldObject as WorldObjectWrapper } from "../components/WorldObject";
import { BoardNode } from "../components/nodes/BoardNode";
import { MemoryNode } from "../components/nodes/MemoryNode";
import { StickyNoteNode } from "../components/nodes/StickyNoteNode";
import { WorldMinimap } from "../components/WorldMinimap";
import { WorldToolbar } from "../components/WorldToolbar";
import { ZoomControls } from "../components/ZoomControls";
import { WorldContextMenu } from "../components/WorldContextMenu";
import { SaveMemoryModal } from "../components/SaveMemoryModal";
import { StickyNoteDetail } from "../components/StickyNoteDetail";

const FONT = "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif";
const INITIAL_VIEWPORT: CanvasViewport = { panX: 600, panY: 500, zoom: 0.55 };

const BOARD_COLORS = [
  { color: "#EFF6FF", borderColor: "#BFDBFE" },
  { color: "#FEFCE8", borderColor: "#FDE68A" },
  { color: "#F3E8FF", borderColor: "#DDD6FE" },
  { color: "#F0FDF4", borderColor: "#BBF7D0" },
  { color: "#FFF7ED", borderColor: "#FED7AA" },
];

const STICKY_CYCLE = ["sunny", "sky", "mint", "peach", "lilac", "aqua", "cloud", "rose", "blush", "lime"];
let stickyColorIdx = 0;
function nextStickyColor() {
  const c = STICKY_CYCLE[stickyColorIdx % STICKY_CYCLE.length];
  stickyColorIdx++;
  return c;
}

// ─── Lock Mode Banner ─────────────────────────────────────────────────────────

function LockBanner({ onUnlock }: { onUnlock: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      style={{
        position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)",
        zIndex: 200,
        background: "rgba(10,10,20,0.88)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 14,
        padding: "10px 16px",
        display: "flex", alignItems: "center", gap: 12,
        boxShadow: "0 8px 32px rgba(0,0,0,0.35)",
        fontFamily: FONT,
      }}
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <rect x="2" y="6" width="10" height="7" rx="2" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2"/>
        <path d="M4 6V4a3 3 0 016 0v2" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
      <span style={{ fontSize: 12.5, color: "rgba(255,255,255,0.65)", fontWeight: 500 }}>Canvas locked — objects won't move accidentally</span>
      <button
        onClick={onUnlock}
        style={{
          fontFamily: FONT, fontWeight: 600, fontSize: 12, color: "#fff",
          background: "rgba(99,102,241,0.7)", border: "1px solid rgba(99,102,241,0.4)",
          borderRadius: 8, padding: "4px 12px", cursor: "pointer",
          transition: "background 0.12s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(99,102,241,0.9)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(99,102,241,0.7)")}
      >
        Enable Move Mode
      </button>
    </motion.div>
  );
}

// ─── World Top Bar ────────────────────────────────────────────────────────────

function WorldTopBar({ workspace, locked, onToggleLock, onBack }: {
  workspace: Workspace | null;
  locked: boolean;
  onToggleLock: () => void;
  onBack: () => void;
}) {
  const cfg = workspace ? WORKSPACE_STYLES[workspace.style] : null;

  return (
    <div style={{
      position: "fixed", top: 14, left: "50%", transform: "translateX(-50%)",
      zIndex: 100,
      background: "rgba(10,10,20,0.88)",
      backdropFilter: "blur(12px)",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: 16,
      padding: "8px 14px",
      display: "flex", alignItems: "center", gap: 12,
      boxShadow: "0 8px 32px rgba(0,0,0,0.35)",
      fontFamily: FONT,
    }}>
      {/* Back */}
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 5, background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.45)", padding: 0, transition: "color 0.12s" }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.8)")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.45)")}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span style={{ fontSize: 12, fontWeight: 500 }}>Worlds</span>
      </button>

      <div style={{ width: 1, height: 16, background: "rgba(255,255,255,0.12)" }} />

      {/* Workspace identity */}
      {workspace && cfg && (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 22, height: 22, borderRadius: 7, background: cfg.bg, flexShrink: 0, border: "1px solid rgba(255,255,255,0.15)" }} />
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 13.5, color: "rgba(255,255,255,0.9)" }}>{workspace.name}</span>
        </div>
      )}

      <div style={{ width: 1, height: 16, background: "rgba(255,255,255,0.12)" }} />

      {/* Lock toggle */}
      <button
        onClick={onToggleLock}
        style={{
          display: "flex", alignItems: "center", gap: 6,
          background: locked ? "rgba(255,255,255,0.07)" : "rgba(99,102,241,0.25)",
          border: locked ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(99,102,241,0.4)",
          borderRadius: 9, padding: "5px 10px", cursor: "pointer",
          transition: "all 0.15s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = locked ? "rgba(255,255,255,0.12)" : "rgba(99,102,241,0.35)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = locked ? "rgba(255,255,255,0.07)" : "rgba(99,102,241,0.25)")}
      >
        {locked ? (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <rect x="1.5" y="5.5" width="9" height="6" rx="1.5" stroke="rgba(255,255,255,0.5)" strokeWidth="1.1"/>
            <path d="M3.5 5.5V4a2.5 2.5 0 015 0v1.5" stroke="rgba(255,255,255,0.5)" strokeWidth="1.1" strokeLinecap="round"/>
          </svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <rect x="1.5" y="5.5" width="9" height="6" rx="1.5" stroke="#818CF8" strokeWidth="1.1"/>
            <path d="M3.5 5.5V4a2.5 2.5 0 015 0" stroke="#818CF8" strokeWidth="1.1" strokeLinecap="round"/>
          </svg>
        )}
        <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 11.5, color: locked ? "rgba(255,255,255,0.5)" : "#A5B4FC" }}>
          {locked ? "Locked" : "Move Mode"}
        </span>
      </button>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function WorldPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const { user, session, signOut, loading } = useAuth();
  const navigate = useNavigate();

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [worldObjects, setWorldObjects] = useState<WorldObject[]>([]);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const [locked, setLocked] = useState(true);
  const [showLockHint, setShowLockHint] = useState(false);
  const lockHintTimer = useRef<ReturnType<typeof setTimeout>>();

  const saveTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user || !session) return;
    setFetchLoading(true);

    Promise.all([getWorkspaces(), getMemories()])
      .then(async ([wsList, mems]) => {
        const ws = wsList.find((w) => w.id === workspaceId) ?? null;
        setWorkspace(ws);
        let finalMems = mems;
        if (mems.length === 0) {
          await seedDemoMemories();
          finalMems = await getMemories();
        }
        setMemories(finalMems);
        const saved = await loadWorldObjects();
        if (saved && saved.length > 0) {
          const existingMemIds = new Set(
            saved.filter((o) => o.type === "memory").map((o) => (o.data as MemoryData).memoryId)
          );
          const newMemObjs: WorldObject[] = finalMems
            .filter((m) => !existingMemIds.has(m.id))
            .map((m, i) => ({
              id: `memobj-${m.id}`,
              type: "memory" as WorldObjectType,
              x: 1800 + i * 220, y: 600,
              width: 190, height: 200,
              zIndex: 50 + i,
              data: { memoryId: m.id } as MemoryData,
            }));
          setWorldObjects([...saved, ...newMemObjs]);
        } else {
          setWorldObjects(buildInitialWorld(finalMems));
        }
      })
      .catch(console.error)
      .finally(() => setFetchLoading(false));
  }, [user?.id, session?.access_token, workspaceId]);

  const scheduleSave = useCallback((objects: WorldObject[]) => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveWorldObjects(objects), 1500);
  }, []);

  function handleObjectsChange(updated: WorldObject[]) {
    setWorldObjects(updated);
    scheduleSave(updated);
  }

  async function handleDeleteMemory(id: string) {
    setMemories((prev) => prev.filter((m) => m?.id !== id));
    const updated = worldObjects.filter(
      (o) => !(o.type === "memory" && (o.data as MemoryData).memoryId === id)
    );
    setWorldObjects(updated);
    scheduleSave(updated);
    await deleteMemory(id);
  }

  function handleSaveMemory(memory: Memory) {
    setMemories((prev) => [memory, ...prev]);
    const newObj: WorldObject = {
      id: `memobj-${memory.id}`,
      type: "memory",
      x: 400, y: 400,
      width: 190, height: 200,
      zIndex: worldObjects.length + 10,
      data: { memoryId: memory.id } as MemoryData,
    };
    const updated = [newObj, ...worldObjects];
    setWorldObjects(updated);
    scheduleSave(updated);
  }

  function handleAddBoard(wx = 200, wy = 200) {
    const colorCfg = BOARD_COLORS[worldObjects.filter((o) => o.type === "board").length % BOARD_COLORS.length];
    const id = `board-${Date.now()}`;
    const updated = [...worldObjects, {
      id, type: "board" as WorldObjectType,
      x: wx, y: wy, width: 600, height: 400, zIndex: worldObjects.length + 1,
      data: { title: "New Board", color: colorCfg.color, borderColor: colorCfg.borderColor, childIds: [] } as BoardData,
    }];
    setWorldObjects(updated);
    scheduleSave(updated);
  }

  function handleAddSticky(wx = 300, wy = 300) {
    const updated = [...worldObjects, {
      id: `sticky-${Date.now()}`,
      type: "sticky" as WorldObjectType,
      x: wx, y: wy, width: 200, height: 180, zIndex: worldObjects.length + 10,
      data: { title: "New Note", content: "Start typing…", color: nextStickyColor() } as StickyData,
    }];
    setWorldObjects(updated);
    scheduleSave(updated);
  }

  function handleAttemptDrag() {
    if (locked) {
      // Show hint that move mode is needed
      clearTimeout(lockHintTimer.current);
      setShowLockHint(true);
      lockHintTimer.current = setTimeout(() => setShowLockHint(false), 3000);
    }
  }

  async function handleSignOut() {
    clearTimeout(saveTimer.current);
    if (worldObjects.length > 0) await saveWorldObjects(worldObjects);
    await signOut();
    navigate("/");
  }

  const memoriesMap = new Map(memories.map((m) => [m.id, m]));

  const boardChildIds = new Set(
    worldObjects.filter((o) => o.type === "board").flatMap((o) => (o.data as BoardData).childIds)
  );
  const topLevelObjects = worldObjects.filter((o) => !boardChildIds.has(o.id));

  function getChildObjects(board: WorldObject): WorldObject[] {
    const data = board.data as BoardData;
    if (data.childIds.length > 0) return worldObjects.filter((o) => data.childIds.includes(o.id));
    return [];
  }

  if (loading || !user) {
    return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#070710", fontFamily: FONT, color: "rgba(255,255,255,0.3)", fontSize: 14 }}>Loading…</div>;
  }

  if (fetchLoading) {
    const cfg = workspace ? WORKSPACE_STYLES[workspace.style] : null;
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: cfg?.bg ?? "radial-gradient(ellipse at center, #1a1a2e 0%, #0f0f1a 60%, #070710 100%)", fontFamily: FONT, gap: 16 }}>
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}
          style={{ width: 52, height: 52, background: "linear-gradient(135deg, #6366F1, #8B5CF6)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>
          {cfg?.emoji ?? "🌌"}
        </motion.div>
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, margin: 0 }}>Entering your world…</p>
      </div>
    );
  }

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", fontFamily: FONT }}>
      {/* Top bar */}
      <WorldTopBar
        workspace={workspace}
        locked={locked}
        onToggleLock={() => { setLocked((l) => !l); setShowLockHint(false); }}
        onBack={() => navigate("/app")}
      />

      {/* Lock hint banner */}
      <AnimatePresence>
        {showLockHint && (
          <LockBanner onUnlock={() => { setLocked(false); setShowLockHint(false); }} />
        )}
      </AnimatePresence>

      <InfiniteCanvas
        objects={worldObjects}
        onObjectsChange={handleObjectsChange}
        initialViewport={INITIAL_VIEWPORT}
        locked={locked}
        onAttemptDragWhileLocked={handleAttemptDrag}
        chrome={
          <>
            <WorldToolbar
              objects={worldObjects}
              onAddMemory={() => setShowModal(true)}
              onAddBoard={() => handleAddBoard()}
              onAddSticky={() => handleAddSticky()}
              locked={locked}
              onToggleLock={() => setLocked((l) => !l)}
              user={user}
              onSignOut={handleSignOut}
            />
            <ZoomControls />
            <WorldMinimap objects={worldObjects} />
          </>
        }
      >
        <WorldContextMenu
          onAddBoard={handleAddBoard}
          onAddSticky={handleAddSticky}
          onAddMemory={() => setShowModal(true)}
        >
          <div data-canvas-bg="true" style={{ position: "absolute", width: 8000, height: 6000, left: -2000, top: -2000 }} />

          {topLevelObjects.map((obj) => {
            if (obj.type === "board") {
              const data = obj.data as BoardData;
              return (
                <WorldObjectWrapper key={obj.id} obj={obj} locked={locked} onAttemptDrag={handleAttemptDrag}>
                  <BoardNode obj={obj} data={data} memoriesMap={memoriesMap} childObjects={getChildObjects(obj)} onDelete={handleDeleteMemory} onMemoryClick={setSelectedMemory} onAddMemory={() => setShowModal(true)} />
                </WorldObjectWrapper>
              );
            }
            if (obj.type === "memory") {
              const data = obj.data as MemoryData;
              return (
                <WorldObjectWrapper key={obj.id} obj={obj} locked={locked} onAttemptDrag={handleAttemptDrag}>
                  <MemoryNode data={data} memory={memoriesMap.get(data.memoryId)} onDelete={handleDeleteMemory} onClick={setSelectedMemory} />
                </WorldObjectWrapper>
              );
            }
            if (obj.type === "sticky") {
              const data = obj.data as StickyData;
              return (
                <WorldObjectWrapper key={obj.id} obj={obj} locked={locked} onAttemptDrag={handleAttemptDrag}>
                  <StickyNoteNode data={data} onDelete={() => {
                    const updated = worldObjects.filter((o) => o.id !== obj.id);
                    setWorldObjects(updated);
                    scheduleSave(updated);
                  }} />
                </WorldObjectWrapper>
              );
            }
            return null;
          })}
        </WorldContextMenu>
      </InfiniteCanvas>

      {selectedMemory && (
        <StickyNoteDetail memory={selectedMemory} onClose={() => setSelectedMemory(null)} onDelete={(id) => { handleDeleteMemory(id); setSelectedMemory(null); }} />
      )}
      {showModal && (
        <SaveMemoryModal onSave={(mem) => { handleSaveMemory(mem); }} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}
