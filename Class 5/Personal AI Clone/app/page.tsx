"use client";

import { useState } from "react";

type IconName = "arrow" | "spark" | "grid" | "database" | "brain" | "cloud" | "chart" | "external" | "mail" | "linkedin" | "menu" | "close";
type ChatMessage = { role: "user" | "assistant"; content: string };

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <><path d="M5 12h13" /><path d="m13 6 6 6-6 6" /></>,
    spark: <><path d="m12 3-1.5 5.5L5 10l5.5 1.5L12 17l1.5-5.5L19 10l-5.5-1.5L12 3Z" /><path d="m19 16-.7 2.3L16 19l2.3.7L19 22l.7-2.3L22 19l-2.3-.7L19 16Z" /></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    database: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5" /><path d="M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7" /></>,
    brain: <><path d="M9.5 4.5A3.5 3.5 0 0 0 6 8a3.5 3.5 0 0 0 .5 6.9A3.5 3.5 0 0 0 10 19v-6.5a3 3 0 0 1-3-3" /><path d="M14.5 4.5A3.5 3.5 0 0 1 18 8a3.5 3.5 0 0 1-.5 6.9A3.5 3.5 0 0 1 14 19v-6.5a3 3 0 0 0 3-3" /><path d="M10 7.5h4M10 16.5h4" /></>,
    cloud: <><path d="M7.5 18h9a4.5 4.5 0 1 0-.5-8.97A6 6 0 0 0 4.2 11.2 3.5 3.5 0 0 0 7.5 18Z" /></>,
    chart: <><path d="M4 19V5" /><path d="M4 19h16" /><path d="m7 15 3-4 3 2 5-6" /><path d="M17 7h1v1" /></>,
    external: <><path d="M14 4h6v6" /><path d="m20 4-9 9" /><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    linkedin: <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

const roles = [
  { year: "2024 — now", company: "WeCrunch", title: "Data & AI Engineer", location: "Dubai · remote", tone: "current", copy: "Building the connective tissue between enterprise data and practical intelligence — from LLM-powered SQL to resilient multi-cloud ELT." },
  { year: "2024 — now", company: "S.M.I.T", title: "Data Engineer Instructor", location: "Karachi", tone: "teal", copy: "Teaching the next wave of builders through an AWS-focused curriculum for 150+ students and 10+ applied projects." },
  { year: "2024 — 2025", company: "Octdaily", title: "AI Engineer", location: "United States", tone: "violet", copy: "Shipped healthcare AI: knowledge graphs, natural-language SQL, conversational support, and physician decision tools." },
  { year: "2021 — 2024", company: "Create Impact", title: "Artificial Intelligence Engineer", location: "Karachi", tone: "amber", copy: "Led production AI systems and teams, including a recommendation engine that lifted user engagement by 25%." },
  { year: "2021", company: "NCAI · NEDUET", title: "Project Management Intern", location: "Pakistan", tone: "blue", copy: "Managed an AI club web project from requirements to launch, aligning cross-functional teams around delivery." },
];

const projects = [
  { category: "AI systems", label: "01", title: "Text-to-SQL copilots", desc: "Natural language interfaces that let teams query complex datasets without waiting on an analyst.", tags: ["LLMs", "DuckDB", "RAG"], accent: "pink" },
  { category: "Data platforms", label: "02", title: "Sub-hourly FMCG intelligence", desc: "Streaming ingestion and medallion architecture for market-share decisions while the signal is still fresh.", tags: ["Databricks", "Spark", "Event Grid"], accent: "teal" },
  { category: "Healthcare AI", label: "03", title: "Clinical context engine", desc: "Knowledge graphs and patient history visualizations that help move clinical decisions forward.", tags: ["Knowledge graphs", "NLP", "FastAPI"], accent: "violet" },
];

const suggestedQuestions = [
  "What does Uzair build at WeCrunch?",
  "What research areas match his experience?",
  "How has he used AI in healthcare?",
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState("All work");
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "I’m Uzair’s profile assistant. Ask me about his experience, systems, projects, or research directions connected to data and AI." },
  ]);
  const filteredProjects = filter === "All work" ? projects : projects.filter((project) => project.category === filter);

  const closeMenu = () => setMenuOpen(false);

  async function askAssistant(question = chatInput) {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isChatLoading) return;

    const nextMessages = [...chatMessages, { role: "user" as const, content: trimmedQuestion }];
    setChatMessages(nextMessages);
    setChatInput("");
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await response.json();
      setChatMessages((current) => [...current, { role: "assistant", content: response.ok ? data.answer : data.error }]);
    } catch {
      setChatMessages((current) => [...current, { role: "assistant", content: "The profile assistant is unavailable right now. Please try again shortly." }]);
    } finally {
      setIsChatLoading(false);
    }
  }

  return (
    <main>
      <div className="grain" />
      <nav className="nav shell">
        <a className="brand" href="#top" onClick={closeMenu} aria-label="Muhammad Uzair Khan home">
          <span className="brand-mark">UK</span>
          <span className="brand-name">Muhammad Uzair<br /><i>Uzair</i> Khan</span>
        </a>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close navigation" : "Open navigation"}>
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
        <div className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#journey" onClick={closeMenu}>Journey</a>
          <a href="#work" onClick={closeMenu}>Work</a>
          <a href="#contact" className="nav-cta" onClick={closeMenu}>Let&apos;s talk <Icon name="arrow" size={15} /></a>
        </div>
      </nav>

      <section className="hero shell" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" /> Available for ambitious problems <span className="eyebrow-line" /></div>
          <h1>Data systems.<br /><span>Human impact.</span></h1>
          <p className="hero-lede">I&apos;m Uzair — a Data &amp; AI Engineer building production-grade platforms, intelligent products, and the systems that make better decisions possible.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#work">Explore my work <Icon name="arrow" size={17} /></a>
            <a className="text-link" href="https://www.linkedin.com/in/muhammaduzairkhan1" target="_blank" rel="noreferrer">LinkedIn <Icon name="external" size={15} /></a>
          </div>
        </div>
        <div className="hero-visual" aria-label="Abstract data architecture visual">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="core-card">
            <span className="core-label">SYSTEM / LIVE</span>
            <div className="core-glyph"><span /><span /><span /><span /><span /></div>
            <strong>Build with<br /><em>signal.</em></strong>
            <div className="core-readout"><span>DATA / AI</span><span>PK · UAE</span></div>
          </div>
          <span className="visual-tag tag-top">MULTI-CLOUD <i>✦</i></span>
          <span className="visual-tag tag-bottom">5+ YEARS <i>↗</i></span>
        </div>
        <div className="hero-footnote">Scroll to explore <span>↓</span></div>
      </section>

      <section className="ticker" aria-label="Focus areas">
        <div className="ticker-track"><span>DATA ARCHITECTURE</span><b>✦</b><span>AI ENGINEERING</span><b>✦</b><span>INTELLIGENT AUTOMATION</span><b>✦</b><span>DATA ARCHITECTURE</span><b>✦</b><span>AI ENGINEERING</span><b>✦</b><span>INTELLIGENT AUTOMATION</span><b>✦</b></div>
      </section>

      <section className="section shell about-section" id="about">
        <div className="section-kicker"><span>01</span> / About me</div>
        <div className="about-grid">
          <div><h2>Engineering<br /><span>with intent.</span></h2></div>
          <div className="about-copy"><p className="large-copy">I work where data, product, and possibility meet. My focus is turning messy inputs into reliable infrastructure — then layering intelligence on top.</p><p>Across Azure and AWS, I design the pipelines, models, and AI experiences that help teams move with more clarity. From FMCG market strategy to healthcare workflows, the through-line is simple: make complex systems feel useful.</p><a className="arrow-link" href="#journey">See the journey <Icon name="arrow" size={16} /></a></div>
        </div>
        <div className="metrics">
          <div className="metric"><strong>40<span>%</span></strong><small>reporting performance<br />improvement</small></div>
          <div className="metric"><strong>30<span>%</span></strong><small>compute cost<br />reduction</small></div>
          <div className="metric"><strong>150<span>+</span></strong><small>future builders<br />taught</small></div>
          <div className="metric metric-note"><Icon name="spark" size={19} /><small>Good systems should<br />quietly change the room.</small></div>
        </div>
      </section>

      <section className="section shell journey-section" id="journey">
        <div className="section-heading-row"><div className="section-kicker"><span>02</span> / Career journey</div><span className="section-note">A timeline in motion ↗</span></div>
        <div className="journey-intro"><h2>From first principles<br />to <span>frontier systems.</span></h2><p>Every role has added a new layer: project leadership, applied AI, cloud data platforms, and now the space where they converge.</p></div>
        <div className="timeline">{roles.map((role, index) => <article className={`timeline-item ${index === 0 ? "is-current" : ""}`} key={`${role.company}-${role.title}`}><div className="timeline-marker"><span className={`marker-dot ${role.tone}`} /><span className="marker-line" /></div><div className="timeline-date">{role.year}</div><div className="timeline-content"><div className="timeline-title"><h3>{role.company}</h3><span>{role.location}</span></div><h4>{role.title}</h4><p>{role.copy}</p></div><div className="timeline-index">0{index + 1}</div></article>)}</div>
      </section>

      <section className="section shell toolkit-section">
        <div className="section-kicker"><span>03</span> / Toolkit</div>
        <div className="toolkit-grid">
          <div className="toolkit-intro"><h2>The stack is<br /><span>only the start.</span></h2><p>Tools change. The instinct to find the signal in the noise stays.</p></div>
          <div className="stack-list">
            <div className="stack-row"><div className="stack-icon pink-icon"><Icon name="database" /></div><div><strong>Data platforms</strong><span>Databricks · Snowflake · Delta Lake · PySpark</span></div><b>01</b></div>
            <div className="stack-row"><div className="stack-icon teal-icon"><Icon name="cloud" /></div><div><strong>Cloud architecture</strong><span>Azure · AWS · ADF · Glue · Step Functions</span></div><b>02</b></div>
            <div className="stack-row"><div className="stack-icon violet-icon"><Icon name="brain" /></div><div><strong>AI &amp; automation</strong><span>LLMs · RAG · LangGraph · OpenAI APIs · NLP</span></div><b>03</b></div>
            <div className="stack-row"><div className="stack-icon amber-icon"><Icon name="chart" /></div><div><strong>Decision layer</strong><span>Power BI · Data modelling · Real-time analytics</span></div><b>04</b></div>
          </div>
        </div>
      </section>

      <section className="section shell work-section" id="work">
        <div className="section-heading-row"><div className="section-kicker"><span>04</span> / Selected work</div><a className="text-link" href="mailto:uzair.metro@gmail.com">Have a project in mind? <Icon name="arrow" size={15} /></a></div>
        <div className="work-heading"><h2>Proof of <span>possibility.</span></h2><div className="filter-tabs">{["All work", "AI systems", "Data platforms", "Healthcare AI"].map((item) => <button className={filter === item ? "active" : ""} key={item} onClick={() => setFilter(item)}>{item}</button>)}</div></div>
        <div className="project-grid">{filteredProjects.map((project) => <article className={`project-card ${project.accent}`} key={project.label}><div className="project-top"><span className="project-label">{project.label} — {project.category}</span><span className="project-arrow"><Icon name="arrow" size={17} /></span></div><div className="project-art"><div className="art-grid" /><div className="art-orb" /><span className="art-caption">{project.category === "AI systems" ? "QUERY → INSIGHT" : project.category === "Data platforms" ? "RAW → SIGNAL" : "CONTEXT → CARE"}</span></div><h3>{project.title}</h3><p>{project.desc}</p><div className="tag-row">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></article>)}</div>
      </section>

      <section className="section shell assistant-section" id="assistant">
        <div className="section-heading-row"><div className="section-kicker"><span>05</span> / Ask the clone</div><span className="section-note"><span className="live-pip" /> Grounded in Uzair&apos;s profile</span></div>
        <div className="assistant-intro"><div><h2>A direct line to<br /><span>the context.</span></h2><p>Curious about a project, a technology, or the research behind the work? Ask the profile assistant.</p></div><div className="assistant-prompt-list"><span>Good questions to start with</span>{suggestedQuestions.map((question) => <button key={question} onClick={() => askAssistant(question)}>{question}<Icon name="arrow" size={14} /></button>)}</div></div>
        <div className="chat-window">
          <div className="chat-topbar"><div className="chat-identity"><span className="chat-avatar"><Icon name="spark" size={16} /></span><div><strong>UZ / PROFILE ASSISTANT</strong><span>Answers about experience, systems &amp; research</span></div></div><span className="chat-status"><i /> online</span></div>
          <div className="chat-log" aria-live="polite">{chatMessages.map((message, index) => <div className={`chat-message ${message.role}`} key={`${message.role}-${index}`}><span className="message-role">{message.role === "assistant" ? "UZ / AI" : "YOU"}</span><p>{message.content}</p></div>)}{isChatLoading && <div className="chat-message assistant"><span className="message-role">UZ / AI</span><p className="typing"><i /><i /><i /></p></div>}</div>
          <form className="chat-form" onSubmit={(event) => { event.preventDefault(); void askAssistant(); }}><input value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Ask about Uzair&apos;s work..." aria-label="Ask the profile assistant" maxLength={2400} /><button type="submit" disabled={!chatInput.trim() || isChatLoading} aria-label="Send question"><Icon name="arrow" size={17} /></button></form>
          <p className="chat-disclaimer">Profile-grounded answers only · For general technical guidance, ask about a topic connected to Uzair&apos;s work.</p>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="shell contact-inner"><div className="section-kicker light"><span>06</span> / Next chapter</div><h2>Let&apos;s build what<br /><em>should exist.</em></h2><div className="contact-bottom"><p>For collaborations, opportunities, or a good conversation about data and AI.</p><a className="button button-light" href="mailto:uzair.metro@gmail.com">Start a conversation <Icon name="arrow" size={17} /></a></div></div><div className="contact-orbit" /></section>

      <footer className="footer shell"><span>© 2026 Muhammad Uzair Khan</span><span className="footer-center">Made with clarity <i>✦</i></span><div className="footer-links"><a href="mailto:uzair.metro@gmail.com"><Icon name="mail" size={15} /> Email</a><a href="https://www.linkedin.com/in/muhammaduzairkhan1" target="_blank" rel="noreferrer"><Icon name="linkedin" size={15} /> LinkedIn</a></div></footer>
    </main>
  );
}
