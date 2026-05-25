import { useState, useEffect, useRef } from "react";

const SAMPLE_COURSES = [
  { id: 1, title: "Python para Iniciantes: Do Zero ao Primeiro Projeto", level: "Iniciante", modules: 3, date: "23 Mai, 2026", duration: "2 horas", topic: "Python" },
  { id: 2, title: "Desenvolvimento Web com React e TypeScript", level: "Intermediário", modules: 4, date: "22 Mai, 2026", duration: "6 horas", topic: "React" },
  { id: 3, title: "Inteligência Artificial: Fundamentos e Aplicações Práticas", level: "Iniciante", modules: 3, date: "21 Mai, 2026", duration: "1 dia", topic: "IA" },
];

const SUGGESTIONS = [
  { icon: "📊", label: "Slides de Python" },
  { icon: "⚛️", label: "Tutorial de React" },
  { icon: "🤖", label: "Apresentação de IA" },
  { icon: "📡", label: "Documentação de API" },
  { icon: "🔐", label: "Manual de Cibersegurança" },
];

const LEVEL_COLORS = {
  "Iniciante": { bg: "#E8F5E9", text: "#2E7D32" },
  "Intermediário": { bg: "#E3F2FD", text: "#1565C0" },
  "Avançado": { bg: "#FCE4EC", text: "#880E4F" },
};

function Navbar({ onGoHome }) {
  return (
    <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 2rem", height: 56, borderBottom: "1px solid #e5e7eb", background: "#fff", position: "sticky", top: 0, zIndex: 100 }}>
      <div onClick={onGoHome} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg, #7C3AED, #3B82F6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ color: "#fff", fontSize: 14, fontWeight: 700 }}>C</span>
        </div>
        <span style={{ fontWeight: 700, fontSize: 16, color: "#111", fontFamily: "system-ui, sans-serif" }}>CursoIA</span>
      </div>
      <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
        <span onClick={onGoHome} style={{ cursor: "pointer", fontSize: 14, color: "#374151", fontFamily: "system-ui, sans-serif" }}>Início</span>
        <span style={{ cursor: "pointer", fontSize: 14, color: "#374151", fontFamily: "system-ui, sans-serif" }}>Preços</span>
        <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#7C3AED", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 13, fontFamily: "system-ui, sans-serif" }}>U</div>
      </div>
    </nav>
  );
}

function HomePage({ courses, onOpenCourse }) {
  // Pre-filled with "Palavra Escrita" so the button is immediately active
  const [topic, setTopic] = useState("Palavra Escrita");
  const [generating, setGenerating] = useState(false);
  const [genStep, setGenStep] = useState(0);
  const [genCourse, setGenCourse] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef();

  const GEN_STEPS = [
    "Analisando tema…",
    "Criando estrutura…",
    "Gerando módulos…",
    "Criando exercícios…",
    "Finalizando curso…",
  ];

  async function handleGenerate() {
    const t = topic.trim();
    if (!t || generating) return;
    setGenerating(true);
    setGenStep(0);

    const stepInterval = setInterval(() => {
      setGenStep(prev => {
        if (prev < GEN_STEPS.length - 1) return prev + 1;
        clearInterval(stepInterval);
        return prev;
      });
    }, 900);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `Você é um gerador de cursos educacionais. Responda APENAS com JSON válido, sem markdown, sem texto extra.\nFormato obrigatório:\n{\n  "title": "título do curso",\n  "description": "descrição curta do curso (1 frase)",\n  "level": "Iniciante|Intermediário|Avançado",\n  "duration": "X horas",\n  "modules": [\n    {\n      "id": 1,\n      "title": "título do módulo",\n      "lessons": [\n        {"id": 1, "title": "título da aula", "duration": "X min", "type": "video|leitura|exercício"},\n        {"id": 2, "title": "título da aula 2", "duration": "X min", "type": "video|leitura|exercício"},\n        {"id": 3, "title": "Atividade: descrição", "duration": "X min", "type": "exercício"}\n      ]\n    }\n  ],\n  "highlights": ["ponto 1", "ponto 2", "ponto 3"],\n  "project": "nome de um projeto prático sugerido"\n}\nGere 3 módulos com 3 aulas cada. O terceiro item de cada módulo deve ser uma atividade prática.`,
          messages: [{ role: "user", content: `Crie um curso sobre: ${t}` }],
        }),
      });
      const data = await res.json();
      clearInterval(stepInterval);
      setGenStep(GEN_STEPS.length - 1);
      await new Promise(r => setTimeout(r, 600));

      const text = data.content?.[0]?.text || "{}";
      let parsed;
      try { parsed = JSON.parse(text); } catch { parsed = null; }
      if (parsed && parsed.title) {
        setGenCourse({ ...parsed, id: Date.now(), topic: t });
      }
    } catch (e) {
      clearInterval(stepInterval);
    } finally {
      setGenerating(false);
    }
  }

  if (genCourse) {
    return <CourseView course={genCourse} onBack={() => { setGenCourse(null); setTopic("Palavra Escrita"); }} />;
  }

  return (
    <div style={{ minHeight: "calc(100vh - 56px)", background: "linear-gradient(160deg, #f8f5ff 0%, #eff6ff 40%, #f0fdf4 100%)", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "4rem 1.5rem 2rem" }}>
        <h1 style={{ fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 800, color: "#111", lineHeight: 1.15, margin: "0 0 0.5rem", textAlign: "center" }}>
          Domine Tecnologia com{" "}
          <span style={{ background: "linear-gradient(90deg, #7C3AED, #3B82F6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Cursos em IA</span>
        </h1>
        <p style={{ textAlign: "center", color: "#6b7280", fontSize: 16, marginBottom: "2.5rem" }}>
          Transforme slides e documentos técnicos em mini cursos interativos
        </p>

        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e5e7eb", padding: "1.5rem", boxShadow: "0 4px 24px rgba(124,58,237,0.07)" }}>
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); }}
            style={{ border: `2px dashed ${dragOver ? "#7C3AED" : "#e5e7eb"}`, borderRadius: 12, padding: "2rem", textAlign: "center", marginBottom: "1.25rem", background: dragOver ? "#f5f3ff" : "#fafafa", transition: "all 0.2s", cursor: "pointer" }}
          >
            <div style={{ fontSize: 24, marginBottom: 8 }}>⬆</div>
            <p style={{ margin: 0, fontWeight: 600, color: "#374151", fontSize: 14 }}>Arraste seus slides ou documentos aqui</p>
            <p style={{ margin: "4px 0 0", color: "#9ca3af", fontSize: 12 }}>PDF, PPT, PPTX, DOC, DOCX — até 50 MB</p>
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <select style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 14, color: "#374151", background: "#fff", cursor: "pointer" }}>
              <option>Curso Completo</option>
              <option>Resumo</option>
              <option>Flashcards</option>
            </select>
            <input
              ref={inputRef}
              value={topic}
              onChange={e => setTopic(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleGenerate()}
              placeholder="Ou escreva um tema: ex. Machine Learning, React, Python…"
              style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 14, outline: "none", fontFamily: "inherit" }}
            />
            <button
              onClick={handleGenerate}
              disabled={generating || !topic.trim()}
              style={{ padding: "8px 18px", borderRadius: 8, background: generating || !topic.trim() ? "#c4b5fd" : "#7C3AED", color: "#fff", border: "none", fontWeight: 600, fontSize: 14, cursor: generating || !topic.trim() ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", transition: "background 0.2s" }}
            >
              ✦ Gerar Curso
            </button>
          </div>

          {generating && (
            <div style={{ marginTop: "1rem", padding: "0.75rem 1rem", background: "#f5f3ff", borderRadius: 8, display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 16, height: 16, border: "2px solid #7C3AED", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
              <span style={{ fontSize: 14, color: "#7C3AED", fontWeight: 500 }}>{GEN_STEPS[genStep]}</span>
              <div style={{ flex: 1, height: 3, background: "#e9d5ff", borderRadius: 4 }}>
                <div style={{ height: "100%", background: "#7C3AED", borderRadius: 4, width: `${((genStep + 1) / GEN_STEPS.length) * 100}%`, transition: "width 0.4s" }} />
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: "1rem" }}>
            {SUGGESTIONS.map(s => (
              <button key={s.label} onClick={() => { setTopic(s.label); setTimeout(() => inputRef.current?.focus(), 100); }} style={{ padding: "5px 12px", borderRadius: 20, border: "1px solid #e5e7eb", background: "#fff", fontSize: 13, color: "#374151", cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
                <span>{s.icon}</span> {s.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginTop: "2.5rem" }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: "#111", marginBottom: "1rem" }}>Meus Cursos</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
            {[...SAMPLE_COURSES, ...(courses || [])].map(c => (
              <CourseCard key={c.id} course={c} onClick={() => onOpenCourse(c)} />
            ))}
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function CourseCard({ course, onClick }) {
  const [hov, setHov] = useState(false);
  const lc = LEVEL_COLORS[course.level] || LEVEL_COLORS["Iniciante"];
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ background: "#fff", borderRadius: 12, border: `1px solid ${hov ? "#c4b5fd" : "#e5e7eb"}`, padding: "1rem", cursor: "pointer", transition: "all 0.2s", boxShadow: hov ? "0 4px 20px rgba(124,58,237,0.12)" : "none", transform: hov ? "translateY(-2px)" : "none" }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: "#111", lineHeight: 1.4 }}>{course.title}</p>
        <span style={{ flexShrink: 0, padding: "2px 8px", borderRadius: 20, background: lc.bg, color: lc.text, fontSize: 11, fontWeight: 600 }}>{course.level}</span>
      </div>
      <div style={{ display: "flex", gap: 12, marginTop: 10, color: "#9ca3af", fontSize: 12 }}>
        <span>📦 {course.modules} módulos</span>
        <span>📅 {course.date}</span>
        <span>⏱ {course.duration}</span>
      </div>
    </div>
  );
}

function CourseView({ course, onBack }) {
  const [activeModule, setActiveModule] = useState(0);
  const [activeLesson, setActiveLesson] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMsg, setChatMsg] = useState("");
  const [chatHistory, setChatHistory] = useState([{ role: "assistant", text: "Olá! Sou sua tutora IA. Pode me perguntar sobre qualquer parte do curso! 😊" }]);
  const [chatLoading, setChatLoading] = useState(false);
  const [completed, setCompleted] = useState({});
  const chatEndRef = useRef();

  const lc = LEVEL_COLORS[course.level] || LEVEL_COLORS["Iniciante"];
  const modules = course.modules || [];
  const currentModule = modules[activeModule] || {};
  const currentLesson = currentModule.lessons?.[activeLesson] || {};

  const totalLessons = modules.reduce((acc, m) => acc + (m.lessons?.length || 0), 0);
  const completedCount = Object.values(completed).filter(Boolean).length;
  const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatHistory]);

  async function sendChat() {
    const msg = chatMsg.trim();
    if (!msg || chatLoading) return;
    setChatHistory(h => [...h, { role: "user", text: msg }]);
    setChatMsg("");
    setChatLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `Você é uma tutora de IA especialista no curso "${course.title}". Responda de forma didática, clara e em português. Seja concisa mas completa. Use exemplos quando necessário.`,
          messages: [
            ...chatHistory.filter(m => m.role !== "assistant" || chatHistory.indexOf(m) > 0).map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text })),
            { role: "user", content: msg }
          ],
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Desculpe, não consegui responder agora.";
      setChatHistory(h => [...h, { role: "assistant", text: reply }]);
    } catch {
      setChatHistory(h => [...h, { role: "assistant", text: "Erro de conexão. Tente novamente." }]);
    } finally {
      setChatLoading(false);
    }
  }

  function markComplete(modIdx, lesIdx) {
    const key = `${modIdx}-${lesIdx}`;
    setCompleted(prev => ({ ...prev, [key]: !prev[key] }));
  }

  const lessonTypeIcon = (type) => type === "exercício" ? "📝" : type === "leitura" ? "📖" : "🎬";

  return (
    <div style={{ fontFamily: "system-ui, sans-serif" }}>
      <div style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #0f172a 100%)", padding: "2.5rem 2rem 2rem", color: "#fff" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: 13, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: 6, fontFamily: "inherit" }}>
          ← Voltar aos cursos
        </button>
        <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ flex: 1, minWidth: 280 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 6, background: "rgba(124,58,237,0.3)", border: "1px solid rgba(124,58,237,0.5)", fontSize: 12, color: "#c4b5fd", marginBottom: "0.75rem" }}>
              ✦ Pré-visualização do Curso
            </div>
            <h1 style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)", fontWeight: 800, margin: "0 0 0.75rem", lineHeight: 1.2 }}>{course.title}</h1>
            <p style={{ color: "#94a3b8", fontSize: 14, margin: "0 0 1.25rem" }}>{course.description}</p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <span style={{ padding: "5px 12px", borderRadius: 20, background: lc.bg, color: lc.text, fontSize: 12, fontWeight: 600 }}>📊 {course.level}</span>
              <span style={{ padding: "5px 12px", borderRadius: 20, background: "rgba(255,255,255,0.1)", color: "#e5e7eb", fontSize: 12 }}>📦 {modules.length} Módulos</span>
              <span style={{ padding: "5px 12px", borderRadius: 20, background: "rgba(255,255,255,0.1)", color: "#e5e7eb", fontSize: 12 }}>⏱ {course.duration}</span>
            </div>
          </div>
          <div style={{ width: 320, flexShrink: 0 }}>
            <div style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ padding: "10px 14px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 11, color: "#94a3b8" }}>{course.title} — Módulo {activeModule + 1}: {currentModule.title}</span>
                <span style={{ fontSize: 11, color: "#7C3AED" }}>01 · {currentModule.title?.split(" ")[0] || "Intro"}</span>
              </div>
              <div style={{ padding: "1rem" }}>
                <p style={{ margin: "0 0 0.5rem", fontWeight: 700, fontSize: 15 }}>{currentLesson.title || `Aula ${activeLesson + 1}`}</p>
                {course.highlights?.map((h, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>
                    <span>{["✅", "🔵", "⚡"][i] || "•"}</span> {h}
                  </div>
                ))}
                <div style={{ marginTop: "0.75rem", background: "rgba(0,0,0,0.3)", borderRadius: 6, padding: "8px 12px", display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 18 }}>▶</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ height: 3, background: "rgba(255,255,255,0.15)", borderRadius: 2 }}>
                      <div style={{ height: "100%", width: "5%", background: "#7C3AED", borderRadius: 2 }} />
                    </div>
                    <span style={{ fontSize: 10, color: "#6b7280", marginTop: 2, display: "block" }}>0:11 / 4:00</span>
                  </div>
                  <span style={{ fontSize: 14 }}>⛶</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ background: "#fff", borderBottom: "1px solid #e5e7eb", padding: "0.75rem 2rem", display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 13, color: "#374151", fontWeight: 500 }}>Progresso: {progressPct}%</span>
        <div style={{ flex: 1, height: 6, background: "#f3f4f6", borderRadius: 4 }}>
          <div style={{ height: "100%", width: `${progressPct}%`, background: "linear-gradient(90deg, #7C3AED, #3B82F6)", borderRadius: 4, transition: "width 0.4s" }} />
        </div>
        <span style={{ fontSize: 13, color: "#9ca3af" }}>{completedCount}/{totalLessons} aulas</span>
        <button onClick={() => setChatOpen(o => !o)} style={{ padding: "5px 14px", borderRadius: 8, background: chatOpen ? "#7C3AED" : "#f5f3ff", color: chatOpen ? "#fff" : "#7C3AED", border: "1px solid #c4b5fd", fontSize: 13, cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}>
          🤖 IA Tutora
        </button>
      </div>

      <div style={{ display: "flex", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ width: 320, flexShrink: 0, borderRight: "1px solid #e5e7eb", minHeight: "calc(100vh - 160px)" }}>
          <div style={{ padding: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: "#111" }}>Conteúdo do curso</span>
              <span style={{ fontSize: 12, color: "#9ca3af" }}>Módulos e Pré-visualização</span>
            </div>
            {modules.map((mod, mi) => (
              <div key={mi} style={{ marginBottom: 12 }}>
                <button
                  onClick={() => { setActiveModule(mi); setActiveLesson(0); }}
                  style={{ width: "100%", background: activeModule === mi ? "#f5f3ff" : "#fff", border: `1px solid ${activeModule === mi ? "#c4b5fd" : "#e5e7eb"}`, borderRadius: 10, padding: "10px 14px", cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: 10, transition: "all 0.15s" }}
                >
                  <span style={{ width: 24, height: 24, borderRadius: 6, background: activeModule === mi ? "#7C3AED" : "#e5e7eb", color: activeModule === mi ? "#fff" : "#6b7280", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{mi + 1}</span>
                  <span style={{ fontWeight: 600, fontSize: 13, color: activeModule === mi ? "#7C3AED" : "#111" }}>{mod.title}</span>
                  <span style={{ marginLeft: "auto", fontSize: 12 }}>{activeModule === mi ? "▲" : "▼"}</span>
                </button>
                {activeModule === mi && (
                  <div style={{ marginTop: 4, marginLeft: 12, borderLeft: "2px solid #e9d5ff", paddingLeft: 12 }}>
                    {mod.lessons?.map((lesson, li) => {
                      const key = `${mi}-${li}`;
                      const done = completed[key];
                      return (
                        <div
                          key={li}
                          onClick={() => setActiveLesson(li)}
                          style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", cursor: "pointer", borderRadius: 6 }}
                        >
                          <input type="checkbox" checked={!!done} onChange={() => markComplete(mi, li)} onClick={e => e.stopPropagation()} style={{ cursor: "pointer", accentColor: "#7C3AED" }} />
                          <span style={{ fontSize: 13 }}>{lessonTypeIcon(lesson.type)}</span>
                          <span style={{ fontSize: 13, color: activeLesson === li && activeModule === mi ? "#7C3AED" : "#374151", fontWeight: activeLesson === li && activeModule === mi ? 600 : 400, textDecoration: done ? "line-through" : "none", flex: 1 }}>{lesson.title}</span>
                          <span style={{ fontSize: 11, color: "#9ca3af" }}>{lesson.duration}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
            {course.project && (
              <div style={{ marginTop: 16, padding: "12px", background: "#fffbeb", border: "1px solid #fcd34d", borderRadius: 10 }}>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#92400e" }}>🚀 Projeto Final</p>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: "#78350f" }}>{course.project}</p>
              </div>
            )}
          </div>
        </div>

        <div style={{ flex: 1, padding: "1.5rem", display: "flex", gap: 16 }}>
          <div style={{ flex: 1 }}>
            <div style={{ background: "#0f172a", borderRadius: 12, overflow: "hidden", marginBottom: 16 }}>
              <div style={{ height: 200, background: "linear-gradient(135deg, #1e1b4b, #0f172a)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff" }}>
                <span style={{ fontSize: 40, marginBottom: 8 }}>{lessonTypeIcon(currentLesson.type)}</span>
                <p style={{ margin: 0, color: "#94a3b8", fontSize: 12 }}>Módulo {activeModule + 1}</p>
                <p style={{ margin: "4px 0 0", fontWeight: 700, fontSize: 16 }}>{currentModule.title}</p>
              </div>
            </div>

            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.75rem" }}>
                <span style={{ fontSize: 18 }}>{lessonTypeIcon(currentLesson.type)}</span>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#111" }}>{currentLesson.title || `Aula ${activeLesson + 1}`}</h2>
                <span style={{ marginLeft: "auto", padding: "2px 10px", borderRadius: 20, background: "#f5f3ff", color: "#7C3AED", fontSize: 12, fontWeight: 600 }}>⏱ {currentLesson.duration}</span>
              </div>
              <p style={{ color: "#6b7280", fontSize: 14, lineHeight: 1.7, margin: "0 0 1rem" }}>
                Este módulo explora <strong>{currentModule.title}</strong> de forma prática e objetiva.
                Cada aula foi estruturada para te levar do zero à aplicação real, combinando teoria essencial com exercícios práticos.
              </p>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  disabled={activeLesson === 0 && activeModule === 0}
                  onClick={() => {
                    if (activeLesson > 0) setActiveLesson(l => l - 1);
                    else if (activeModule > 0) { setActiveModule(m => m - 1); setActiveLesson((modules[activeModule - 1]?.lessons?.length || 1) - 1); }
                  }}
                  style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#fff", color: "#374151", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}
                >
                  ← Anterior
                </button>
                <button
                  onClick={() => {
                    markComplete(activeModule, activeLesson);
                    const mod = modules[activeModule];
                    if (activeLesson < (mod?.lessons?.length || 0) - 1) setActiveLesson(l => l + 1);
                    else if (activeModule < modules.length - 1) { setActiveModule(m => m + 1); setActiveLesson(0); }
                  }}
                  style={{ padding: "8px 20px", borderRadius: 8, border: "none", background: "#7C3AED", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}
                >
                  Marcar como concluída →
                </button>
              </div>
            </div>
          </div>

          {chatOpen && (
            <div style={{ width: 300, flexShrink: 0, background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", display: "flex", flexDirection: "column", height: "fit-content", maxHeight: 480, overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid #e5e7eb", display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 16 }}>🤖</span>
                <span style={{ fontWeight: 700, fontSize: 14, color: "#111" }}>IA Tutora</span>
                <span style={{ marginLeft: "auto", width: 8, height: 8, borderRadius: "50%", background: "#22c55e" }} />
              </div>
              <div style={{ flex: 1, overflowY: "auto", padding: "12px", display: "flex", flexDirection: "column", gap: 8, minHeight: 200, maxHeight: 300 }}>
                {chatHistory.map((m, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
                    <div style={{ maxWidth: "85%", padding: "8px 12px", borderRadius: m.role === "user" ? "12px 12px 4px 12px" : "12px 12px 12px 4px", background: m.role === "user" ? "#7C3AED" : "#f5f3ff", color: m.role === "user" ? "#fff" : "#374151", fontSize: 13, lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                      {m.text}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div style={{ display: "flex", gap: 4, padding: "8px 12px" }}>
                    {[0, 1, 2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#7C3AED", animation: `bounce 0.9s ${i * 0.15}s ease-in-out infinite` }} />)}
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              <div style={{ padding: "10px", borderTop: "1px solid #e5e7eb", display: "flex", gap: 6 }}>
                <input
                  value={chatMsg}
                  onChange={e => setChatMsg(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendChat()}
                  placeholder="Pergunte algo…"
                  style={{ flex: 1, padding: "6px 10px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 13, outline: "none", fontFamily: "inherit" }}
                />
                <button onClick={sendChat} disabled={chatLoading || !chatMsg.trim()} style={{ width: 34, height: 34, borderRadius: 8, background: "#7C3AED", border: "none", color: "#fff", cursor: "pointer", fontSize: 16 }}>↑</button>
              </div>
              <div style={{ padding: "0 10px 10px", display: "flex", gap: 4, flexWrap: "wrap" }}>
                {["Explique melhor", "Dê exemplos", "Crie exercícios"].map(s => (
                  <button key={s} onClick={() => { setChatMsg(s); }} style={{ padding: "3px 8px", borderRadius: 12, border: "1px solid #e9d5ff", background: "#f5f3ff", color: "#7C3AED", fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}>{s}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); opacity: 0.4; }
          50% { transform: translateY(-4px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("home");
  const [openCourse, setOpenCourse] = useState(null);
  const [extraCourses] = useState([]);

  function handleOpenCourse(c) {
    setOpenCourse(c);
    setScreen("course");
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f9fafb" }}>
      <Navbar onGoHome={() => setScreen("home")} />
      {screen === "home" && (
        <HomePage
          courses={extraCourses}
          onOpenCourse={handleOpenCourse}
        />
      )}
      {screen === "course" && openCourse && (
        <CourseView course={openCourse} onBack={() => setScreen("home")} />
      )}
    </div>
  );
}