import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate, Link } from "react-router-dom";
import "./Home.css";

const CODE_LINES = [
  "import { flowEngine, adPipeline } from '@flow/core';",
  "const adAgent = new MultiAgentAdEngine({ mode: 'A+B+C' });",
  "await adAgent.initialize({ voiceSynthesis: true, uniquenessCheck: 'deep' });",
  "SYSTEM: INITIALIZING FLOW STUDIO V2.4...",
  "STT: Loading Whisper-v3 Speech-to-Text model [OK]",
  "MARKETING: Loading demographic hooks & viral patterns [OK]",
  "UNIQUENESS: Connecting global ad auction database [CONNECTED]",
  "RENDER: Multi-format video composition module ready",
  "const script = await adAgent.generateScript({ length: '30s', tone: 'high-retention' });",
  "adPipeline.syncAudioToTimeline({ captions: 'auto-burn', music: 'commercial-licensed' });",
  "adAgent.runUniquenessValidation({ dimensions: 5, threshold: 0.88 });",
  "status: 200 OK | ready_for_ingest | user_tier: creator",
  "export default async function renderAdCampaign() { return await adPipeline.compile(); }",
  "FLOW_AGENT: Audio extraction running... 100% complete",
  "FLOW_AGENT: Hook generation: 'This 1 simple change doubled our ROAS...'",
  "FLOW_AGENT: AI scene generation synced to 134bpm track",
  ">> INITIALIZING WORKSPACE INTERFACE... PRESS ENTER",
  "0x7F4A01: core_pipeline_active | memory_alloc: optimal",
  "console.log('FLOW Studio active - shipping conversion-ready video ads');",
];

function getStoredUser() {
  try {
    const raw = localStorage.getItem("flow_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readUserState() {
  const stored = getStoredUser();
  const isLoggedIn = Boolean(stored?.isLoggedIn);
  const tier = stored?.tier ? String(stored.tier).trim() : "";
  const planFlagSelected = localStorage.getItem("flow_plan_selected") === "true";
  const lower = tier.toLowerCase();

  const hasSelectedPlan =
    planFlagSelected ||
    lower.includes("starter") ||
    lower.includes("creator") ||
    lower.includes("studio team") ||
    lower.includes("pro") ||
    (lower.includes("basic") && !lower.includes("demo"));

  return {
    isLoggedIn,
    tier: tier || "No Plan Selected",
    hasSelectedPlan,
    raw: stored,
  };
}

const MODES = [
  {
    code: "Mode A",
    title: "VIDEO-TO-VIDEO",
    desc: "Extracts audio, transcribes via Speech-to-Text, finds key moments, and builds a fresh edit with AI fills.",
  },
  {
    code: "Mode B",
    title: "PROMPT-TO-VIDEO",
    desc: "Generates an editable script, pairs it with your voiceover and photos/clips, and syncs everything automatically.",
  },
  {
    code: "Mode C",
    title: "100% AI PROMPT-TO-VIDEO",
    desc: "Turns business details alone into script, AI scenes, voice-over, transitions, and final ad.",
  },
];

const POPUP_PLANS = [
  {
    id: "Starter",
    badge: "Ideas & Scripts",
    name: "Starter",
    audience: "Ideas & scripts only",
    monthlyPrice: 19,
    yearlyPrice: 190,
    highlighted: false,
    accent: "starter",
    ctaLabel: "Choose Starter →",
  },
  {
    id: "Basic",
    badge: "Launch Offer",
    name: "Creator",
    audience: "Weekly solo founder",
    monthlyPrice: 49,
    promoMonthlyPrice: 25,
    yearlyPrice: 490,
    highlighted: true,
    accent: "creator",
    ctaLabel: "Claim Creator →",
  },
  {
    id: "Pro",
    badge: "Team & Volume",
    name: "Studio Team",
    audience: "Partners & team prep",
    monthlyPrice: 99,
    yearlyPrice: 990,
    highlighted: false,
    accent: "luxury",
    ctaLabel: "Choose Team →",
  },
];

const POPUP_MATRIX_GROUPS = [
  {
    category: "Scripts & Ideation",
    rows: [
      {
        keyword: "Client Q&A ideas",
        detail:
          "3 new ideas per clip from client questions, with “working this week” proof and idea memory.",
        values: [true, true, true],
      },
      {
        keyword: "Monthly scripts",
        detail:
          "Unlimited per idea on Starter, 12 scripts on Creator, and 30 scripts on Studio Team.",
        values: ["Unlimited", "12 / mo", "30 / mo"],
      },
      {
        keyword: "Teleprompter",
        detail:
          "Adjustable speed, camera-side text, free recording, and “repeat sentence”.",
        values: [true, true, true],
      },
    ],
  },
  {
    category: "Edit & AI B-Roll",
    rows: [
      {
        keyword: "Approved / processed",
        detail:
          "Monthly approved clips and total processed clips including +3 buffer.",
        values: [false, "12 / 15 clips", "30 / 33 clips"],
      },
      {
        keyword: "AI B-roll (no people)",
        detail:
          "Generated B-roll frames without people: 24/mo on Creator and 60/mo on Studio Team.",
        values: [false, "24 / mo", "60 / mo"],
      },
      {
        keyword: "Captions & formats",
        detail:
          "Pause removal, glossary captions, licensed music, and 9:16 + 1:1 exports.",
        values: [false, true, true],
      },
    ],
  },
  {
    category: "Review & Team",
    rows: [
      {
        keyword: "Approval & 3 reworks",
        detail:
          "Fact-check + approval before export, 3 free reworks, and final + raw download.",
        values: [false, true, true],
      },
      {
        keyword: "Team access",
        detail:
          "Teammate prepares and founder approves for up to 3 users.",
        values: [false, false, "Up to 3 users"],
      },
    ],
  },
];

function PopupCheckIcon({ accent }) {
  return (
    <span className={`popup-matrix-check is-${accent}`} aria-label="Included">
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M3.5 8.4L6.6 11.4L12.6 4.8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function PopupDashIcon() {
  return (
    <span className="popup-matrix-dash" aria-label="Not included">
      —
    </span>
  );
}

function renderPopupCellValue(val, accent) {
  if (val === true) return <PopupCheckIcon accent={accent} />;
  if (val === false || val === "—") return <PopupDashIcon />;
  return <span className={`popup-matrix-pill is-${accent}`}>{val}</span>;
}

function isProfileSummaryCompleted() {
  return localStorage.getItem("flow_profile_completed") === "true";
}

function Home() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  const [user, setUser] = useState(() => readUserState());
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoYearly, setPromoYearly] = useState(false);
  const [showAccessModal, setShowAccessModal] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 12 });

  useEffect(() => {
    const syncUser = () => setUser(readUserState());
    window.addEventListener("storage", syncUser);
    window.addEventListener("flow-auth-change", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("flow-auth-change", syncUser);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const fontSize = 12;
    const columns = Math.ceil(canvas.width / 26);

    const streamStates = Array.from({ length: columns }, () => {
      const line = CODE_LINES[Math.floor(Math.random() * CODE_LINES.length)];
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height,
        speed: 0.55 + Math.random() * 0.95,
        line,
        charIdx: 0,
        opacity: 0.1 + Math.random() * 0.18,
      };
    });

    let animationId;
    const draw = () => {
      ctx.fillStyle = "rgba(2, 4, 3, 0.22)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px monospace`;

      streamStates.forEach((s) => {
        ctx.fillStyle = `rgba(74, 222, 128, ${s.opacity})`;

        const textToDraw = s.line.substring(0, s.charIdx + 1);
        ctx.fillText(textToDraw, s.x, s.y);

        s.y += s.speed;
        if (Math.random() > 0.78) {
          s.charIdx = (s.charIdx + 1) % s.line.length;
        }

        if (s.y > canvas.height) {
          s.y = Math.random() * -140 - 40;
          s.x = Math.random() * canvas.width;
          s.line = CODE_LINES[Math.floor(Math.random() * CODE_LINES.length)];
          s.charIdx = 0;
          s.speed = 0.55 + Math.random() * 0.95;
          s.opacity = 0.1 + Math.random() * 0.18;
        }
      });

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationId);
    };
  }, []);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y });
  };

  /**
   * 1. Verifică dacă utilizatorul este logat / are cont
   * 2. Verifică dacă are un plan de abonament selectat
   * 3. Doar după ambele verificări permite accesul în Studio (/upload)
   */
  const handleStartCreating = () => {
    const latest = readUserState();
    setUser(latest);

    if (!latest.isLoggedIn || !latest.hasSelectedPlan) {
      setShowAccessModal(true);
      return;
    }

    navigate("/upload");
  };

  const handleSelectPlanFromPopup = (plan) => {
    const current = getStoredUser();
    const alreadyCompletedSummary = isProfileSummaryCompleted();
    const nextDestination = alreadyCompletedSummary
      ? "/profile_summary"
      : "/profile";

    const chosenTier =
      plan.id === "Basic" && !promoYearly && plan.promoMonthlyPrice
        ? `Creator (Promo €${plan.promoMonthlyPrice}/mo)`
        : plan.id;

    localStorage.setItem("flow_plan_selected", "true");
    if (!alreadyCompletedSummary) {
      localStorage.setItem("flow_profile_completed", "false");
    }

    setShowPromoModal(false);

    if (current?.isLoggedIn) {
      const updated = {
        ...current,
        tier: chosenTier,
        billingCycle: promoYearly ? "yearly" : "monthly",
      };
      localStorage.setItem("flow_user", JSON.stringify(updated));
      window.dispatchEvent(new Event("flow-auth-change"));
      setUser(readUserState());
      navigate(nextDestination, { replace: true });
    } else {
      navigate("/login", {
        state: { redirectTo: nextDestination, selectedTier: chosenTier },
      });
    }
  };

  const step1Done = user.isLoggedIn;
  const step2Done = user.hasSelectedPlan;
  const allChecksPassed = step1Done && step2Done;

  return (
    <main
      className="home-page"
      onMouseMove={handleMouseMove}
      style={{
        "--spot-x": `${spotlight.x}%`,
        "--spot-y": `${spotlight.y}%`,
      }}
    >
      <canvas ref={canvasRef} className="home-terminal-canvas" />
      <div className="home-vignette" aria-hidden="true" />

      <div className="home-container">
        {/* 1. INTRODUCTION + PLATFORM OVERVIEW */}
        <section className="home-hero-section">
          <div className="hero-top-pills">
            <div className="studio-status-pill">
              <span className="status-dot" />
              <span>FLOW STUDIO • AD ENGINE</span>
            </div>
            <span className="home-badge">
              Video Marketing &amp; Content Creation
            </span>
          </div>

          <h1 className="home-title">
            From Idea to Ad in <span>FLOW</span>
          </h1>

          <p className="home-subtitle">
            You don&apos;t need video editing or marketing expertise to ship
            flawless ads.
          </p>

          <p className="home-platform-intro">
            <strong>FLOW</strong> is an AI-powered video ad studio that turns
            raw footage, scripts, or simple business prompts into high-retention
            commercials, complete with scroll-stopping hooks, voiceover sync,
            captions, licensed music, brand styling, and uniqueness checks.
          </p>

          <div className="home-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={handleStartCreating}
            >
              Start Creating →
            </button>

            <Link to="/product" className="btn-secondary">
              Full Architecture &amp; Modules
            </Link>

            <button
              type="button"
              className="btn-promo-pill"
              onClick={() => setShowPromoModal(true)}
            >
              ⚡ Creator Offer 
            </button>
          </div>
        </section>

        {/* 2. HOW ARE WE ANY DIFFERENT + BIG CLOSING MOTTO */}
        <section className="home-diff-section" aria-labelledby="diff-heading">
          <div className="home-diff-inner">
            <div className="home-diff-header">
              <div className="home-diff-pill">
                <span className="home-diff-dot" aria-hidden="true" />
                <span>2027 CREATIVE STANDARD</span>
              </div>

              <h2 id="diff-heading" className="home-diff-title">
                How Are We <span>Any Different?</span>
              </h2>
            </div>

            <div className="home-diff-bento">
              <article className="diff-bento-card is-featured">
                <div className="diff-card-head">
                  <span className="diff-num">01</span>
                  <span className="diff-tag">Human Creativity First</span>
                </div>
                <p>
                  We don’t create AI videos just for the sake of using AI. We put
                  human creativity, originality, and strategic thinking at the
                  heart of every advertisement. Technology is simply our tool to
                  make great advertising easier, faster, and more accessible.
                </p>
              </article>

              <article className="diff-bento-card">
                <div className="diff-card-head">
                  <span className="diff-num">02</span>
                  <span className="diff-tag">First-Second Identity</span>
                </div>
                <p>
                  Our vision goes beyond generating videos. We want to create
                  content so visually distinctive and deeply personalized that
                  people recognize your brand within the first few seconds. Before
                  the message is even delivered, they should be thinking:{" "}
                  <em className="diff-inline-quote">
                    “Oh, I know this brand.”
                  </em>
                </p>
              </article>

              <article className="diff-bento-card">
                <div className="diff-card-head">
                  <span className="diff-num">03</span>
                  <span className="diff-tag">Beyond Recycled Templates</span>
                </div>
                <p>
                  We’re tired of seeing the same repetitive advertisements,
                  recycled templates, and predictable visuals that make audiences
                  lose interest before the message even reaches them. Advertising
                  should never feel like something people are waiting to skip.
                </p>
              </article>

              <article className="diff-bento-card is-spanning">
                <div className="diff-card-head">
                  <span className="diff-num">04</span>
                  <span className="diff-tag">Attention &amp; Psychology</span>
                </div>
                <p>
                  That’s why we focus on understanding what actually captures
                  human attention. By combining AI with psychological principles,
                  we tailor every creative decision to the target audience: age,
                  preferences, color psychology, visual composition, pacing,
                  music, intensity, and emotional energy.
                </p>

                <div className="diff-signals-row" aria-hidden="true">
                  <span>Color Psychology</span>
                  <span>Visual Composition</span>
                  <span>Pacing &amp; Music</span>
                  <span>Emotional Energy</span>
                </div>
              </article>
            </div>

            <div className="home-motto-stage" aria-label="Brand motto">
              <div className="motto-ambient-ring" aria-hidden="true" />
              <div className="motto-stack">
                <span className="motto-step is-s1">Don’t just advertise.</span>
                <span className="motto-step is-s2">Make an impression.</span>
                <span className="motto-step is-s3">Build recognition.</span>
                <strong className="motto-step is-heroic">
                  Make your brand unforgettable.
                </strong>
              </div>
            </div>
          </div>
        </section>

        {/* 3. MODEL COMPARISON (STARTER / CREATOR / STUDIO TEAM) */}
        <section className="showcase-section">
          <div className="section-header">
            <span className="section-tag">Plans</span>
            <h2>Pick Your Workflow</h2>
            <p>
              Compare Starter, Creator, and Studio Team.
            </p>
          </div>

          <div className="modes-strip modes-in-showcase">
            {MODES.map((mode) => (
              <div className="mode-mini-card" key={mode.code}>
                <div className="mode-card-top">
                  <span className="mode-code">{mode.code}</span>
                </div>
                <h3>{mode.title}</h3>
                <p>{mode.desc}</p>
              </div>
            ))}
          </div>

          <div className="showcase-grid">
            <div className="comparison-card">
              <div className="comparison-header">
                <h3>Starter vs. Creator vs. Studio Team</h3>
                <button
                  type="button"
                  className="inline-offer-link"
                  onClick={() => setShowPromoModal(true)}
                >
                  ⚡ Creator Offer (€25/mo) →
                </button>
              </div>

              <div className="comparison-table">
                <div className="comp-row comp-head">
                  <span>Feature</span>
                  <span>Starter (€19)</span>
                  <span>Creator (€49)</span>
                  <span>Studio Team (€99)</span>
                </div>
                <div className="comp-row">
                  <span className="comp-cap">Scripts / Clips</span>
                  <span>Unlimited scripts</span>
                  <span className="creator-col">12 scripts • 12/15 clips</span>
                  <span className="luxury-col">30 scripts • 30/33 clips</span>
                </div>
                <div className="comp-row">
                  <span className="comp-cap">Ideas &amp; Teleprompter</span>
                  <span>3 ideas/clip + teleprompter</span>
                  <span className="creator-col">Included + idea memory</span>
                  <span className="luxury-col">Included + idea memory</span>
                </div>
                <div className="comp-row">
                  <span className="comp-cap">AI B-Roll (no people)</span>
                  <span>—</span>
                  <span className="creator-col">24 frames / mo</span>
                  <span className="luxury-col">60 frames / mo</span>
                </div>
                <div className="comp-row">
                  <span className="comp-cap">Captions &amp; Formats</span>
                  <span>Script &amp; ideas only</span>
                  <span className="creator-col">Glossary + 9:16 &amp; 1:1</span>
                  <span className="luxury-col">Glossary + 9:16 &amp; 1:1</span>
                </div>
                <div className="comp-row">
                  <span className="comp-cap">Team &amp; Approval</span>
                  <span>Solo</span>
                  <span className="creator-col">3 reworks + approval</span>
                  <span className="luxury-col">Up to 3 users + approval</span>
                </div>
              </div>

              <div className="comparison-footer">
                <button
                  type="button"
                  className="btn-primary full-width"
                  onClick={() => navigate("/prices")}
                >
                  See Full Pricing →
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 4. CLEAN PRICES-STYLE OFFER POP-UP */}
      {showPromoModal &&
        createPortal(
          <div
            className="modal-backdrop"
            onClick={() => setShowPromoModal(false)}
          >
            <div
              className="modal-box promo-matrix-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowPromoModal(false)}
                aria-label="Close modal"
              >
                ✕
              </button>

              <div className="promo-modal-top">
                <div>
                  <span className="modal-badge">
                    Special Offer • Creator €25/mo
                  </span>
                  <h2 className="modal-title promo-modal-title">
                    Plan Comparison
                  </h2>
                  <p className="modal-desc promo-modal-sub">
                    Hover a feature for details • Prices exclude VAT
                  </p>
                </div>

                <div
                  className="global-billing-toggle"
                  role="group"
                  aria-label="Billing frequency"
                >
                  <button
                    type="button"
                    className={`billing-cycle-btn ${
                      !promoYearly ? "is-active" : ""
                    }`}
                    onClick={() => setPromoYearly(false)}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    className={`billing-cycle-btn ${
                      promoYearly ? "is-active" : ""
                    }`}
                    onClick={() => setPromoYearly(true)}
                  >
                    Annual{" "}
                    <span className="billing-bonus-tag">2 mos free</span>
                  </button>
                </div>
              </div>

              <div className="popup-matrix-wrapper">
                <div className="popup-matrix-scroll">
                  <table className="popup-pricing-matrix">
                    <thead>
                      <tr>
                        <th className="popup-matrix-corner">
                          <div className="popup-matrix-header-stack">
                            <span className="popup-matrix-corner-kicker">
                              Plans
                            </span>
                            <span className="popup-matrix-corner-title">
                              Overview
                            </span>
                            <p className="popup-matrix-corner-note">
                              Hover keywords for info
                            </p>
                          </div>
                        </th>

                        {POPUP_PLANS.map((plan) => {
                          const displayPrice = promoYearly
                            ? plan.yearlyPrice
                            : plan.promoMonthlyPrice || plan.monthlyPrice;
                          const strikePrice =
                            !promoYearly && plan.promoMonthlyPrice
                              ? `€${plan.monthlyPrice}`
                              : null;
                          const unit = promoYearly ? "/ yr" : "/ mo";
                          const altNote = promoYearly
                            ? `€${(plan.yearlyPrice / 12).toFixed(2)}/mo`
                            : `€${plan.yearlyPrice}/yr`;

                          return (
                            <th
                              key={plan.id}
                              scope="col"
                              className={`popup-matrix-plan-th is-${plan.accent}`}
                            >
                              <div className="popup-matrix-header-stack">
                                <div className="popup-matrix-plan-top">
                                  <span className="popup-matrix-plan-badge">
                                    {plan.badge}
                                  </span>
                                  {plan.highlighted && (
                                    <span className="popup-matrix-popular-tag">
                                      Popular
                                    </span>
                                  )}
                                </div>

                                <div className="popup-matrix-plan-name">
                                  {plan.name}
                                </div>
                                <p className="popup-matrix-plan-audience">
                                  {plan.audience}
                                </p>

                                <div className="popup-matrix-plan-footer">
                                  <div className="popup-matrix-plan-price">
                                    {strikePrice && (
                                      <del className="popup-strike-price">
                                        {strikePrice}
                                      </del>
                                    )}
                                    <strong>€{displayPrice}</strong>
                                    <span>{unit} + VAT</span>
                                  </div>
                                  <div className="popup-matrix-plan-alt">
                                    {altNote}
                                  </div>

                                  <button
                                    type="button"
                                    className={`popup-matrix-cta is-${plan.accent}`}
                                    onClick={() => handleSelectPlanFromPopup(plan)}
                                  >
                                    {plan.ctaLabel}
                                  </button>
                                </div>
                              </div>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>

                    <tbody>
                      {POPUP_MATRIX_GROUPS.map((group) => (
                        <PopupGroupRows
                          key={group.category}
                          group={group}
                          plans={POPUP_PLANS}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* 5. STUDIO ACCESS GATE: PAS 1 CONT -> PAS 2 SUBSCRIPTION -> PAS 3 STUDIO */}
      {showAccessModal &&
        createPortal(
          <div
            className="modal-backdrop"
            onClick={() => setShowAccessModal(false)}
          >
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowAccessModal(false)}
                aria-label="Close modal"
              >
                ✕
              </button>

              <span className="modal-badge">Studio Access Check</span>
              <h2 className="modal-title">Unlock Launch Studio</h2>

              <p className="modal-desc">
                Mai întâi verificăm dacă ai cont / ești logat, apoi verificăm
                planul tău de abonament. Abia după ambii pași poți intra în
                Studio.
              </p>

              <div className="gate-steps">
                <div
                  className={`gate-step-item ${step1Done ? "is-ok" : "is-pending"}`}
                >
                  <span className="gate-step-num">1</span>
                  <div className="gate-step-info">
                    <strong>Cont &amp; Autentificare</strong>
                    <span>
                      {step1Done
                        ? "Logat (Cont activ)"
                        : "Nelogat — este necesar cont / autentificare"}
                    </span>
                  </div>
                  <span className="gate-step-badge">
                    {step1Done ? "OK" : "Lipsă"}
                  </span>
                </div>

                <div
                  className={`gate-step-item ${step2Done ? "is-ok" : "is-pending"}`}
                >
                  <span className="gate-step-num">2</span>
                  <div className="gate-step-info">
                    <strong>Plan de Abonament</strong>
                    <span>
                      {step2Done
                        ? `Plan activ: ${user.tier}`
                        : "Niciun plan selectat încă"}
                    </span>
                  </div>
                  <span className="gate-step-badge">
                    {step2Done ? "OK" : "Lipsă"}
                  </span>
                </div>
              </div>

              <div className="modal-actions">
                {!step1Done && (
                  <button
                    type="button"
                    className="btn-primary full-width"
                    onClick={() => {
                      setShowAccessModal(false);
                      navigate("/login", {
                        state: { redirectTo: "/prices" },
                      });
                    }}
                  >
                    Pasul 1: Log In / Creează Cont →
                  </button>
                )}

                {step1Done && !step2Done && (
                  <button
                    type="button"
                    className="btn-primary full-width"
                    onClick={() => {
                      setShowAccessModal(false);
                      navigate("/prices");
                    }}
                  >
                    Pasul 2: Alege Planul de Abonament →
                  </button>
                )}

                {allChecksPassed && (
                  <button
                    type="button"
                    className="btn-primary full-width"
                    onClick={() => {
                      setShowAccessModal(false);
                      navigate("/upload");
                    }}
                  >
                    Pasul 3: Launch Studio →
                  </button>
                )}

                <button
                  type="button"
                  className="btn-secondary full-width"
                  onClick={() => {
                    const current = getStoredUser() || {};
                    const nextTier = current.tier || "Creator";
                    const demoSession = {
                      ...current,
                      isLoggedIn: true,
                      tier: nextTier,
                    };
                    localStorage.setItem("flow_plan_selected", "true");
                    localStorage.setItem(
                      "flow_user",
                      JSON.stringify(demoSession)
                    );
                    window.dispatchEvent(new Event("flow-auth-change"));
                    const refreshed = readUserState();
                    setUser(refreshed);
                    if (refreshed.isLoggedIn && refreshed.hasSelectedPlan) {
                      setShowAccessModal(false);
                      navigate("/upload");
                    }
                  }}
                >
                  Simulează Cont + Plan ({user.hasSelectedPlan ? user.tier : "Creator"}) →
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </main>
  );
}

function PopupGroupRows({ group, plans }) {
  return (
    <>
      <tr className="popup-matrix-group-row">
        <th colSpan={plans.length + 1} scope="colgroup">
          {group.category}
        </th>
      </tr>
      {group.rows.map((row) => (
        <tr key={row.keyword} className="popup-matrix-feature-row">
          <th
            scope="row"
            className="popup-matrix-feature-cell"
            tabIndex={0}
            aria-label={`${row.keyword}: ${row.detail}`}
          >
            <span className="popup-matrix-feature-keyword">{row.keyword}</span>
            <span className="popup-matrix-hover-popover" role="tooltip">
              {row.detail}
            </span>
          </th>
          {row.values.map((val, idx) => {
            const plan = plans[idx];
            return (
              <td
                key={`${row.keyword}-${plan.id}`}
                className={`popup-matrix-val-cell is-${plan.accent}`}
              >
                {renderPopupCellValue(val, plan.accent)}
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}

export default Home;