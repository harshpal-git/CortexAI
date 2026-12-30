import { useEffect, useState } from "react";
import { signInWithPopup, signOut } from "firebase/auth";
import { useDispatch, useSelector } from "react-redux";
import { auth, googleProvider } from "./firebase";
import { api } from "./api";
import { clearUser, setUser, setLoading } from "./store/authSlice";
import { Plus, PanelLeftClose, PanelLeftOpen, MessageSquare, LogOut, Sparkles } from "lucide-react";

export default function App() {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((s) => s.auth);
  const [collapsed, setCollapsed] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/auth/me").then((d) => dispatch(setUser(d.user))).catch(() => dispatch(clearUser()));
  }, [dispatch]);

  async function login() {
    setError("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
      const data = await api("/auth/google", { method: "POST", body: JSON.stringify({ idToken }) });
      dispatch(setUser(data.user));
    } catch (e) { setError(e.message); }
  }

  async function logout() {
    try { await api("/auth/logout", { method: "POST" }); } catch {}
    await signOut(auth);
    dispatch(clearUser());
    setConversations([]);
  }

  async function createConversation() {
    setError("");
    try {
      const data = await api("/chat/conversations", { method: "POST", headers: { "x-user-id": user.id }, body: JSON.stringify({ title: "New chat" }) });
      setConversations((old) => [data.conversation, ...old]);
      setActiveId(data.conversation._id);
      setAnswer("");
    } catch (e) { setError(e.message); }
  }

  async function sendPrompt(e) {
    e.preventDefault();
    if (!prompt.trim()) return;
    setBusy(true); setError(""); setAnswer("");
    try {
      const data = await api("/agent/run", { method: "POST", body: JSON.stringify({ prompt }) });
      setAnswer(data.answer);
      setPrompt("");
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  if (loading) return <main className="center">Loading Cortex AI…</main>;
  if (!user) return <main className="login-shell"><section className="login-card"><div className="brand-mark"><Sparkles /></div><p className="eyebrow">YOUR AI WORKSPACE</p><h1>Meet Cortex AI</h1><p className="muted">One workspace for conversations and AI-powered work.</p><button className="google-btn" onClick={login}>Continue with Google</button>{error && <p className="error">{error}</p>}</section></main>;

  return <main className="app-shell">
    <aside className={collapsed ? "sidebar collapsed" : "sidebar"}>
      <div className="side-top"><div className="brand"><span className="brand-mark small"><Sparkles size={17}/></span>{!collapsed && "Cortex AI"}</div><button className="icon-btn" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar">{collapsed ? <PanelLeftOpen/> : <PanelLeftClose/>}</button></div>
      <button className="new-chat" onClick={createConversation}><Plus size={18}/>{!collapsed && "New chat"}</button>
      {!collapsed && <><p className="section-label">RECENT</p>{conversations.map((c) => <button key={c._id} className={`conversation ${activeId===c._id?"active":""}`} onClick={() => setActiveId(c._id)}><MessageSquare size={16}/><span>{c.title}</span></button>)}</>}
      <div className="profile"><img src={user.avatar || "https://placehold.co/40"} alt="Profile"/>{!collapsed && <><div className="profile-copy"><b>{user.name || "User"}</b><small>{user.email}</small></div><button className="icon-btn" onClick={logout}><LogOut size={17}/></button></>}</div>
    </aside>
    <section className="workspace">
      <header className="topbar"><span>Workspace</span><span className="status-dot">● Online</span></header>
      <div className="chat-area"><div className="welcome"><div className="hero-icon"><Sparkles size={27}/></div><h1>What can I help you with?</h1><p className="muted">Ask Cortex AI to think, explain, or help you build.</p>{answer && <article className="answer">{answer}</article>}{error && <p className="error">{error}</p>}</div>
        <form className="prompt-box" onSubmit={sendPrompt}><textarea value={prompt} onChange={(e)=>setPrompt(e.target.value)} placeholder="Message Cortex AI…" rows="2"/><button disabled={busy || !prompt.trim()}>{busy ? "Thinking…" : "Send"}</button></form>
      </div>
    </section>
  </main>;
}
