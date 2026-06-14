import { useState, FormEvent } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../../context/AuthContext";

const FONT = "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif";

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [btnHovered, setBtnHovered] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await signIn(email, password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      navigate("/app");
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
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
          <h1 style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26, color: "#0D0D0D", letterSpacing: "-0.03em", margin: "0 0 6px" }}>
            Welcome back
          </h1>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 14.5, color: "#6B7280", margin: "0 0 28px" }}>
            Sign in to your MemoryOS account
          </p>

          {error && (
            <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 10, padding: "11px 14px", marginBottom: 20, fontFamily: "'Inter',sans-serif", fontSize: 13.5, color: "#DC2626" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ display: "block", fontFamily: FONT, fontWeight: 600, fontSize: 13, color: "#374151", marginBottom: 6 }}>Email</label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: "100%", fontFamily: "'Inter',sans-serif", fontSize: 14.5, color: "#0D0D0D", background: "#F9FAFB", border: "1px solid #E5E7EB", borderRadius: 10, padding: "11px 14px", outline: "none", boxSizing: "border-box", transition: "border-color 0.15s" }}
                onFocus={(e) => (e.target.style.borderColor = "#2563EB")}
                onBlur={(e) => (e.target.style.borderColor = "#E5E7EB")}
              />
            </div>
            <div>
              <label style={{ display: "block", fontFamily: FONT, fontWeight: 600, fontSize: 13, color: "#374151", marginBottom: 6 }}>Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: "100%", fontFamily: "'Inter',sans-serif", fontSize: 14.5, color: "#0D0D0D", background: "#F9FAFB", border: "1px solid #E5E7EB", borderRadius: 10, padding: "11px 14px", outline: "none", boxSizing: "border-box", transition: "border-color 0.15s" }}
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
              {loading ? "Signing in…" : "Sign in →"}
            </button>
          </form>
        </div>

        <p style={{ textAlign: "center", marginTop: 20, fontFamily: "'Inter',sans-serif", fontSize: 14, color: "#9CA3AF" }}>
          Don't have an account?{" "}
          <Link to="/signup" style={{ color: "#2563EB", fontWeight: 600, textDecoration: "none" }}>Sign up free</Link>
        </p>
      </div>
    </div>
  );
}
