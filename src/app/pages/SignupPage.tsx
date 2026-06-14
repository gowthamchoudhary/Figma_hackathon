import { useState, FormEvent } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { seedDemoMemories } from "../../lib/memories";

const FONT = "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif";

export default function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [btnHovered, setBtnHovered] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    setLoading(true);
    const result = await signUp(email, password, name);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      const stored = localStorage.getItem("memoryos_user");
      if (stored) {
        const user = JSON.parse(stored);
        seedDemoMemories(user.id);
      }
      navigate("/app");
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{
        background: "#F8F9FA",
        backgroundImage: "radial-gradient(circle, #C8CDD5 1.5px, transparent 1.5px)",
        backgroundSize: "30px 30px",
        fontFamily: FONT,
      }}
    >
      <div style={{ width: "100%", maxWidth: 420 }}>
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-10" style={{ textDecoration: "none" }}>
          <div className="flex items-center justify-center rounded-lg" style={{ width: 30, height: 30, background: "#0D0D0D" }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="2.8" fill="white" />
              <path d="M7 1.5v2M7 10.5v2M1.5 7h2M10.5 7h2" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </div>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 17, color: "#0D0D0D", letterSpacing: "-0.3px" }}>MemoryOS</span>
        </Link>

        {/* Card */}
        <div style={{ background: "#fff", border: "1px solid #E5E7EB", borderRadius: 20, padding: "36px 36px 32px", boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#EFF6FF", border: "1px solid #DBEAFE", borderRadius: 8, padding: "4px 10px", marginBottom: 18 }}>
            <span style={{ width: 6, height: 6, borderRadius: 9, background: "#2563EB", display: "inline-block" }} />
            <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 11.5, color: "#2563EB" }}>Free early access</span>
          </div>
          <h1 style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26, color: "#0D0D0D", letterSpacing: "-0.03em", margin: "0 0 6px" }}>
            Create your account
          </h1>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 14.5, color: "#6B7280", margin: "0 0 28px" }}>
            Start remembering everything that matters.
          </p>

          {error && (
            <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 10, padding: "11px 14px", marginBottom: 20, fontFamily: "'Inter',sans-serif", fontSize: 13.5, color: "#DC2626" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ display: "block", fontFamily: FONT, fontWeight: 600, fontSize: 13, color: "#374151", marginBottom: 6 }}>Full name</label>
              <input
                type="text"
                required
                placeholder="Alex Johnson"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ width: "100%", fontFamily: "'Inter',sans-serif", fontSize: 14.5, color: "#0D0D0D", background: "#F9FAFB", border: "1px solid #E5E7EB", borderRadius: 10, padding: "11px 14px", outline: "none", boxSizing: "border-box" }}
                onFocus={(e) => (e.target.style.borderColor = "#2563EB")}
                onBlur={(e) => (e.target.style.borderColor = "#E5E7EB")}
              />
            </div>
            <div>
              <label style={{ display: "block", fontFamily: FONT, fontWeight: 600, fontSize: 13, color: "#374151", marginBottom: 6 }}>Email</label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: "100%", fontFamily: "'Inter',sans-serif", fontSize: 14.5, color: "#0D0D0D", background: "#F9FAFB", border: "1px solid #E5E7EB", borderRadius: 10, padding: "11px 14px", outline: "none", boxSizing: "border-box" }}
                onFocus={(e) => (e.target.style.borderColor = "#2563EB")}
                onBlur={(e) => (e.target.style.borderColor = "#E5E7EB")}
              />
            </div>
            <div>
              <label style={{ display: "block", fontFamily: FONT, fontWeight: 600, fontSize: 13, color: "#374151", marginBottom: 6 }}>Password</label>
              <input
                type="password"
                required
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: "100%", fontFamily: "'Inter',sans-serif", fontSize: 14.5, color: "#0D0D0D", background: "#F9FAFB", border: "1px solid #E5E7EB", borderRadius: 10, padding: "11px 14px", outline: "none", boxSizing: "border-box" }}
                onFocus={(e) => (e.target.style.borderColor = "#2563EB")}
                onBlur={(e) => (e.target.style.borderColor = "#E5E7EB")}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              onMouseEnter={() => setBtnHovered(true)}
              onMouseLeave={() => setBtnHovered(false)}
              style={{
                marginTop: 6,
                fontFamily: FONT,
                fontWeight: 600,
                fontSize: 15,
                color: "#fff",
                background: loading ? "#6B7280" : "linear-gradient(180deg, #312f37 0%, #18171c 100%)",
                border: loading ? "none" : "1px solid #18171c",
                borderRadius: 15,
                padding: "13px",
                cursor: loading ? "default" : "pointer",
                transition: "all 0.18s ease",
                transform: btnHovered && !loading ? "translateY(-1px)" : "translateY(0)",
                boxShadow: loading ? "none" : btnHovered ? "inset 0 4px 4px rgba(255,255,255,0.18), 0 8px 24px rgba(0,0,0,0.28), 0 4px 4px rgba(180,178,189,0.2)" : "inset 0 4px 4px rgba(255,255,255,0.15), 0 2px 4px rgba(1,1,1,0.15), 0 4px 4px rgba(180,178,189,0.2)",
                width: "100%",
                letterSpacing: "-0.1px",
              }}
            >
              {loading ? "Creating account…" : "Create account →"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 16, fontFamily: "'Inter',sans-serif", fontSize: 12.5, color: "#9CA3AF", lineHeight: 1.6 }}>
            By signing up you agree to our{" "}
            <a href="#" style={{ color: "#6B7280", textDecoration: "underline" }}>Terms</a> and{" "}
            <a href="#" style={{ color: "#6B7280", textDecoration: "underline" }}>Privacy Policy</a>
          </p>
        </div>

        <p style={{ textAlign: "center", marginTop: 20, fontFamily: "'Inter',sans-serif", fontSize: 14, color: "#9CA3AF" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#2563EB", fontWeight: 600, textDecoration: "none" }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
