import { useState, useEffect, useRef } from "react";
import { useNavigate, Link, useSearchParams } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../../context/AuthContext";
import {
  World, Memory, CanvasPosition,
  WorldColor, WORLD_COLOR_PRESETS, WORLD_EMOJIS,
  getWorlds, createWorld, updateWorld, deleteWorld, leaveWorld,
  getWorldMemories, addMemoryToWorld, removeMemoryFromWorld,
  generateInviteCode, joinWorldByCode,
  getCanvasPositions, saveCanvasPositions,
} from "../../lib/worlds";
import {
  BOARD_SKINS, BoardSkin, getSkin,
  SKIN_CATEGORIES, SKIN_CATEGORY_LABELS, SkinCategory,
} from "../../lib/boardSkins";
import { InfiniteCanvas } from "../components/InfiniteCanvas";
import { WorldObject as WorldObjectWrapper } from "../components/WorldObject";
import { WorldContextMenu } from "../components/WorldContextMenu";
import { SaveMemoryModal } from "../components/SaveMemoryModal";
import { StickyNoteDetail } from "../components/StickyNoteDetail";
import type { Memory as AppMemory } from "../../lib/memories";

// ─── Constants ────────────────────────────────────────────────────────────────
const F = "'Plus Jakarta Sans','Inter',-apple-system,sans-serif";
const INIT_VP = { panX: 200, panY: 100, zoom: 0.78 };
const DEFAULT_W = 900;
const DEFAULT_H = 600;

// Inject shimmer keyframe once
if (typeof document !== "undefined" && !document.getElementById("__skin-shimmer__")) {
  const s = document.createElement("style");
  s.id = "__skin-shimmer__";
  s.textContent = `@keyframes skinShimmer{0%{background-position:200% center}100%{background-position:-200% center}}`;
  document.head.appendChild(s);
}

// ─── Design tokens ─────────────────────────────────────────────────────────────
const C = {
  accent: "#6366F1", accentLight: "#EEF2FF", accentBorder: "#C7D2FE",
  border: "#E5E7EB", borderLight: "#F3F4F6",
  text: "#111827", textMid: "#374151", textMuted: "#6B7280", textFaint: "#9CA3AF",
  bg: "#FFFFFF", bgFaint: "#F9FAFB", bgLight: "#F3F4F6",
  danger: "#EF4444", success: "#22C55E",
};

const cssUrl = (url: string) => `url(${JSON.stringify(url)})`;

// ─── Physical sticky note colours ──────────────────────────────────────────────
const STICKIES = [
  { body: "#FEF08A", adhesive: "#D97706", lines: "rgba(161,98,7,0.1)",   text: "#78350F", shadow: "rgba(217,119,6,0.22)"  },
  { body: "#FCA5A5", adhesive: "#DC2626", lines: "rgba(185,28,28,0.1)",  text: "#7F1D1D", shadow: "rgba(220,38,38,0.22)"  },
  { body: "#86EFAC", adhesive: "#16A34A", lines: "rgba(22,101,52,0.09)", text: "#14532D", shadow: "rgba(22,163,74,0.22)"  },
  { body: "#93C5FD", adhesive: "#2563EB", lines: "rgba(37,99,235,0.09)", text: "#1E3A8A", shadow: "rgba(37,99,235,0.22)"  },
  { body: "#C4B5FD", adhesive: "#7C3AED", lines: "rgba(109,40,217,0.1)", text: "#3B0764", shadow: "rgba(124,58,237,0.22)" },
  { body: "#FDB97D", adhesive: "#EA580C", lines: "rgba(194,65,12,0.1)",  text: "#7C2D12", shadow: "rgba(234,88,12,0.22)"  },
  { body: "#D9F99D", adhesive: "#65A30D", lines: "rgba(77,124,15,0.09)", text: "#365314", shadow: "rgba(101,163,13,0.22)" },
  { body: "#FEFCE8", adhesive: "#CA8A04", lines: "rgba(161,98,7,0.08)",  text: "#713F12", shadow: "rgba(202,138,4,0.18)"  },
] as const;

const sk = (i: number) => STICKIES[i % STICKIES.length];
const TYPE_ICON: Record<string, string> = {
  article: "📄", tweet: "🐦", video: "🎬", pdf: "📑", note: "📝",
};

// ─── Shared button helpers ─────────────────────────────────────────────────────
const ib = (active = false): React.CSSProperties => ({
  width: 28, height: 28, borderRadius: 7, border: "none",
  background: active ? C.accentLight : "transparent",
  color: active ? C.accent : C.textMuted,
  display: "flex", alignItems: "center", justifyContent: "center",
  cursor: "pointer", transition: "all 0.12s", flexShrink: 0,
});
const pb = (): React.CSSProperties => ({
  display: "flex", alignItems: "center", gap: 6,
  fontFamily: F, fontWeight: 600, fontSize: 13, color: "#fff",
  background: "linear-gradient(135deg,#6366F1,#8B5CF6)",
  border: "none", borderRadius: 9, padding: "8px 14px",
  cursor: "pointer", boxShadow: "0 2px 8px rgba(99,102,241,0.28)",
  whiteSpace: "nowrap", transition: "opacity 0.12s",
});
const gb = (): React.CSSProperties => ({
  display: "flex", alignItems: "center", gap: 6,
  fontFamily: F, fontWeight: 500, fontSize: 12.5, color: C.textMuted,
  background: "transparent", border: "none", borderRadius: 8,
  padding: "6px 10px", cursor: "pointer",
});
const actionButton = (compact = false): React.CSSProperties => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: compact ? 6 : 8,
  padding: compact ? "7px 12px" : "9px 16px",
  fontFamily: F,
  fontWeight: 700,
  fontSize: compact ? 12 : 13,
  lineHeight: 1,
  color: "#fff",
  background: "linear-gradient(180deg,#4F7CFF 0%,#315FEE 100%)",
  border: "1px solid #2854DC",
  borderRadius: 12,
  cursor: "pointer",
  whiteSpace: "nowrap",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.28),0 3px 8px rgba(49,95,238,0.24)",
  transition: "transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease",
});
const liftAction = (el: HTMLButtonElement) => {
  el.style.transform = "translateY(-1px)";
  el.style.filter = "brightness(1.04)";
  el.style.boxShadow = "inset 0 1px 0 rgba(255,255,255,0.32),0 7px 16px rgba(49,95,238,0.3)";
};
const resetAction = (el: HTMLButtonElement) => {
  el.style.transform = "translateY(0)";
  el.style.filter = "none";
  el.style.boxShadow = "inset 0 1px 0 rgba(255,255,255,0.28),0 3px 8px rgba(49,95,238,0.24)";
};

// ─── Avatar ─────────────────────────────────────────────────────────────────────
function Av({ name, color = C.accent, size = 26, ring = false }: {
  name: string; color?: string; size?: number; ring?: boolean;
}) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", background: color,
      color: "#fff", fontFamily: F, fontWeight: 700, fontSize: size * 0.42,
      display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0,
      border: ring ? "2px solid #fff" : "none",
      boxShadow: ring ? "0 1px 4px rgba(0,0,0,0.12)" : "none",
    }}>
      {name[0].toUpperCase()}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
// CREATE WORLD MODAL — 2-step: pick board skin → fill details
// ════════════════════════════════════════════════════════════════════════════════
function CreateWorldModal({ onClose, onCreate }: {
  onClose: () => void;
  onCreate: (w: World) => void;
}) {
  const [step, setStep] = useState<"board" | "details">("board");
  const [skinId, setSkinId] = useState(BOARD_SKINS[0].id);
  const [cat, setCat] = useState<SkinCategory>("bright");
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState(WORLD_EMOJIS[0]);
  const [isTeam, setIsTeam] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const skin = getSkin(skinId);
  const skins = BOARD_SKINS.filter((s) => s.category === cat);

  async function submit() {
    if (!name.trim()) return;
    setBusy(true); setErr("");
    try {
      const color: WorldColor = skin.noteStyle === "dark"
        ? { bg: "#1E293B", border: "#334155", dot: skin.accent }
        : { bg: skin.accent + "1A", border: skin.accent + "40", dot: skin.accent };
      const w = await createWorld({ name: name.trim(), emoji, color, boardSkin: skinId, isTeam });
      onCreate(w);
      onClose();
    } catch (e: any) {
      setErr(e.message ?? "Failed to create world");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: C.bg, borderRadius: 24, width: 640, maxHeight: "92vh", display: "flex", flexDirection: "column", boxShadow: "0 32px 80px rgba(0,0,0,0.22)", fontFamily: F, overflow: "hidden" }}
      >
        {/* Step tabs */}
        <div style={{ display: "flex", borderBottom: `1px solid ${C.borderLight}`, padding: "0 28px", flexShrink: 0 }}>
          {([["board", "1  Choose Board"], ["details", "2  Name & Details"]] as const).map(([id, label]) => (
            <button key={id} onClick={() => id === "details" && setStep("details")}
              style={{ padding: "16px 0", marginRight: 28, background: "none", border: "none", cursor: "pointer", fontFamily: F, fontWeight: 700, fontSize: 13.5, color: step === id ? C.accent : C.textFaint, borderBottom: step === id ? `2.5px solid ${C.accent}` : "2.5px solid transparent", transition: "all 0.15s" }}>
              {label}
            </button>
          ))}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "22px 28px" }}>
          {step === "board" ? (
            <>
              <p style={{ fontFamily: F, fontSize: 13, color: C.textMuted, margin: "0 0 16px" }}>
                Your memories will appear as sticky notes pinned on this board background.
              </p>

              {/* Category tabs */}
              <div style={{ display: "flex", gap: 7, marginBottom: 16, flexWrap: "wrap" }}>
                {SKIN_CATEGORIES.map((c) => (
                  <button key={c} onClick={() => setCat(c)}
                    style={{ padding: "5px 13px", borderRadius: 20, border: cat === c ? `1.5px solid ${C.accent}` : `1.5px solid ${C.border}`, background: cat === c ? C.accentLight : C.bgFaint, fontFamily: F, fontWeight: 600, fontSize: 12, color: cat === c ? C.accent : C.textMuted, cursor: "pointer" }}>
                    {SKIN_CATEGORY_LABELS[c]}
                  </button>
                ))}
              </div>

              {/* Board grid */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                {skins.map((s) => {
                  const sel = skinId === s.id;
                  return (
                    <button key={s.id} onClick={() => setSkinId(s.id)}
                      style={{
                        padding: 0, border: sel ? `3px solid ${C.accent}` : "3px solid transparent",
                        borderRadius: 14, overflow: "hidden", cursor: "pointer", background: "none",
                        boxShadow: sel ? `0 0 0 1px ${C.accent},0 4px 18px rgba(99,102,241,0.2)` : "0 2px 8px rgba(0,0,0,0.1)",
                        transition: "all 0.14s", position: "relative",
                      }}>
                      {/* Thumbnail */}
                      <div style={{ height: 86, backgroundImage: cssUrl(s.image), backgroundSize: "cover", backgroundPosition: "center" }}>
                        {!s.image && (
                          <div style={{ width: "100%", height: "100%", background: C.bgLight, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🎨</div>
                        )}
                      </div>
                      <div style={{ padding: "7px 10px", background: "#fff", textAlign: "left" }}>
                        <p style={{ fontFamily: F, fontWeight: 700, fontSize: 11.5, color: C.text, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.label}</p>
                      </div>
                      {sel && (
                        <div style={{ position: "absolute", top: 6, right: 6, width: 22, height: 22, borderRadius: "50%", background: C.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1.5 5L4 7.5 8.5 2" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Preview strip */}
              {skin.image && (
                <div style={{ marginTop: 16, borderRadius: 12, overflow: "hidden", height: 64, backgroundImage: cssUrl(skin.image), backgroundSize: "cover", backgroundPosition: "center", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ background: "rgba(0,0,0,0.38)", backdropFilter: "blur(2px)", borderRadius: 8, padding: "5px 16px" }}>
                    <span style={{ fontFamily: F, fontWeight: 700, fontSize: 13, color: "#fff" }}>Selected: {skin.label}</span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Live board preview */}
              {skin.image && (
                <div style={{ borderRadius: 14, overflow: "hidden", height: 82, backgroundImage: cssUrl(skin.image), backgroundSize: "cover", backgroundPosition: "center", marginBottom: 20, position: "relative", display: "flex", alignItems: "center", padding: "0 16px", gap: 10 }}>
                  <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.28)" }} />
                  <span style={{ fontSize: 24, position: "relative", zIndex: 1 }}>{emoji}</span>
                  <span style={{ fontFamily: F, fontWeight: 800, fontSize: 18, color: "#fff", position: "relative", zIndex: 1, textShadow: "0 1px 6px rgba(0,0,0,0.5)" }}>
                    {name || "Your World Name"}
                  </span>
                </div>
              )}

              {/* Name */}
              <label style={{ display: "block", fontWeight: 700, fontSize: 11, color: C.textFaint, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 7 }}>Name</label>
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="e.g. AI Research, Reading Club, Side Projects…"
                style={{ width: "100%", boxSizing: "border-box", fontFamily: F, fontWeight: 600, fontSize: 15, color: C.text, background: C.bgFaint, border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "10px 14px", outline: "none", marginBottom: 20 }}
                onFocus={(e) => (e.target.style.borderColor = C.accent)}
                onBlur={(e) => (e.target.style.borderColor = C.border)}
              />

              {/* Emoji */}
              <label style={{ display: "block", fontWeight: 700, fontSize: 11, color: C.textFaint, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>Icon</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 20 }}>
                {WORLD_EMOJIS.map((e) => (
                  <button key={e} onClick={() => setEmoji(e)}
                    style={{ width: 34, height: 34, borderRadius: 9, border: emoji === e ? `2px solid ${C.accent}` : `2px solid ${C.borderLight}`, background: emoji === e ? C.accentLight : C.bgFaint, fontSize: 16, cursor: "pointer" }}>
                    {e}
                  </button>
                ))}
              </div>

              {/* Type */}
              <label style={{ display: "block", fontWeight: 700, fontSize: 11, color: C.textFaint, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>Type</label>
              <div style={{ display: "flex", gap: 8 }}>
                {[{ v: false, label: "Personal 👤", sub: "Just for you" }, { v: true, label: "Team 👥", sub: "Invite collaborators" }].map(({ v, label, sub }) => (
                  <button key={label} onClick={() => setIsTeam(v)}
                    style={{ flex: 1, padding: "10px 14px", borderRadius: 12, border: isTeam === v ? `2px solid ${C.accent}` : `2px solid ${C.borderLight}`, background: isTeam === v ? C.accentLight : C.bgFaint, cursor: "pointer", textAlign: "left" }}>
                    <p style={{ fontFamily: F, fontWeight: 700, fontSize: 13, color: isTeam === v ? C.accent : C.textMid, margin: "0 0 2px" }}>{label}</p>
                    <p style={{ fontFamily: F, fontSize: 11, color: C.textFaint, margin: 0 }}>{sub}</p>
                  </button>
                ))}
              </div>
              {err && <p style={{ fontFamily: F, fontSize: 12.5, color: C.danger, marginTop: 12 }}>{err}</p>}
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: "16px 28px 22px", borderTop: `1px solid ${C.borderLight}`, display: "flex", gap: 10, flexShrink: 0 }}>
          {step === "board" ? (
            <>
              <button onClick={onClose} style={{ flex: 1, padding: "11px", fontFamily: F, fontWeight: 600, fontSize: 13.5, color: C.textMuted, background: C.bgLight, border: "none", borderRadius: 10, cursor: "pointer" }}>Cancel</button>
              <button onClick={() => setStep("details")} style={{ flex: 2, ...pb(), justifyContent: "center", padding: "11px 0", fontSize: 13.5 }}>
                Next: Name Your World →
              </button>
            </>
          ) : (
            <>
              <button onClick={() => setStep("board")} style={{ flex: 1, padding: "11px", fontFamily: F, fontWeight: 600, fontSize: 13.5, color: C.textMuted, background: C.bgLight, border: "none", borderRadius: 10, cursor: "pointer" }}>← Back</button>
              <button onClick={submit} disabled={!name.trim() || busy}
                style={{ flex: 2, ...pb(), justifyContent: "center", padding: "11px 0", fontSize: 13.5, opacity: name.trim() && !busy ? 1 : 0.5 }}>
                {busy ? "Creating…" : "Create World ✦"}
              </button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
// INVITE MODAL
// ════════════════════════════════════════════════════════════════════════════════
function InviteModal({ world, onClose }: { world: World; onClose: () => void }) {
  const [code, setCode] = useState(world.inviteCode ?? "");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function generate() {
    setBusy(true);
    try { const r = await generateInviteCode(world.id); setCode(r.code); }
    finally { setBusy(false); }
  }

  function copy() { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(5px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: C.bg, borderRadius: 20, padding: "28px", width: 420, boxShadow: "0 24px 64px rgba(0,0,0,0.15)", fontFamily: F }}
      >
        <h2 style={{ fontWeight: 800, fontSize: 20, color: C.text, margin: "0 0 4px", letterSpacing: "-0.03em" }}>Invite to {world.name}</h2>
        <p style={{ fontSize: 13, color: C.textMuted, margin: "0 0 22px" }}>Share this code. Teammates enter it to join your world.</p>

        {code ? (
          <>
            <div style={{ background: C.bgFaint, border: `2px dashed ${C.border}`, borderRadius: 12, padding: "18px", textAlign: "center", marginBottom: 14 }}>
              <p style={{ fontFamily: "'Inter',monospace", fontWeight: 900, fontSize: 30, color: C.text, margin: 0, letterSpacing: "0.14em" }}>{code}</p>
              <p style={{ fontFamily: F, fontSize: 11, color: C.textFaint, margin: "6px 0 0" }}>Valid for 7 days</p>
            </div>
            <button onClick={copy} style={{ ...pb(), width: "100%", justifyContent: "center", padding: "11px 0", background: copied ? "#16A34A" : "linear-gradient(135deg,#6366F1,#8B5CF6)" }}>
              {copied ? "✓ Copied!" : "Copy Code"}
            </button>
          </>
        ) : (
          <div style={{ background: C.bgFaint, border: `1.5px solid ${C.border}`, borderRadius: 12, padding: "24px", textAlign: "center", marginBottom: 14 }}>
            <button onClick={generate} disabled={busy} style={{ ...pb(), margin: "0 auto" }}>
              {busy ? "Generating…" : "Generate Invite Code"}
            </button>
          </div>
        )}

        {world.members.length > 0 && (
          <div style={{ borderTop: `1px solid ${C.borderLight}`, paddingTop: 16, marginTop: 14 }}>
            <p style={{ fontFamily: F, fontWeight: 700, fontSize: 10.5, color: C.textFaint, textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 10px" }}>Members ({world.members.length})</p>
            {world.members.map((m) => (
              <div key={m.userId} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <Av name={m.name} color={m.role === "owner" ? C.accent : "#6B7280"} size={28} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontFamily: F, fontWeight: 600, fontSize: 12.5, color: C.text, margin: 0 }}>{m.name}</p>
                  <p style={{ fontFamily: F, fontSize: 11, color: C.textFaint, margin: 0 }}>{m.email}</p>
                </div>
                <span style={{ fontFamily: F, fontSize: 10, fontWeight: 600, color: m.role === "owner" ? C.accent : C.textFaint, background: m.role === "owner" ? C.accentLight : C.bgLight, borderRadius: 6, padding: "2px 8px" }}>{m.role}</span>
              </div>
            ))}
          </div>
        )}
        <button onClick={onClose} style={{ ...gb(), width: "100%", justifyContent: "center", marginTop: 10, color: C.textFaint }}>Close</button>
      </motion.div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
// JOIN WORLD MODAL
// ════════════════════════════════════════════════════════════════════════════════
function JoinModal({ onClose, onJoined }: { onClose: () => void; onJoined: (w: World) => void }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function join() {
    if (!code.trim()) return;
    setBusy(true); setErr("");
    try { const w = await joinWorldByCode(code.trim()); onJoined(w); onClose(); }
    catch (e: any) { setErr(e.message ?? "Invalid code"); }
    finally { setBusy(false); }
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(5px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: C.bg, borderRadius: 20, padding: "28px", width: 380, boxShadow: "0 24px 64px rgba(0,0,0,0.15)", fontFamily: F }}
      >
        <h2 style={{ fontWeight: 800, fontSize: 20, color: C.text, margin: "0 0 4px", letterSpacing: "-0.03em" }}>Join a World</h2>
        <p style={{ fontSize: 13, color: C.textMuted, margin: "0 0 22px" }}>Enter the invite code shared by your teammate.</p>
        <input autoFocus value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} onKeyDown={(e) => e.key === "Enter" && join()}
          placeholder="e.g. ABC1XY"
          style={{ width: "100%", boxSizing: "border-box", fontFamily: "'Inter',monospace", fontSize: 22, fontWeight: 800, letterSpacing: "0.15em", color: C.text, background: C.bgFaint, border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "12px 14px", outline: "none", textAlign: "center", marginBottom: 14 }}
          onFocus={(e) => (e.target.style.borderColor = C.accent)}
          onBlur={(e) => (e.target.style.borderColor = C.border)}
        />
        {err && <p style={{ fontFamily: F, fontSize: 12.5, color: C.danger, marginBottom: 12, textAlign: "center" }}>{err}</p>}
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "10px", fontFamily: F, fontWeight: 600, fontSize: 13.5, color: C.textMuted, background: C.bgLight, border: "none", borderRadius: 10, cursor: "pointer" }}>Cancel</button>
          <button onClick={join} disabled={!code.trim() || busy}
            style={{ flex: 2, ...pb(), justifyContent: "center", padding: "11px 0", fontSize: 13.5, opacity: code.trim() && !busy ? 1 : 0.5 }}>
            {busy ? "Joining…" : "Join →"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
// PHYSICAL STICKY NOTE
// ════════════════════════════════════════════════════════════════════════════════
function StickyNote({ memory, idx, freewill, worldId, worlds, onOpen, onMove, onDelete, zoom }: {
  memory: Memory; idx: number; freewill: boolean; worldId: string;
  worlds: World[];
  onOpen: (m: Memory) => void;
  onMove: (memId: string, toWorldId: string) => void;
  onDelete: (memId: string) => void;
  zoom: number;
}) {
  const [hov, setHov] = useState(false);
  const [moveOpen, setMoveOpen] = useState(false);
  const col = sk(idx);

  // Deterministic tilt from memory id last char
  const tilt = ((memory.id.charCodeAt(memory.id.length - 1) % 13) - 6) * 0.45;

  // Abstract dot at extreme zoom-out
  if (zoom < 0.3) {
    return <div style={{ width: 28, height: 28, borderRadius: 5, background: col.body, border: `2px solid ${col.adhesive}`, flexShrink: 0 }} />;
  }

  // Compact pill at medium zoom
  if (zoom < 0.55) {
    return (
      <div data-no-drag="true" onClick={() => onOpen(memory)}
        style={{ width: 82, overflow: "hidden", borderRadius: "3px 3px 3px 3px", cursor: "pointer", flexShrink: 0, transform: `rotate(${tilt}deg)`, boxShadow: `1px 3px 10px ${col.shadow}` }}>
        <div style={{ height: 7, background: col.adhesive }} />
        <div style={{ backgroundColor: col.body, padding: "5px 6px 7px", backgroundImage: `repeating-linear-gradient(transparent,transparent 15px,${col.lines} 15px,${col.lines} 16px)`, backgroundPosition: "0 8px" }}>
          <div style={{ fontSize: 12, marginBottom: 3 }}>{TYPE_ICON[memory.type] ?? "📌"}</div>
          <p style={{ fontFamily: F, fontWeight: 700, fontSize: 9.5, color: col.text, margin: 0, lineHeight: 1.25, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{memory.title}</p>
        </div>
      </div>
    );
  }

  // Full physical sticky note
  return (
    <div data-no-drag="true" style={{ position: "relative", flexShrink: 0 }}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => { setHov(false); setMoveOpen(false); }}>

      {/* Stack: 2 ghost notes behind */}
      <div style={{ position: "absolute", inset: 0, background: col.body, filter: "brightness(0.85)", borderRadius: "0 0 3px 3px", transform: `translate(3px,5px) rotate(${tilt + 2}deg)`, zIndex: 0 }} />
      <div style={{ position: "absolute", inset: 0, background: col.body, filter: "brightness(0.92)", borderRadius: "0 0 3px 3px", transform: `translate(1.5px,2.5px) rotate(${tilt + 1}deg)`, zIndex: 0 }} />

      {/* Main note */}
      <motion.div
        style={{ position: "relative", zIndex: 1, width: 118, transform: `rotate(${tilt}deg)`, transformOrigin: "top center", cursor: "pointer" }}
        whileHover={{ y: -6, rotate: tilt * 0.3, scale: 1.03 }}
        transition={{ duration: 0.17, ease: "easeOut" }}
        onClick={() => onOpen(memory)}
      >
        {/* Adhesive strip */}
        <div style={{
          height: 13, backgroundColor: col.adhesive, borderRadius: "3px 3px 0 0",
          backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 5px, rgba(0,0,0,0.06) 5px, rgba(0,0,0,0.06) 6px)`,
        }} />

        {/* Paper body with ruled lines */}
        <div style={{
          backgroundColor: col.body,
          backgroundImage: `repeating-linear-gradient(transparent,transparent 18px,${col.lines} 18px,${col.lines} 19px)`,
          backgroundPosition: "0 11px",
          padding: "8px 10px 14px",
          position: "relative",
          boxShadow: `2px 6px 16px ${col.shadow}, inset 0 1px 0 rgba(255,255,255,0.6)`,
          borderRadius: "0 0 3px 3px",
        }}>
          <div style={{ fontSize: 16, marginBottom: 5, lineHeight: 1 }}>{TYPE_ICON[memory.type] ?? "📌"}</div>
          <p style={{ fontFamily: F, fontWeight: 700, fontSize: 12, color: col.text, margin: 0, lineHeight: 1.35, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", wordBreak: "break-word" }}>
            {memory.title}
          </p>
          {memory.source && (
            <p style={{ fontFamily: F, fontSize: 9.5, color: col.text, opacity: 0.5, margin: "5px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {memory.source}
            </p>
          )}
          {/* Dog-ear fold corner */}
          <div style={{ position: "absolute", bottom: 0, right: 0, width: 0, height: 0, borderStyle: "solid", borderWidth: "0 0 16px 16px", borderColor: `transparent transparent rgba(0,0,0,0.12) transparent` }} />
          <div style={{ position: "absolute", bottom: 0, right: 0, width: 0, height: 0, borderStyle: "solid", borderWidth: "0 0 15px 15px", borderColor: `transparent transparent ${col.adhesive}55 transparent` }} />
        </div>
      </motion.div>

      {/* Action buttons on hover */}
      <AnimatePresence>
        {hov && (
          <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ duration: 0.1 }}
            style={{ position: "absolute", top: -11, right: -9, display: "flex", gap: 3, zIndex: 20 }}>
            {freewill && (
              <div style={{ position: "relative" }}>
                <button onClick={(e) => { e.stopPropagation(); setMoveOpen((o) => !o); }} title="Move to another world"
                  style={{ width: 22, height: 22, borderRadius: "50%", border: "none", background: "#fff", boxShadow: "0 2px 8px rgba(0,0,0,0.2)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: C.accent }}>
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5h6M6 3l2 2-2 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
                <AnimatePresence>
                  {moveOpen && (
                    <motion.div initial={{ opacity: 0, scale: 0.9, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.1 }}
                      onClick={(e) => e.stopPropagation()}
                      style={{ position: "absolute", top: "calc(100% + 5px)", right: 0, zIndex: 9999, background: C.bg, border: `1px solid ${C.border}`, borderRadius: 12, boxShadow: "0 8px 24px rgba(0,0,0,0.14)", padding: 6, minWidth: 172 }}>
                      <p style={{ fontFamily: F, fontSize: 10, fontWeight: 700, color: C.textFaint, textTransform: "uppercase", letterSpacing: "0.06em", padding: "4px 8px 6px", margin: 0 }}>Move to</p>
                      {worlds.filter((w) => w.id !== worldId).map((w) => (
                        <button key={w.id} onClick={() => { onMove(memory.id, w.id); setMoveOpen(false); }}
                          style={{ ...gb(), width: "100%", justifyContent: "flex-start", padding: "7px 10px", gap: 8 }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = C.bgFaint)}
                          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                        >
                          <span style={{ fontSize: 14 }}>{w.emoji}</span>
                          <span style={{ fontFamily: F, fontSize: 12.5, fontWeight: 500, color: C.textMid }}>{w.name}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
            <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete this memory?")) onDelete(memory.id); }} title="Delete"
              style={{ width: 22, height: 22, borderRadius: "50%", border: "none", background: "#fff", boxShadow: "0 2px 8px rgba(0,0,0,0.2)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: C.danger }}>
              <svg width="9" height="9" viewBox="0 0 9 9" fill="none"><path d="M1 1l7 7M8 1L1 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
// BOARD CARD — uses board image as full background, notes as physical sticky notes
// ════════════════════════════════════════════════════════════════════════════════
function BoardCard({ world, memories, allWorlds, freewill, onOpen, onAddMemory, onDeleteMemory, onMoveMemory, onRename, onDelete, onInvite, zoom }: {
  world: World; memories: Memory[]; allWorlds: World[]; freewill: boolean;
  onOpen: (m: Memory) => void;
  onAddMemory: (worldId: string) => void;
  onDeleteMemory: (worldId: string, memId: string) => void;
  onMoveMemory: (memId: string, fromWorldId: string, toWorldId: string) => void;
  onRename: (worldId: string, name: string) => void;
  onDelete: (worldId: string) => void;
  onInvite: (w: World) => void;
  zoom: number;
}) {
  const [hov, setHov] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [nameVal, setNameVal] = useState(world.name);
  const [imgLoaded, setImgLoaded] = useState(false);

  const skin = getSkin(world.boardSkin ?? BOARD_SKINS[0].id);
  const light = skin.noteStyle === "light";
  const hdrBg   = light ? "rgba(0,0,0,0.38)"   : "rgba(255,255,255,0.55)";
  const hdrText  = light ? "rgba(255,255,255,0.97)" : "rgba(0,0,0,0.85)";
  const btnBg    = light ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.08)";
  const btnColor = light ? "rgba(255,255,255,0.9)"  : "rgba(0,0,0,0.65)";
  const ftrBg    = light ? "rgba(0,0,0,0.3)"   : "rgba(255,255,255,0.45)";
  const ftrText  = light ? "rgba(255,255,255,0.8)"  : "rgba(0,0,0,0.6)";

  function handleImgLoad() {
    setImgLoaded(true);
  }

  // Abstract thumbnail at extreme zoom-out
  if (zoom < 0.25) {
    return (
      <div style={{ width: "100%", height: "100%", borderRadius: 18, overflow: "hidden", boxShadow: "0 4px 18px rgba(0,0,0,0.14)", position: "relative" }}>
        {/* Shimmer while image loads */}
        {!imgLoaded && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#1e1e2e 25%,#2a2a3e 50%,#1e1e2e 75%)", backgroundSize: "400% 100%", animation: "skinShimmer 1.5s linear infinite" }} />}
        {skin.image && (
          <img src={skin.image} alt="" onLoad={handleImgLoad}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", opacity: imgLoaded ? 1 : 0, transition: "opacity 0.3s ease" }} />
        )}
        {!skin.image && <div style={{ position: "absolute", inset: 0, background: "#EEF2FF" }} />}
        {/* Overlay */}
        <div style={{ position: "absolute", inset: 0, background: skin.overlay, pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.32)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 5 }}>
          <span style={{ fontSize: 28 }}>{world.emoji}</span>
          <p style={{ fontFamily: F, fontWeight: 800, fontSize: 13, color: "#fff", margin: "5px 0 2px", textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}>{world.name}</p>
          <p style={{ fontFamily: F, fontSize: 10, color: "rgba(255,255,255,0.7)", margin: 0 }}>{memories.length} memories</p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{ width: "100%", height: "100%", borderRadius: 16, overflow: "hidden", display: "flex", flexDirection: "column", position: "relative", boxShadow: hov ? "0 20px 56px rgba(0,0,0,0.24)" : "0 4px 20px rgba(0,0,0,0.13)", transition: "box-shadow 0.2s" }}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => { setHov(false); setMenuOpen(false); }}
    >
      {/* Shimmer skeleton while image loads */}
      {!imgLoaded && (
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#1e1e2e 25%,#2a2a3e 50%,#1e1e2e 75%)", backgroundSize: "400% 100%", animation: "skinShimmer 1.5s linear infinite" }} />
      )}

      {/* Board background: <img> with object-fit cover, fades in on load */}
      {skin.image && (
        <img
          src={skin.image}
          alt=""
          onLoad={handleImgLoad}
          style={{
            position: "absolute", inset: 0,
            width: "100%", height: "100%",
            objectFit: "cover", objectPosition: "center",
            opacity: imgLoaded ? 1 : 0,
            transition: "opacity 0.3s ease",
          }}
        />
      )}
      {!skin.image && <div style={{ position: "absolute", inset: 0, background: "#EEF2FF" }} />}

      {/* Overlay — purely cosmetic, never captures pointer events */}
      <div style={{ position: "absolute", inset: 0, background: skin.overlay, pointerEvents: "none" }} />

      {/* All board content sits at z-index 5, above image and overlay */}
      <div style={{ position: "absolute", inset: 0, zIndex: 5, display: "flex", flexDirection: "column" }}>

        {/* Glass header */}
        <div style={{ padding: "10px 12px 9px", display: "flex", alignItems: "center", gap: 8, flexShrink: 0, background: hdrBg, backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}>
          <span style={{ fontSize: zoom > 0.65 ? 16 : 13 }}>{world.emoji}</span>
          {editing ? (
            <input autoFocus data-no-drag="true" value={nameVal}
              onChange={(e) => setNameVal(e.target.value)}
              onBlur={() => { onRename(world.id, nameVal); setEditing(false); }}
              onKeyDown={(e) => { if (e.key === "Enter") { onRename(world.id, nameVal); setEditing(false); } if (e.key === "Escape") setEditing(false); }}
              style={{ flex: 1, fontFamily: F, fontWeight: 800, fontSize: zoom > 0.65 ? 13.5 : 11, color: hdrText, background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", outline: "none", borderRadius: 5, padding: "2px 6px" }}
            />
          ) : (
            <span style={{ fontFamily: F, fontWeight: 800, fontSize: zoom > 0.65 ? 13.5 : 11, color: hdrText, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textShadow: light ? "0 1px 4px rgba(0,0,0,0.4)" : "none" }}>
              {world.name}
            </span>
          )}

          {world.isTeam && zoom > 0.5 && (
            <span style={{ fontFamily: F, fontSize: 9, fontWeight: 700, color: hdrText, background: "rgba(255,255,255,0.2)", borderRadius: 5, padding: "2px 8px", flexShrink: 0, letterSpacing: "0.04em" }}>👥 TEAM</span>
          )}

          <div style={{ display: "flex", gap: 3, flexShrink: 0 }}>
            <button data-no-drag="true" onClick={(e) => { e.stopPropagation(); onAddMemory(world.id); }} title="Pin a memory"
              style={{ width: 26, height: 26, borderRadius: 7, border: "none", background: btnBg, color: btnColor, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", backdropFilter: "blur(4px)" }}>
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none"><path d="M5.5 1v9M1 5.5h9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
            </button>
            <div style={{ position: "relative" }}>
              <button data-no-drag="true" onClick={(e) => { e.stopPropagation(); setMenuOpen((o) => !o); }}
                style={{ width: 26, height: 26, borderRadius: 7, border: "none", background: menuOpen ? "rgba(99,102,241,0.55)" : btnBg, color: menuOpen ? "#fff" : btnColor, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", backdropFilter: "blur(4px)" }}>
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><circle cx="2.5" cy="6.5" r="1.1" fill="currentColor"/><circle cx="6.5" cy="6.5" r="1.1" fill="currentColor"/><circle cx="10.5" cy="6.5" r="1.1" fill="currentColor"/></svg>
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.1 }}
                    onClick={(e) => e.stopPropagation()}
                    style={{ position: "absolute", top: "calc(100%+4px)", right: 0, zIndex: 9999, background: C.bg, border: `1px solid ${C.border}`, borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.14)", overflow: "hidden", minWidth: 164 }}>
                    {[
                      { label: "Rename", fn: () => { setNameVal(world.name); setEditing(true); setMenuOpen(false); } },
                      { label: "Pin a memory", fn: () => { onAddMemory(world.id); setMenuOpen(false); } },
                      ...(world.isTeam ? [{ label: "Invite members", fn: () => { onInvite(world); setMenuOpen(false); } }] : []),
                    ].map(({ label, fn }) => (
                      <button key={label} onClick={fn}
                        style={{ width: "100%", textAlign: "left", padding: "9px 14px", fontFamily: F, fontWeight: 500, fontSize: 12.5, color: C.textMid, background: "none", border: "none", cursor: "pointer" }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = C.bgFaint)}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                      >{label}</button>
                    ))}
                    <div style={{ height: 1, background: C.borderLight }} />
                    <button onClick={() => { if (confirm(`Delete "${world.name}"?`)) { onDelete(world.id); setMenuOpen(false); } }}
                      style={{ width: "100%", textAlign: "left", padding: "9px 14px", fontFamily: F, fontWeight: 500, fontSize: 12.5, color: C.danger, background: "none", border: "none", cursor: "pointer" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#FEF2F2")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >Delete world</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Team members strip */}
        {world.isTeam && world.members.length > 0 && zoom > 0.55 && (
          <div style={{ padding: "5px 12px", display: "flex", alignItems: "center", gap: 6, background: light ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.3)", backdropFilter: "blur(4px)" }}>
            <div style={{ display: "flex" }}>
              {world.members.slice(0, 5).map((m, i) => (
                <div key={m.userId} style={{ marginLeft: i === 0 ? 0 : -5, zIndex: 5 - i }}>
                  <Av name={m.name} color={m.role === "owner" ? skin.accent : "#6B7280"} size={17} ring />
                </div>
              ))}
            </div>
            <span style={{ fontFamily: F, fontSize: 10, color: hdrText, opacity: 0.85 }}>{world.members.length} member{world.members.length !== 1 ? "s" : ""}</span>
          </div>
        )}

        {/* Sticky notes pinned on the board */}
        <div style={{ flex: 1, padding: "16px 14px 14px", display: "flex", flexWrap: "wrap", gap: 16, alignContent: "flex-start", overflowY: "auto" }}>
          {memories.map((mem, i) => (
            <StickyNote
              key={mem.id} memory={mem} idx={i}
              freewill={freewill} worldId={world.id} worlds={allWorlds}
              onOpen={onOpen}
              onMove={onMoveMemory}
              onDelete={(id) => onDeleteMemory(world.id, id)}
              zoom={zoom}
            />
          ))}
          {memories.length === 0 && zoom > 0.42 && (
            <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, paddingTop: 16 }}>
              <span style={{ fontSize: 28 }}>{world.emoji}</span>
              <p style={{ fontFamily: F, fontSize: 12, color: hdrText, margin: 0, opacity: 0.8, textShadow: light ? "0 1px 4px rgba(0,0,0,0.5)" : "none" }}>No memories pinned yet</p>
              <button data-no-drag="true" onClick={(e) => { e.stopPropagation(); onAddMemory(world.id); }}
                style={actionButton(true)}
                onMouseEnter={(e) => liftAction(e.currentTarget)}
                onMouseLeave={(e) => resetAction(e.currentTarget)}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M6 1.5v9M1.5 6h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
                Pin memory
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        {memories.length > 0 && zoom > 0.5 && (
          <div style={{ padding: "5px 12px 8px", background: ftrBg, backdropFilter: "blur(6px)", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
            <span style={{ fontFamily: F, fontSize: 10, color: ftrText }}>{memories.length} {memories.length === 1 ? "memory" : "memories"}</span>
            <span style={{ fontSize: 12 }}>{world.emoji}</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
// SIDEBAR
// ════════════════════════════════════════════════════════════════════════════════
function Sidebar({ worlds, activeId, onSelect, onNew, onJoin, onInvite, user, onSignOut }: {
  worlds: World[]; activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onJoin: () => void;
  onInvite: (w: World) => void;
  user: { name: string; email: string };
  onSignOut: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const personal = worlds.filter((w) => !w.isTeam);
  const team     = worlds.filter((w) =>  w.isTeam);

  return (
    <div style={{ width: 218, flexShrink: 0, height: "100%", background: C.bg, borderRight: `1px solid ${C.borderLight}`, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ flex: 1, overflowY: "auto", padding: "10px 0 4px" }}>

        {/* MY WORLDS */}
        <div style={{ padding: "2px 12px 4px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 4px 6px" }}>
            <span style={{ fontFamily: F, fontWeight: 700, fontSize: 10, color: C.textFaint, letterSpacing: "0.08em", textTransform: "uppercase" }}>My Worlds</span>
            <button onClick={onNew} title="Create world"
              style={{ ...ib(), width: 22, height: 22, borderRadius: 6 }}
              onMouseEnter={(e) => (e.currentTarget.style.background = C.accentLight)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M5 1v8M1 5h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            </button>
          </div>

          {personal.length === 0 ? (
            <button onClick={onNew} style={{ ...gb(), width: "100%", justifyContent: "flex-start", padding: "6px 8px", color: C.textFaint }}
              onMouseEnter={(e) => (e.currentTarget.style.background = C.bgFaint)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none"><path d="M5.5 1v9M1 5.5h9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
              Create your first world
            </button>
          ) : personal.map((w) => {
            const active = activeId === w.id;
            const skin = getSkin(w.boardSkin ?? "");
            return (
              <div key={w.id} style={{ display: "flex", alignItems: "center", gap: 1, marginBottom: 1 }}>
                <button onClick={() => onSelect(w.id)} style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", borderRadius: 8, border: "none", background: active ? C.accentLight : "transparent", cursor: "pointer", transition: "background 0.12s", outline: active ? `1.5px solid ${C.accentBorder}` : "none" }}
                  onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = C.bgFaint; }}
                  onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}
                >
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: skin.accent, flexShrink: 0 }} />
                  <span style={{ fontSize: 12, flexShrink: 0 }}>{w.emoji}</span>
                  <span style={{ fontFamily: F, fontWeight: active ? 600 : 500, fontSize: 13, color: active ? C.accent : C.textMid, flex: 1, textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{w.name}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* TEAM WORLDS */}
        {team.length > 0 && (
          <>
            <div style={{ height: 1, background: C.borderLight, margin: "8px 0" }} />
            <div style={{ padding: "2px 12px 4px" }}>
              <span style={{ fontFamily: F, fontWeight: 700, fontSize: 10, color: C.textFaint, letterSpacing: "0.08em", textTransform: "uppercase", display: "block", padding: "4px 4px 6px" }}>Team Worlds</span>
              {team.map((w) => {
                const active = activeId === w.id;
                const skin = getSkin(w.boardSkin ?? "");
                return (
                  <div key={w.id}>
                    <div style={{ display: "flex", alignItems: "center", gap: 1, marginBottom: 1 }}>
                      <button onClick={() => onSelect(w.id)} style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", borderRadius: 8, border: "none", background: active ? C.accentLight : "transparent", cursor: "pointer", transition: "background 0.12s" }}
                        onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = C.bgFaint; }}
                        onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}
                      >
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: skin.accent }} />
                        <span style={{ fontSize: 12 }}>{w.emoji}</span>
                        <span style={{ fontFamily: F, fontWeight: active ? 600 : 500, fontSize: 13, color: active ? C.accent : C.textMid, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{w.name}</span>
                      </button>
                      <button onClick={() => onInvite(w)} title="Invite to this world" style={{ ...ib(), width: 22, height: 22, borderRadius: 6, flexShrink: 0 }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = C.accentLight)}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                      >
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M7 3a2 2 0 11-4 0 2 2 0 014 0zM1 8.5C1 7 2.5 6 5 6s4 1 4 2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/><path d="M8 3.5v3M9.5 5H6.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
                      </button>
                    </div>
                    {w.members.length > 1 && (
                      <div style={{ display: "flex", paddingLeft: 24, marginBottom: 5 }}>
                        {w.members.slice(0, 4).map((m, i) => (
                          <div key={m.userId} style={{ marginLeft: i === 0 ? 0 : -5, zIndex: 4 - i }}>
                            <Av name={m.name} color={m.role === "owner" ? (w.color?.dot ?? C.accent) : "#9CA3AF"} size={16} ring />
                          </div>
                        ))}
                        {w.members.length > 4 && <span style={{ fontFamily: F, fontSize: 9, color: C.textFaint, marginLeft: 4, alignSelf: "center" }}>+{w.members.length - 4}</span>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        <div style={{ height: 1, background: C.borderLight, margin: "8px 0" }} />

        {/* JOIN */}
        <div style={{ padding: "2px 12px 4px" }}>
          <button onClick={onJoin} style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "7px 8px", borderRadius: 8, background: "transparent", border: "none", cursor: "pointer" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = C.bgFaint)}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <div style={{ width: 22, height: 22, borderRadius: 6, border: `1.5px dashed ${C.textFaint}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5h6M6 3l2 2-2 2" stroke={C.textFaint} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span style={{ fontFamily: F, fontWeight: 500, fontSize: 12.5, color: C.textFaint }}>Join a world</span>
          </button>
        </div>
      </div>

      {/* Bottom: CTA + user */}
      <div style={{ padding: "10px 12px 12px", borderTop: `1px solid ${C.borderLight}` }}>
        <div style={{ background: "linear-gradient(135deg,#EEF2FF,#F5F3FF)", border: `1px solid ${C.accentBorder}`, borderRadius: 12, padding: "12px 14px", marginBottom: 10 }}>
          <p style={{ fontFamily: F, fontWeight: 700, fontSize: 12, color: "#4338CA", margin: "0 0 2px" }}>Create a team world</p>
          <p style={{ fontFamily: F, fontSize: 11, color: "#818CF8", margin: "0 0 10px" }}>Invite collaborators to share knowledge</p>
          <button
            onClick={onNew}
            style={{ ...actionButton(true), width: "100%" }}
            onMouseEnter={(e) => liftAction(e.currentTarget)}
            onMouseLeave={(e) => resetAction(e.currentTarget)}
          >
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <circle cx="5" cy="4" r="2" stroke="currentColor" strokeWidth="1.35"/>
              <path d="M1.5 10c.25-2 1.6-3 3.5-3s3.25 1 3.5 3M10 3.5v4M8 5.5h4" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round"/>
            </svg>
            New Team World
          </button>
        </div>
        <div style={{ position: "relative" }}>
          <button onClick={() => setMenuOpen((o) => !o)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "7px 8px", borderRadius: 9, background: "transparent", border: "none", cursor: "pointer" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = C.bgFaint)}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <Av name={user.name} size={28} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontFamily: F, fontWeight: 600, fontSize: 12.5, color: C.text, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</p>
              <p style={{ fontFamily: F, fontSize: 10.5, color: C.textFaint, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</p>
            </div>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ color: C.textFaint }}>
              <path d="M2 4.5l4 4 4-4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <AnimatePresence>
            {menuOpen && (
              <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.12 }}
                style={{ position: "absolute", bottom: "calc(100% + 6px)", left: 0, right: 0, background: C.bg, border: `1px solid ${C.border}`, borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.1)", overflow: "hidden", zIndex: 100 }}
              >
                <div style={{ padding: "10px 14px 8px", borderBottom: `1px solid ${C.borderLight}` }}>
                  <p style={{ fontFamily: F, fontWeight: 600, fontSize: 12.5, color: C.text, margin: 0 }}>{user.name}</p>
                  <p style={{ fontFamily: F, fontSize: 11, color: C.textFaint, margin: 0 }}>{user.email}</p>
                </div>
                <button onClick={() => { setMenuOpen(false); onSignOut(); }}
                  style={{ width: "100%", textAlign: "left", padding: "9px 14px", fontFamily: F, fontSize: 13, fontWeight: 500, color: C.danger, background: "none", border: "none", cursor: "pointer" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#FEF2F2")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >Sign out</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
// TOOLS STRIP
// ════════════════════════════════════════════════════════════════════════════════
function ToolsStrip({ zoom, freewill, onToggleFreewill, onFitAll }: {
  zoom: number; freewill: boolean; onToggleFreewill: () => void; onFitAll: () => void;
}) {
  const [active, setActive] = useState("select");
  const tools = [
    { id: "select", title: "Select", icon: <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2 2l3.5 9.5 2-4 4-2L2 2z" fill="currentColor"/></svg> },
    { id: "hand",   title: "Pan",    icon: <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 2.5V8M5 4V8M3.5 5V8m6-3.5v5.5A3.5 3.5 0 016 13 3.5 3.5 0 012.5 9.5V5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg> },
  ];

  return (
    <div style={{ width: 44, flexShrink: 0, height: "100%", background: C.bg, borderRight: `1px solid ${C.borderLight}`, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 10, gap: 2 }}>
      {tools.map(({ id, title, icon }) => (
        <button key={id} onClick={() => setActive(id)} title={title}
          style={{ ...ib(active === id), width: 32, height: 32, borderRadius: 9 }}
          onMouseEnter={(e) => { if (active !== id) e.currentTarget.style.background = C.bgFaint; }}
          onMouseLeave={(e) => { if (active !== id) e.currentTarget.style.background = "transparent"; }}
        >{icon}</button>
      ))}

      <div style={{ height: 1, width: 24, background: C.borderLight, margin: "6px 0" }} />

      {/* Freewill toggle */}
      <button onClick={onToggleFreewill} title="Freewill — move notes between worlds"
        style={{ ...ib(freewill), width: 32, height: 32, borderRadius: 9, ...(freewill ? { background: "#FEF3C7", color: "#D97706", outline: "1.5px solid #FDE68A" } : {}) }}
        onMouseEnter={(e) => { if (!freewill) e.currentTarget.style.background = C.bgFaint; }}
        onMouseLeave={(e) => { if (!freewill) e.currentTarget.style.background = "transparent"; }}
      >
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <path d="M2 9.5C3.5 11 5 11.5 6.5 11.5M6.5 11.5C8 11.5 9.5 11 11 9.5M6.5 11.5V4M6.5 4L4 6.5M6.5 4L9 6.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      <div style={{ flex: 1 }} />

      <button onClick={onFitAll} title="Fit all"
        style={{ ...ib(), width: 30, height: 30, borderRadius: 8, border: `1px solid ${C.border}`, marginBottom: 4 }}
        onMouseEnter={(e) => (e.currentTarget.style.background = C.bgFaint)}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      >
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none"><path d="M1 4V1h3M7 1h3v3M10 7v3H7M4 10H1V7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </button>
      <span style={{ fontFamily: F, fontWeight: 600, fontSize: 9, color: C.textFaint, marginBottom: 10 }}>{Math.round(zoom * 100)}%</span>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
// TOP NAV
// ════════════════════════════════════════════════════════════════════════════════
function TopNav({ onNew, freewill, onToggleFreewill, worlds, onSelect }: {
  onNew: () => void; freewill: boolean; onToggleFreewill: () => void;
  worlds: World[]; onSelect: (id: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [focused, setFocused] = useState(false);
  const results = search.trim() ? worlds.filter((w) => w.name.toLowerCase().includes(search.toLowerCase())) : [];

  return (
    <div style={{ height: 52, flexShrink: 0, background: C.bg, borderBottom: `1px solid ${C.borderLight}`, display: "flex", alignItems: "center", padding: "0 20px", gap: 12 }}>
      <Link to="/app" style={{ display: "flex", alignItems: "center", gap: 7, textDecoration: "none", flexShrink: 0 }}>
        <div style={{ width: 27, height: 27, background: "linear-gradient(135deg,#6366F1,#8B5CF6)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="2.1" fill="white"/><path d="M6 1.5v1.2M6 9.3v1.2M1.5 6h1.2M9.3 6h1.2" stroke="white" strokeWidth="1.2" strokeLinecap="round"/></svg>
        </div>
        <span style={{ fontFamily: F, fontWeight: 800, fontSize: 14.5, color: C.text, letterSpacing: "-0.03em" }}>MemoryOS</span>
      </Link>

      <div style={{ width: 1, height: 20, background: C.borderLight }} />

      <div style={{ position: "relative", flex: 1, maxWidth: 380 }}>
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: C.textFaint }}>
          <circle cx="5.5" cy="5.5" r="4" stroke="currentColor" strokeWidth="1.3"/>
          <path d="M9 9l2 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
        </svg>
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          onFocus={() => setFocused(true)} onBlur={() => setTimeout(() => setSearch(""), 150)}
          placeholder="Search your worlds…"
          style={{ width: "100%", boxSizing: "border-box", fontFamily: F, fontSize: 13, color: C.textMid, background: focused ? C.bg : C.bgFaint, border: `1.5px solid ${focused ? C.accent : C.borderLight}`, borderRadius: 10, padding: "7px 12px 7px 30px", outline: "none", transition: "all 0.15s" }}
        />
        <AnimatePresence>
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
              style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, background: C.bg, border: `1px solid ${C.border}`, borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.1)", overflow: "hidden", zIndex: 200 }}
            >
              {results.map((w) => (
                <button key={w.id} onMouseDown={() => { onSelect(w.id); setSearch(""); }}
                  style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", background: "none", border: "none", cursor: "pointer" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = C.bgFaint)}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <span style={{ fontSize: 16 }}>{w.emoji}</span>
                  <div>
                    <p style={{ fontFamily: F, fontWeight: 600, fontSize: 13, color: C.text, margin: 0 }}>{w.name}</p>
                    <p style={{ fontFamily: F, fontSize: 11, color: C.textFaint, margin: 0 }}>{w.isTeam ? "Team" : "Personal"} · {w.members.length} member{w.members.length !== 1 ? "s" : ""}</p>
                  </div>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div style={{ flex: 1 }} />

      {freewill && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#FEF3C7", border: "1.5px solid #FDE68A", borderRadius: 20, padding: "5px 12px" }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#D97706" }} />
          <span style={{ fontFamily: F, fontWeight: 600, fontSize: 11.5, color: "#D97706" }}>Freewill Mode</span>
          <button onClick={onToggleFreewill} style={{ background: "none", border: "none", cursor: "pointer", color: "#D97706", padding: 0, fontSize: 12 }}>✕</button>
        </div>
      )}

      <button onClick={onNew} style={actionButton()}
        onMouseEnter={(e) => liftAction(e.currentTarget)}
        onMouseLeave={(e) => resetAction(e.currentTarget)}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1.5v9M1.5 6h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
        New World
      </button>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
// CANVAS POSITION HELPERS
// ════════════════════════════════════════════════════════════════════════════════
function defaultPos(idx: number): { x: number; y: number } {
  const cols = 3;
  return { x: 80 + (idx % cols) * (DEFAULT_W + 80), y: 80 + Math.floor(idx / cols) * (DEFAULT_H + 80) };
}

function computeBoardSize(): { width: number; height: number } {
  return { width: DEFAULT_W, height: DEFAULT_H };
}

// ════════════════════════════════════════════════════════════════════════════════
// MAIN DASHBOARD PAGE
// ════════════════════════════════════════════════════════════════════════════════
export default function DashboardPage() {
  const { user, session, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [worlds, setWorlds] = useState<World[]>([]);
  const [worldMems, setWorldMems] = useState<Record<string, Memory[]>>({});
  const [canvasPos, setCanvasPos] = useState<CanvasPosition[]>([]);
  const [fetching, setFetching] = useState(true);

  const [showCreate, setShowCreate] = useState(false);
  const [showJoin,   setShowJoin]   = useState(false);
  const [inviteWorld, setInviteWorld] = useState<World | null>(null);
  const [addToWorldId, setAddToWorldId] = useState<string | null>(null);
  const [selMem, setSelMem] = useState<Memory | null>(null);

  const [freewill, setFreewill] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(INIT_VP.zoom);
  const [targetVP, setTargetVP] = useState<typeof INIT_VP | null>(null);
  const [loadError, setLoadError] = useState("");

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const didAutoFit = useRef(false);

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [user, loading, navigate]);

  useEffect(() => {
    if (searchParams.get("create") !== "1") return;
    setShowCreate(true);
    const next = new URLSearchParams(searchParams);
    next.delete("create");
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (!user || !session) return;
    setFetching(true);
    setLoadError("");
    didAutoFit.current = false;
    Promise.all([getWorlds(), getCanvasPositions()]).then(async ([wlds, pos]) => {
      const normalizedPos = pos.map((saved) => ({
        ...saved,
        width: DEFAULT_W,
        height: DEFAULT_H,
      }));
      setWorlds(wlds);
      setCanvasPos(normalizedPos);
      if (pos.some((saved) => saved.width !== DEFAULT_W || saved.height !== DEFAULT_H)) {
        void saveCanvasPositions(normalizedPos).catch((err) => {
          console.error("[MemoryOS] Failed to migrate board dimensions:", err);
        });
      }
      const memMap: Record<string, Memory[]> = {};
      await Promise.all(wlds.map(async (w) => { memMap[w.id] = await getWorldMemories(w.id); }));
      setWorldMems(memMap);
    }).catch((err) => {
      console.error("[MemoryOS] Failed to load worlds:", err);
      setLoadError("Could not load your worlds. Check your connection and try again.");
    }).finally(() => setFetching(false));
  }, [user?.id, session?.access_token]);

  // Auto-fit all boards into view after they first load
  useEffect(() => {
    if (fetching || didAutoFit.current || worlds.length === 0) return;
    const requestedWorld = searchParams.get("world");
    if (requestedWorld) {
      const index = worlds.findIndex((world) => world.id === requestedWorld);
      if (index >= 0) {
        didAutoFit.current = true;
        const t = setTimeout(() => flyTo(requestedWorld, index), 120);
        return () => clearTimeout(t);
      }
    }
    didAutoFit.current = true;
    // Small delay lets the canvas ref mount and measure
    const t = setTimeout(() => {
      const el = canvasRef.current;
      if (!el) return;
      const vw = el.clientWidth;
      const vh = el.clientHeight;
      const positions = worlds.map((w, i) => {
        const saved = canvasPos.find((p) => p.worldId === w.id);
        if (saved) return { x: saved.x, y: saved.y, width: DEFAULT_W, height: DEFAULT_H };
        const { width, height } = computeBoardSize();
        const d = defaultPos(i);
        return { x: d.x, y: d.y, width, height };
      });
      const pad = 80;
      const minX = Math.min(...positions.map((p) => p.x));
      const minY = Math.min(...positions.map((p) => p.y));
      const maxX = Math.max(...positions.map((p) => p.x + p.width));
      const maxY = Math.max(...positions.map((p) => p.y + p.height));
      const z = Math.min(0.92, Math.min(vw / (maxX - minX + pad * 2), vh / (maxY - minY + pad * 2)));
      const safeZ = isFinite(z) && z > 0 ? z : 0.78;
      setTargetVP({
        zoom: safeZ,
        panX: vw / 2 - (minX + (maxX - minX) / 2) * safeZ,
        panY: vh / 2 - (minY + (maxY - minY) / 2) * safeZ,
      });
      setTimeout(() => setTargetVP(null), 300);
    }, 150);
    return () => clearTimeout(t);
  }, [fetching, worlds.length, canvasPos, searchParams]);

  function getPosFor(worldId: string, idx: number) {
    const saved = canvasPos.find((p) => p.worldId === worldId);
    if (saved) return { x: saved.x, y: saved.y, width: DEFAULT_W, height: DEFAULT_H };
    const { width, height } = computeBoardSize();
    const d = defaultPos(idx);
    return { x: d.x, y: d.y, width, height };
  }

  const canvasObjs = worlds.map((w, i) => {
    const pos = getPosFor(w.id, i);
    return { id: `board-${w.id}`, type: "board" as const, x: pos.x, y: pos.y, width: pos.width, height: pos.height, zIndex: i + 1, data: { title: w.name, color: w.color?.bg ?? "#EEF2FF", borderColor: w.color?.border ?? "#C7D2FE", childIds: [] } };
  });

  function handleCanvasChange(updated: typeof canvasObjs) {
    const newPos: CanvasPosition[] = updated.map((o) => ({ worldId: o.id.replace("board-", ""), x: o.x, y: o.y, width: o.width, height: o.height }));
    setCanvasPos(newPos);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveCanvasPositions(newPos), 1000);
  }

  function flyTo(worldId: string, idx: number) {
    const pos = getPosFor(worldId, idx);
    const el = canvasRef.current;
    const vw = el?.clientWidth ?? 900;
    const vh = el?.clientHeight ?? 600;
    const z = Math.min(0.95, Math.min((vw * 0.72) / pos.width, (vh * 0.72) / pos.height));
    setTargetVP({ zoom: z, panX: vw / 2 - (pos.x + pos.width / 2) * z, panY: vh / 2 - (pos.y + pos.height / 2) * z });
    setActiveId(worldId);
    setTimeout(() => setTargetVP(null), 200);
  }

  function fitAll() {
    if (!canvasObjs.length || !canvasRef.current) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    canvasObjs.forEach((o) => { minX = Math.min(minX, o.x); minY = Math.min(minY, o.y); maxX = Math.max(maxX, o.x + o.width); maxY = Math.max(maxY, o.y + o.height); });
    const pad = 60; const vw = canvasRef.current.clientWidth; const vh = canvasRef.current.clientHeight;
    const z = Math.min(0.95, Math.min(vw / (maxX - minX + pad * 2), vh / (maxY - minY + pad * 2)));
    setTargetVP({ zoom: z, panX: vw / 2 - (minX + (maxX - minX) / 2) * z, panY: vh / 2 - (minY + (maxY - minY) / 2) * z });
    setTimeout(() => setTargetVP(null), 200);
  }

  function handleWorldCreated(w: World) {
    const idx = worlds.length;
    setWorlds((prev) => [...prev, w]);
    setWorldMems((prev) => ({ ...prev, [w.id]: [] }));
    flyTo(w.id, idx);
  }

  function handleWorldJoined(w: World) {
    setWorlds((prev) => prev.find((x) => x.id === w.id) ? prev.map((x) => x.id === w.id ? w : x) : [...prev, w]);
    if (!worldMems[w.id]) {
      getWorldMemories(w.id).then((mems) => setWorldMems((prev) => ({ ...prev, [w.id]: mems })));
    }
    flyTo(w.id, worlds.length);
  }

  async function handleSaveMemory(appMem: AppMemory) {
    if (!addToWorldId) return;
    const mem: Memory = { id: appMem.id, userId: appMem.userId, worldId: addToWorldId, title: appMem.title, content: appMem.content, url: appMem.url, type: appMem.type as Memory["type"], source: appMem.source, color: appMem.color, createdAt: appMem.createdAt };
    await addMemoryToWorld(addToWorldId, mem);
    setWorldMems((prev) => ({ ...prev, [addToWorldId]: [...(prev[addToWorldId] ?? []), mem] }));
    setAddToWorldId(null);
  }

  async function handleDeleteMemory(worldId: string, memId: string) {
    await removeMemoryFromWorld(worldId, memId);
    setWorldMems((prev) => ({ ...prev, [worldId]: (prev[worldId] ?? []).filter((m) => m.id !== memId) }));
    if (selMem?.id === memId) setSelMem(null);
  }

  async function handleMoveMemory(memId: string, fromId: string, toId: string) {
    const mem = (worldMems[fromId] ?? []).find((m) => m.id === memId);
    if (!mem) return;
    await removeMemoryFromWorld(fromId, memId);
    const moved = { ...mem, worldId: toId };
    await addMemoryToWorld(toId, moved);
    setWorldMems((prev) => ({ ...prev, [fromId]: (prev[fromId] ?? []).filter((m) => m.id !== memId), [toId]: [...(prev[toId] ?? []), moved] }));
  }

  async function handleRename(worldId: string, name: string) {
    if (!name.trim()) return;
    const updated = await updateWorld(worldId, { name: name.trim() });
    setWorlds((prev) => prev.map((w) => w.id === worldId ? updated : w));
  }

  async function handleDeleteWorld(worldId: string) {
    const w = worlds.find((x) => x.id === worldId);
    if (!w) return;
    if (w.ownerId === user?.id) await deleteWorld(worldId);
    else await leaveWorld(worldId);
    setWorlds((prev) => prev.filter((x) => x.id !== worldId));
    setWorldMems((prev) => { const n = { ...prev }; delete n[worldId]; return n; });
    if (activeId === worldId) setActiveId(null);
  }

  async function handleSignOut() {
    clearTimeout(saveTimer.current);
    await signOut();
    navigate("/");
  }

  if (loading || !user) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: C.bgFaint, fontFamily: F, color: C.textFaint }}>Loading…</div>;

  if (loadError && !fetching) return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: C.bgFaint, fontFamily: F, gap: 14 }}>
      <div style={{ fontSize: 40 }}>⚠️</div>
      <p style={{ fontFamily: F, fontWeight: 700, fontSize: 16, color: C.text, margin: 0 }}>Could not load worlds</p>
      <p style={{ fontFamily: F, fontSize: 13, color: C.textMuted, margin: 0, maxWidth: 320, textAlign: "center" }}>{loadError}</p>
      <button onClick={() => { setLoadError(""); setFetching(true); window.location.reload(); }}
        style={{ ...pb(), marginTop: 8 }}>Retry</button>
    </div>
  );

  if (fetching) return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: C.bgFaint, fontFamily: F, gap: 14 }}>
      <div style={{ width: 46, height: 46, background: "linear-gradient(135deg,#6366F1,#8B5CF6)", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="3.5" fill="white"/><path d="M10 2v2.5M10 15.5V18M2 10h2.5M15.5 10H18" stroke="white" strokeWidth="1.8" strokeLinecap="round"/></svg>
      </div>
      <p style={{ color: C.textFaint, fontSize: 14, margin: 0 }}>Loading your knowledge world…</p>
    </div>
  );

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", fontFamily: F, display: "flex", flexDirection: "column" }}>
      <TopNav onNew={() => setShowCreate(true)} freewill={freewill} onToggleFreewill={() => setFreewill((f) => !f)} worlds={worlds} onSelect={(id) => { setActiveId(id); flyTo(id, worlds.findIndex((w) => w.id === id)); }} />

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        <ToolsStrip zoom={zoom} freewill={freewill} onToggleFreewill={() => setFreewill((f) => !f)} onFitAll={fitAll} />

        <Sidebar worlds={worlds} activeId={activeId}
          onSelect={(id) => { setActiveId(id); flyTo(id, worlds.findIndex((w) => w.id === id)); }}
          onNew={() => setShowCreate(true)}
          onJoin={() => setShowJoin(true)}
          onInvite={setInviteWorld}
          user={user}
          onSignOut={handleSignOut}
        />

        <div ref={canvasRef} style={{ flex: 1, overflow: "hidden", position: "relative" }}>
          {worlds.length === 0 ? (
            <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#F7F8FA", gap: 16 }}>
              <div style={{ fontSize: 52 }}>🌌</div>
              <h2 style={{ fontFamily: F, fontWeight: 800, fontSize: 24, color: C.text, margin: 0, letterSpacing: "-0.03em" }}>Your universe is empty</h2>
              <p style={{ fontFamily: F, fontSize: 14, color: C.textMuted, margin: 0 }}>Create your first world and start building your knowledge map.</p>
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <button onClick={() => setShowCreate(true)} style={{ ...pb(), padding: "11px 22px", fontSize: 14 }}>
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 1v11M1 6.5h11" stroke="white" strokeWidth="1.8" strokeLinecap="round"/></svg>
                  Create a World
                </button>
                <button onClick={() => setShowJoin(true)} style={{ ...gb(), background: C.bgLight, padding: "11px 22px", fontSize: 14, borderRadius: 9 }}>
                  Join a World
                </button>
              </div>
              {/* Show board previews to entice the user */}
              <div style={{ display: "flex", gap: 10, marginTop: 20, opacity: 0.6 }}>
                {BOARD_SKINS.slice(0, 5).filter((s) => s.image).map((s) => (
                  <div key={s.id} style={{ width: 70, height: 70, borderRadius: 10, backgroundImage: cssUrl(s.image), backgroundSize: "cover", backgroundPosition: "center", boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }} />
                ))}
                <div style={{ width: 70, height: 70, borderRadius: 10, background: C.bgLight, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F, fontSize: 11, color: C.textFaint, textAlign: "center", padding: "0 6px" }}>
                  +{BOARD_SKINS.length - 5} more
                </div>
              </div>
            </div>
          ) : (
            <InfiniteCanvas
              objects={canvasObjs}
              onObjectsChange={handleCanvasChange}
              initialViewport={INIT_VP}
              targetViewport={targetVP}
              theme="light"
              onViewportChange={(vp) => setZoom(vp.zoom)}
            >
              <WorldContextMenu
                onAddBoard={() => setShowCreate(true)}
                onAddSticky={() => {}}
                onAddMemory={() => { if (activeId) setAddToWorldId(activeId); }}
              >
                <div data-canvas-bg="true" style={{ position: "absolute", width: 12000, height: 9000, left: -3000, top: -3000 }} />
                {worlds.map((world, i) => {
                  const obj = canvasObjs.find((o) => o.id === `board-${world.id}`);
                  if (!obj) return null;
                  return (
                    <WorldObjectWrapper key={obj.id} obj={obj}>
                      <BoardCard
                        world={world}
                        memories={worldMems[world.id] ?? []}
                        allWorlds={worlds}
                        freewill={freewill}
                        onOpen={setSelMem}
                        onAddMemory={(wid) => setAddToWorldId(wid)}
                        onDeleteMemory={handleDeleteMemory}
                        onMoveMemory={handleMoveMemory}
                        onRename={handleRename}
                        onDelete={handleDeleteWorld}
                        onInvite={setInviteWorld}
                        zoom={zoom}
                      />
                    </WorldObjectWrapper>
                  );
                })}
              </WorldContextMenu>
            </InfiniteCanvas>
          )}
        </div>
      </div>

      {showCreate  && <CreateWorldModal onClose={() => setShowCreate(false)} onCreate={handleWorldCreated} />}
      {showJoin    && <JoinModal onClose={() => setShowJoin(false)} onJoined={handleWorldJoined} />}
      {inviteWorld && <InviteModal world={inviteWorld} onClose={() => setInviteWorld(null)} />}
      {addToWorldId && (
        <SaveMemoryModal
          onSave={async (m) => { await handleSaveMemory(m); }}
          onClose={() => setAddToWorldId(null)}
        />
      )}
      {selMem && (
        <StickyNoteDetail
          memory={selMem as unknown as AppMemory}
          onClose={() => setSelMem(null)}
          onDelete={(id) => {
            const worldId = worlds.find((w) => (worldMems[w.id] ?? []).some((m) => m.id === id))?.id;
            if (worldId) handleDeleteMemory(worldId, id);
          }}
        />
      )}
    </div>
  );
}
