import { useState, FormEvent } from "react";
import { Memory, MemoryType, detectType, extractSource, addMemory } from "../../lib/memories";
import { STICKY_COLORS } from "./stickyColors";

const FONT = "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif";

const TYPES: { value: MemoryType; label: string }[] = [
  { value: "article", label: "Article" },
  { value: "tweet", label: "Tweet" },
  { value: "video", label: "Video" },
  { value: "pdf", label: "PDF" },
  { value: "note", label: "Note" },
];

interface Props {
  onSave: (memory: Memory) => void;
  onClose: () => void;
}

export function SaveMemoryModal({ onSave, onClose }: Props) {
  const [tab, setTab] = useState<"url" | "note">("url");
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<MemoryType>("article");
  const [noteContent, setNoteContent] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [color, setColor] = useState("sunny");
  const [saving, setSaving] = useState(false);

  function handleUrlChange(val: string) {
    setUrl(val);
    if (val) setType(detectType(val));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    let memory: Memory;
    if (tab === "url") {
      memory = await addMemory({
        title: title || url,
        url,
        type,
        source: extractSource(url),
        color,
      });
    } else {
      memory = await addMemory({
        title: noteTitle || "Untitled note",
        content: noteContent,
        type: "note",
        color,
      });
    }
    setSaving(false);
    onSave(memory);
    onClose();
  }

  const selectedCol = STICKY_COLORS.find(c => c.id === color) ?? STICKY_COLORS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(5px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{
          background: "#fff", borderRadius: 20, width: "100%", maxWidth: 500,
          boxShadow: "0 24px 64px rgba(0,0,0,0.18)", overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ padding: "22px 24px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h2 style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: "#0D0D0D", margin: 0, letterSpacing: "-0.02em" }}>
            Pin a memory
          </h2>
          <button onClick={onClose} style={{ background: "#F3F4F6", border: "none", borderRadius: 8, width: 30, height: 30, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6B7280" }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>

        {/* Tabs */}
        <div style={{ padding: "16px 24px 0", display: "flex", gap: 4 }}>
          {[{ k: "url", l: "URL / Link" }, { k: "note", l: "Quick note" }].map(({ k, l }) => (
            <button key={k} onClick={() => setTab(k as "url" | "note")}
              style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, color: tab === k ? "#0D0D0D" : "#9CA3AF", background: tab === k ? "#F3F4F6" : "transparent", border: "none", borderRadius: 8, padding: "7px 14px", cursor: "pointer", transition: "all 0.15s" }}
            >{l}</button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: "18px 24px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
          {tab === "url" ? (
            <>
              <div>
                <label style={{ display: "block", fontFamily: FONT, fontWeight: 600, fontSize: 12.5, color: "#374151", marginBottom: 6 }}>URL</label>
                <input
                  type="url" required
                  placeholder="https://example.com/article"
                  value={url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  autoFocus
                  style={{ width: "100%", fontFamily: "'Inter',sans-serif", fontSize: 14, color: "#0D0D0D", background: "#F9FAFB", border: "1px solid #E5E7EB", borderRadius: 10, padding: "10px 14px", outline: "none", boxSizing: "border-box" }}
                  onFocus={(e) => (e.target.style.borderColor = "#2563EB")}
                  onBlur={(e) => (e.target.style.borderColor = "#E5E7EB")}
                />
              </div>
              <div>
                <label style={{ display: "block", fontFamily: FONT, fontWeight: 600, fontSize: 12.5, color: "#374151", marginBottom: 6 }}>Title <span style={{ color: "#9CA3AF", fontWeight: 400 }}>(optional)</span></label>
                <input
                  type="text"
                  placeholder="Descriptive title…"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{ width: "100%", fontFamily: "'Inter',sans-serif", fontSize: 14, color: "#0D0D0D", background: "#F9FAFB", border: "1px solid #E5E7EB", borderRadius: 10, padding: "10px 14px", outline: "none", boxSizing: "border-box" }}
                  onFocus={(e) => (e.target.style.borderColor = "#2563EB")}
                  onBlur={(e) => (e.target.style.borderColor = "#E5E7EB")}
                />
              </div>
              <div>
                <label style={{ display: "block", fontFamily: FONT, fontWeight: 600, fontSize: 12.5, color: "#374151", marginBottom: 6 }}>Type</label>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {TYPES.filter(t => t.value !== "note").map((t) => (
                    <button key={t.value} type="button" onClick={() => setType(t.value)}
                      style={{ fontFamily: FONT, fontWeight: 600, fontSize: 12, color: type === t.value ? "#2563EB" : "#6B7280", background: type === t.value ? "#EFF6FF" : "#F3F4F6", border: `1px solid ${type === t.value ? "#BFDBFE" : "#E5E7EB"}`, borderRadius: 8, padding: "6px 12px", cursor: "pointer", transition: "all 0.12s" }}
                    >{t.label}</button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label style={{ display: "block", fontFamily: FONT, fontWeight: 600, fontSize: 12.5, color: "#374151", marginBottom: 6 }}>Title</label>
                <input
                  type="text"
                  placeholder="Note title…"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  autoFocus
                  style={{ width: "100%", fontFamily: "'Inter',sans-serif", fontSize: 14, color: "#0D0D0D", background: "#F9FAFB", border: "1px solid #E5E7EB", borderRadius: 10, padding: "10px 14px", outline: "none", boxSizing: "border-box" }}
                  onFocus={(e) => (e.target.style.borderColor = "#2563EB")}
                  onBlur={(e) => (e.target.style.borderColor = "#E5E7EB")}
                />
              </div>
              <div>
                <label style={{ display: "block", fontFamily: FONT, fontWeight: 600, fontSize: 12.5, color: "#374151", marginBottom: 6 }}>Content</label>
                <textarea
                  required
                  placeholder="Write your note, paste a quote, capture a thought…"
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  rows={4}
                  style={{ width: "100%", fontFamily: "'Inter',sans-serif", fontSize: 14, color: "#0D0D0D", background: "#F9FAFB", border: "1px solid #E5E7EB", borderRadius: 10, padding: "10px 14px", outline: "none", boxSizing: "border-box", resize: "vertical", lineHeight: 1.6 }}
                  onFocus={(e) => (e.target.style.borderColor = "#2563EB")}
                  onBlur={(e) => (e.target.style.borderColor = "#E5E7EB")}
                />
              </div>
            </>
          )}

          {/* Sticky note color picker */}
          <div>
            <label style={{ display: "block", fontFamily: FONT, fontWeight: 600, fontSize: 12.5, color: "#374151", marginBottom: 10 }}>
              Sticky note color
            </label>
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
              {STICKY_COLORS.map((c) => {
                const isSelected = color === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    title={c.name}
                    onClick={() => setColor(c.id)}
                    style={{
                      width: 34, height: 34,
                      borderRadius: 5,
                      background: `linear-gradient(145deg, ${c.base}, ${c.mid}, ${c.edge})`,
                      border: isSelected ? `2.5px solid ${c.pinFill}` : "2px solid transparent",
                      cursor: "pointer",
                      boxShadow: isSelected
                        ? `0 0 0 3px ${c.pinFill}33, 2px 3px 8px rgba(0,0,0,0.18)`
                        : "2px 3px 6px rgba(0,0,0,0.14)",
                      transform: isSelected ? "scale(1.15)" : "scale(1)",
                      transition: "all 0.15s cubic-bezier(0.34,1.56,0.64,1)",
                      position: "relative",
                    }}
                  >
                    {/* Mini pushpin dot */}
                    <div style={{
                      position: "absolute", top: 3, left: "50%",
                      transform: "translateX(-50%)",
                      width: 5, height: 5,
                      borderRadius: "50%",
                      background: c.pinFill,
                      boxShadow: `0 1px 2px rgba(0,0,0,0.3)`,
                    }} />
                  </button>
                );
              })}
            </div>
            {/* Preview */}
            <div style={{
              marginTop: 10, display: "flex", alignItems: "center", gap: 8,
              padding: "8px 12px",
              background: `linear-gradient(145deg, ${selectedCol.base}, ${selectedCol.mid})`,
              borderRadius: 8,
              boxShadow: "1px 2px 6px rgba(0,0,0,0.12)",
            }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: selectedCol.pinFill, boxShadow: "0 1px 3px rgba(0,0,0,0.3)", flexShrink: 0 }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: selectedCol.textColor, fontFamily: FONT }}>
                {selectedCol.name}
              </span>
              <span style={{ fontSize: 11, color: selectedCol.subTextColor, fontFamily: "'Inter', sans-serif", opacity: 0.7 }}>
                — your note will look like this
              </span>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 2 }}>
            <button type="button" onClick={onClose}
              style={{ flex: 1, fontFamily: FONT, fontWeight: 500, fontSize: 14, color: "#6B7280", background: "#F3F4F6", border: "none", borderRadius: 10, padding: "11px", cursor: "pointer" }}>
              Cancel
            </button>
            <button type="submit" disabled={saving}
              style={{ flex: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: FONT, fontWeight: 700, fontSize: 14, color: "#fff", background: saving ? "#94A3B8" : "linear-gradient(180deg,#4F7CFF 0%,#315FEE 100%)", border: saving ? "1px solid #94A3B8" : "1px solid #2854DC", borderRadius: 12, padding: "11px", cursor: saving ? "default" : "pointer", transition: "transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease", letterSpacing: "-0.1px", boxShadow: saving ? "none" : "inset 0 1px 0 rgba(255,255,255,0.28),0 3px 8px rgba(49,95,238,0.24)" }}
              onMouseEnter={(e) => {
                if (saving) return;
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.filter = "brightness(1.04)";
                e.currentTarget.style.boxShadow = "inset 0 1px 0 rgba(255,255,255,0.32),0 7px 16px rgba(49,95,238,0.3)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.filter = "none";
                e.currentTarget.style.boxShadow = saving ? "none" : "inset 0 1px 0 rgba(255,255,255,0.28),0 3px 8px rgba(49,95,238,0.24)";
              }}
            >
              {!saving && (
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <path d="M6.5 1.5v10M1.5 6.5h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
              )}
              {saving ? "Pinning…" : "Pin memory"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
