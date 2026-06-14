import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { useAuth } from "../../context/AuthContext";
import { getSkin } from "../../lib/boardSkins";
import { getWorldMemories, getWorlds, World } from "../../lib/worlds";

const FONT = "'Plus Jakarta Sans','Inter',-apple-system,sans-serif";
type WorldSummary = World & { memoryCount: number };

const primary: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
  padding: "11px 18px", borderRadius: 15, border: "1px solid #18171c",
  background: "linear-gradient(180deg,#312f37 0%,#18171c 100%)", color: "#fff",
  fontFamily: FONT, fontWeight: 650, fontSize: 13.5, cursor: "pointer",
  boxShadow: "inset 0 4px 4px rgba(255,255,255,.15),0 2px 4px rgba(1,1,1,.15),0 4px 4px rgba(180,178,189,.2)",
  transition: "transform .18s ease,box-shadow .18s ease",
};

function Curves() {
  return (
    <div aria-hidden style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <div style={{ position: "absolute", width: 760, height: 650, right: -220, top: -380, borderRadius: "47% 53% 62% 38% / 42% 38% 62% 58%", background: "linear-gradient(135deg,rgba(219,234,254,.85),rgba(238,242,255,.28))", transform: "rotate(-16deg)" }} />
      <div style={{ position: "absolute", width: 620, height: 430, left: -280, bottom: -245, borderRadius: "44% 56% 36% 64% / 62% 42% 58% 38%", border: "1px solid rgba(37,99,235,.14)", transform: "rotate(11deg)" }} />
      <svg style={{ position: "absolute", top: 100, width: "100%", height: 430 }} viewBox="0 0 1440 430" preserveAspectRatio="none">
        <path d="M-30 315C180 160 320 395 530 250S825 95 1040 220s280 40 440-80" fill="none" stroke="rgba(37,99,235,.09)" strokeWidth="2"/>
        <path d="M-30 355C190 220 350 425 585 300S850 145 1090 270s270 35 400-85" fill="none" stroke="rgba(13,13,13,.055)" strokeWidth="1.5"/>
      </svg>
    </div>
  );
}

function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ width: 32, height: 32, borderRadius: 10, display: "grid", placeItems: "center", background: "#0D0D0D" }}>
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><circle cx="7.5" cy="7.5" r="2.8" fill="#fff"/><path d="M7.5 1.5v2M7.5 11.5v2M1.5 7.5h2M11.5 7.5h2" stroke="#fff" strokeWidth="1.4" strokeLinecap="round"/></svg>
      </div>
      <span style={{ fontWeight: 750, fontSize: 17, letterSpacing: "-.35px" }}>MemoryOS</span>
    </div>
  );
}

export default function WorkspacesPage() {
  const { user, session, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [worlds, setWorlds] = useState<WorldSummary[]>([]);
  const [fetching, setFetching] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "personal" | "team">("all");

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user || !session) return;
    setFetching(true);
    getWorlds()
      .then((items) => Promise.all(items.map(async (world) => ({
        ...world, memoryCount: (await getWorldMemories(world.id)).length,
      }))))
      .then(setWorlds)
      .finally(() => setFetching(false));
  }, [user?.id, session?.access_token]);

  const visible = useMemo(() => worlds.filter((world) => {
    if (filter === "personal" && world.isTeam) return false;
    if (filter === "team" && !world.isTeam) return false;
    return world.name.toLowerCase().includes(query.trim().toLowerCase());
  }), [worlds, filter, query]);

  async function logout() {
    await signOut();
    navigate("/");
  }

  if (loading || !user) return null;

  return (
    <div style={{ minHeight: "100vh", background: "#F8F9FA", color: "#0D0D0D", fontFamily: FONT, position: "relative", overflow: "hidden" }}>
      <Curves />
      <header style={{ height: 72, position: "relative", zIndex: 5, borderBottom: "1px solid rgba(13,13,13,.06)", background: "rgba(248,249,250,.78)", backdropFilter: "blur(18px)" }}>
        <div style={{ maxWidth: 1180, height: "100%", margin: "0 auto", padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Logo />
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button onClick={() => navigate("/app/canvas")} style={{ padding: "9px 14px", borderRadius: 12, border: "1px solid #E5E7EB", background: "rgba(255,255,255,.82)", fontFamily: FONT, fontWeight: 600, fontSize: 13, cursor: "pointer", color: "#4B5563" }}>Open world map</button>
            <button onClick={logout} title="Sign out" style={{ width: 36, height: 36, borderRadius: 12, border: "1px solid #E5E7EB", background: "#fff", cursor: "pointer", fontWeight: 750, color: "#374151" }}>{user.name[0]?.toUpperCase()}</button>
          </div>
        </div>
      </header>

      <main style={{ position: "relative", zIndex: 2, maxWidth: 1180, margin: "0 auto", padding: "72px 28px 80px" }}>
        <section style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 30, marginBottom: 40 }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 12px 5px 6px", borderRadius: 99, background: "#fff", border: "1px solid #E5E7EB", boxShadow: "0 1px 4px rgba(0,0,0,.04)", marginBottom: 20 }}>
              <span style={{ padding: "3px 9px", borderRadius: 99, background: "#2563EB", color: "#fff", fontWeight: 750, fontSize: 10, letterSpacing: ".06em" }}>HOME</span>
              <span style={{ color: "#6B7280", fontWeight: 550, fontSize: 12 }}>YOUR KNOWLEDGE SPACES</span>
            </div>
            <h1 style={{ margin: "0 0 12px", fontSize: "clamp(38px,5vw,62px)", lineHeight: 1.02, letterSpacing: "-.045em", fontWeight: 800 }}>
              Your workspaces,<br/><span style={{ color: "#2563EB" }}>ready when you are.</span>
            </h1>
            <p style={{ maxWidth: 560, margin: 0, fontFamily: "Inter,sans-serif", color: "#6B7280", fontSize: 16, lineHeight: 1.7 }}>Pick up an idea, open a shared space, or step back into your complete knowledge map.</p>
          </div>
          <button onClick={() => navigate("/app/canvas?create=1")} style={primary}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "inset 0 4px 4px rgba(255,255,255,.18),0 12px 28px rgba(0,0,0,.22)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = primary.boxShadow as string; }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1.5v11M1.5 7h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
            New workspace
          </button>
        </section>

        <section style={{ background: "rgba(255,255,255,.7)", border: "1px solid rgba(13,13,13,.07)", borderRadius: 28, padding: 18, boxShadow: "0 24px 70px rgba(17,24,39,.07)", backdropFilter: "blur(14px)" }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", padding: "4px 4px 18px" }}>
            <div style={{ display: "flex", gap: 6 }}>
              {(["all", "personal", "team"] as const).map((item) => (
                <button key={item} onClick={() => setFilter(item)} style={{ padding: "8px 13px", borderRadius: 10, border: filter === item ? "1px solid #D1D5DB" : "1px solid transparent", background: filter === item ? "#fff" : "transparent", boxShadow: filter === item ? "0 2px 7px rgba(0,0,0,.06)" : "none", color: filter === item ? "#111827" : "#6B7280", fontFamily: FONT, fontWeight: 600, fontSize: 12.5, cursor: "pointer", textTransform: "capitalize" }}>{item}</button>
              ))}
            </div>
            <label style={{ width: 270, height: 38, display: "flex", alignItems: "center", gap: 9, padding: "0 12px", borderRadius: 12, border: "1px solid #E5E7EB", background: "#fff" }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="6" cy="6" r="4.2" stroke="#9CA3AF" strokeWidth="1.3"/><path d="M9.3 9.3l3 3" stroke="#9CA3AF" strokeWidth="1.3" strokeLinecap="round"/></svg>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search workspaces" style={{ flex: 1, border: 0, outline: 0, background: "transparent", fontFamily: FONT, fontSize: 12.5 }}/>
            </label>
          </div>

          {fetching ? (
            <div style={{ minHeight: 320, display: "grid", placeItems: "center", color: "#9CA3AF", fontSize: 14 }}>Loading your workspaces...</div>
          ) : visible.length === 0 ? (
            <div style={{ minHeight: 320, display: "grid", placeItems: "center", textAlign: "center" }}>
              <div><h2 style={{ margin: "0 0 8px", fontSize: 22 }}>No workspaces here yet</h2><p style={{ margin: "0 0 20px", color: "#6B7280", fontSize: 13.5 }}>Create one and give your ideas somewhere to grow.</p><button onClick={() => navigate("/app/canvas?create=1")} style={primary}>Create workspace</button></div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 14 }}>
              {visible.map((world, index) => {
                const skin = getSkin(world.boardSkin ?? "");
                return (
                  <motion.button key={world.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * .035, .25) }}
                    onClick={() => navigate(`/app/canvas?world=${world.id}`)}
                    style={{ padding: 0, textAlign: "left", border: "1px solid #E5E7EB", borderRadius: 20, overflow: "hidden", background: "#fff", cursor: "pointer", boxShadow: "0 3px 12px rgba(15,23,42,.055)", transition: "transform .18s ease,box-shadow .18s ease,border-color .18s ease" }}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 18px 38px rgba(15,23,42,.13)"; e.currentTarget.style.borderColor = "#CBD5E1"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 3px 12px rgba(15,23,42,.055)"; e.currentTarget.style.borderColor = "#E5E7EB"; }}>
                    <div style={{ height: 154, position: "relative", backgroundImage: `url(${JSON.stringify(skin.image)})`, backgroundPosition: "center", backgroundSize: "cover" }}>
                      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(0,0,0,.38),transparent 68%)" }}/>
                      <span style={{ position: "absolute", left: 14, bottom: 12, width: 36, height: 36, display: "grid", placeItems: "center", borderRadius: 12, background: "rgba(255,255,255,.88)", backdropFilter: "blur(8px)", fontSize: 19, boxShadow: "0 4px 14px rgba(0,0,0,.12)" }}>{world.emoji}</span>
                    </div>
                    <div style={{ padding: "17px 18px 18px" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 750, letterSpacing: "-.02em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{world.name}</h3>
                        <span style={{ padding: "4px 8px", borderRadius: 99, background: world.isTeam ? "#EEF2FF" : "#F3F4F6", color: world.isTeam ? "#4F46E5" : "#6B7280", fontSize: 10.5, fontWeight: 700 }}>{world.isTeam ? "TEAM" : "PERSONAL"}</span>
                      </div>
                      <p style={{ margin: "8px 0 16px", minHeight: 36, color: "#6B7280", fontFamily: "Inter,sans-serif", fontSize: 12.5, lineHeight: 1.5 }}>{world.description || "A space for connected memories, notes, and ideas."}</p>
                      <div style={{ display: "flex", justifyContent: "space-between", color: "#9CA3AF", fontSize: 11.5 }}>
                        <span>{world.memoryCount} {world.memoryCount === 1 ? "memory" : "memories"}</span>
                        <span style={{ color: "#111827", fontWeight: 650 }}>Open →</span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
