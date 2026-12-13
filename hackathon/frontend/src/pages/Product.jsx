import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Product.css";
import { goToStudioOrLogin, isUserLoggedIn } from "../utils/studioAccess";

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
  "status: 200 OK | ready_for_ingest | user_tier: basic_demo",
  "export default async function renderAdCampaign() { return await adPipeline.compile(); }",
  "FLOW_AGENT: Audio extraction running... 100% complete",
  "FLOW_AGENT: Hook generation: 'This 1 simple change doubled our ROAS...'",
  "FLOW_AGENT: AI scene generation synced to 134bpm track",
  ">> INITIALIZING WORKSPACE INTERFACE... PRESS ENTER",
  "0x7F4A01: core_pipeline_active | memory_alloc: optimal",
  "console.log('FLOW Studio active - shipping conversion-ready video ads');",
];

const PIPELINE = [
  { step: "01", title: "Input", desc: "Video, prompt, or business brief" },
  { step: "02", title: "Strategy", desc: "Hooks, audience fit & positioning" },
  { step: "03", title: "Direction", desc: "Pacing, brand style & storyboard" },
  { step: "04", title: "Uniqueness", desc: "Internal & market ad check" },
  { step: "05", title: "Production", desc: "Scenes, voice, captions & music" },
  { step: "06", title: "Export", desc: "Review, tweak & ship for social" },
];

const ENGINES = [
  {
    num: "01",
    title: "3 Creation Modes",
    summary: "Start with existing footage, guided input, or zero media.",
    gifLabel: "GIF • Modes",
    gifSrc: "/gifs/studio-launch.gif",
    points: [
      "Video-to-Video: transcribe, find highlights, cut & AI-fill",
      "Co-Created Prompt: edit script, add voice/clips, auto-sync",
      "100% AI Prompt: script, scenes, voiceover & edit from a brief",
    ],
  },
  {
    num: "02",
    title: "AI Marketing Engine",
    summary: "Built to convert, not just look pretty.",
    gifLabel: "GIF • Strategy",
    gifSrc: "/gifs/studio-idea-pool.gif",
    points: [
      "High-retention hooks tailored to real buyer pain points",
      "Adapts visuals, pace, tone, story & music to your audience",
      "Verified stats & charts—never invented claims",
    ],
  },
  {
    num: "03",
    title: "Uniqueness Engine",
    summary: "Avoid repetitive ads and ad fatigue.",
    gifLabel: "GIF • Uniqueness",
    gifSrc: "/gifs/studio-uniqueness.gif",
    points: [
      "Internal check against your past platform videos",
      "External scan vs. public ads in your category",
      "Flags overlap & suggests fresher creative angles",
    ],
  },
  {
    num: "04",
    title: "AI Music & Finishing",
    summary: "Commercial-ready polish in one pass.",
    gifLabel: "GIF • Editing",
    gifSrc: "", // ex: "/gifs/engine-finishing.gif"
    points: [
      "Mood tags: Elegant, Luxury, Energetic, Minimalist, Emotional, Casual",
      "100% commercially cleared tracks + user override",
      "Synced audio, captions, logo, brand kit & instant revisions",
    ],
  },
];

const INTERNAL_DIMENSIONS = [
  {
    label: "Visual Similarity",
    detail: "How closely do the frames match prior outputs?",
    initialScore: 68,
    cleanedScore: 19,
  },
  {
    label: "Structural Similarity",
    detail: "Do they follow the same scene sequence?",
    initialScore: 74,
    cleanedScore: 22,
  },
  {
    label: "Text Similarity",
    detail: "Do they repeat the same phrases and hooks?",
    initialScore: 61,
    cleanedScore: 15,
  },
  {
    label: "Audio Similarity",
    detail: "Is the music and pacing rhythm too familiar?",
    initialScore: 52,
    cleanedScore: 18,
  },
  {
    label: "Conceptual Similarity",
    detail: "Does it push the exact same core idea?",
    initialScore: 64,
    cleanedScore: 21,
  },
];

const UNIQUENESS_POPUPS = {
  regeneration: {
    badge: "Automatic Regeneration Loop",
    title: "Self-Healing Creative Thresholds",
    body: "If an ad feels too similar to existing content, AI automatically refreshes key elements: hooks, scenes, visuals, and sound, until it meets our originality standards.",
  },
  positioning: {
    badge: "Category-Smart Positioning",
    title: "Stand Out in Crowded Feeds",
    body: "FLOW helps your brand stand out from repetitive ads and generic AI content. Every video gets a unique creative direction, with visuals, pacing, and messaging tailored to your industry.",
  },
};

const WIDE_UNIQUENESS_GIF = {
  num: "03",
  title: "Uniqueness Scoring — Internal & Market Comparison",
  gifLabel: "Wide GIF / Video Slot • Full Width",
  gifSrc: "", // ex: "/gifs/uniqueness-wide.gif"
};

function Product() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const [loggedIn, setLoggedIn] = useState(() => isUserLoggedIn());
  const [activePopupKey, setActivePopupKey] = useState(null);
  const [selectedSimilarity, setSelectedSimilarity] = useState(null);
  const [regeneratedPass, setRegeneratedPass] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 18 });

  useEffect(() => {
    const syncAuth = () => setLoggedIn(isUserLoggedIn());
    window.addEventListener("storage", syncAuth);
    window.addEventListener("flow-auth-change", syncAuth);
    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("flow-auth-change", syncAuth);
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
        opacity: 0.12 + Math.random() * 0.18,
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
          s.opacity = 0.12 + Math.random() * 0.18;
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

  const activePopup = activePopupKey ? UNIQUENESS_POPUPS[activePopupKey] : null;

  const currentOverlapAvg = Math.round(
    INTERNAL_DIMENSIONS.reduce(
      (acc, item) => acc + (regeneratedPass ? item.cleanedScore : item.initialScore),
      0
    ) / INTERNAL_DIMENSIONS.length
  );
  const uniquenessIndex = 100 - currentOverlapAvg;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y });
  };

  return (
    <main
      className="product-page"
      onMouseMove={handleMouseMove}
      style={{
        "--spot-x": `${spotlight.x}%`,
        "--spot-y": `${spotlight.y}%`,
      }}
    >
      <canvas ref={canvasRef} className="product-terminal-canvas" />
      <div className="product-vignette" aria-hidden="true" />

      <div className="product-container">
        <header className="product-header">
          <div className="studio-status-bar">
            <span className="status-dot" />
            <span>FLOW STUDIO</span>
          </div>
          <span className="product-badge">FLOW Platform</span>
          <h1 className="product-title">
            Full-Funnel Video Ads, <span>Without the Agency</span>
          </h1>
          <p className="product-lead">
            Strategy, scripting, uniqueness checks, and editing—automated from
            idea to export.
          </p>

          <div className="product-top-actions">
            <button
              type="button"
              className="prod-btn-primary"
              onClick={() => goToStudioOrLogin(navigate)}
            >
              {loggedIn ? "Open Studio →" : "Login to Open Studio →"}
            </button>
            <Link to="/home" className="prod-btn-secondary">
              Back to Home
            </Link>
          </div>
        </header>

        <section className="product-section">
          <h2>How It Flows</h2>
          <div className="pipeline-grid">
            {PIPELINE.map((item) => (
              <div className="pipeline-step" key={item.step}>
                <div className="step-top-meta">
                  <span>{item.step}</span>
                </div>
                <strong>{item.title}</strong>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="product-section">
          <h2>Core Engines</h2>
          <div className="engines-list">
            {ENGINES.map((engine) => (
              <div className={`engine-row ${engine.gifSrc ? "has-gif" : ""}`} key={engine.num}>
                <article className="engine-card">
                  <span className="engine-num">Engine {engine.num}</span>
                  <h3>{engine.title}</h3>
                  <p className="engine-summary">{engine.summary}</p>
                  <ul>
                    {engine.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </article>

                <div className="engine-gif-outside">
                  {engine.gifSrc ? (
                    <img
                      src={engine.gifSrc}
                      alt={engine.title}
                      className="engine-gif-img"
                    />
                  ) : (
                    <div className="gif-slot-inner">
                      <span>{engine.gifLabel}</span>
                      <small>Preview</small>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="product-section uniqueness-showcase">
          <div className="uniqueness-top">
            <div>
              <span className="engine-num">01 / Pre-Render Audit</span>
              <h2>Uniqueness Scoring Tool — Internal Comparison</h2>
              <p className="uniqueness-lead">
                Before the video is created, the system compares it against
                videos previously generated on our platform across all five
                similarity dimensions:
              </p>
            </div>

            <div className="popup-triggers">
              <button
                type="button"
                className="popup-trigger-btn"
                onClick={() => setActivePopupKey("regeneration")}
              >
                Automatic Regeneration Loop ↗
              </button>
              <button
                type="button"
                className="popup-trigger-btn"
                onClick={() => setActivePopupKey("positioning")}
              >
                Category-Smart Positioning ↗
              </button>
            </div>
          </div>

          <div className="uniqueness-telemetry">
            <div className="telemetry-stat">
              <span>Uniqueness Score</span>
              <strong>{uniquenessIndex}/100</strong>
            </div>
            <div className="telemetry-stat">
              <span>Avg. Overlap</span>
              <strong>{currentOverlapAvg}%</strong>
            </div>
            <div className="telemetry-stat">
              <span>Status</span>
              <strong className="status-highlight">
                {regeneratedPass ? "Regenerated • Fresh Angle" : "Threshold Check"}
              </strong>
            </div>
            <button
              type="button"
              className="telemetry-regen-btn"
              onClick={() => setRegeneratedPass((prev) => !prev)}
            >
              {regeneratedPass ? "Reset Pre-Loop ↺" : "Simulate Auto-Regenerate ⚡"}
            </button>
          </div>

          <div
            className="similarity-brainstorm-board"
            onClick={() => setSelectedSimilarity(null)}
          >
            <svg
              className="lake-water-layer"
              viewBox="0 0 1000 340"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <filter id="lakeSurfaceWave" x="-10%" y="-10%" width="120%" height="120%">
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.005 0.022"
                    numOctaves="3"
                    seed="11"
                    result="waterNoise"
                  >
                    <animate
                      attributeName="baseFrequency"
                      dur="11s"
                      values="0.005 0.022;0.008 0.032;0.005 0.022"
                      repeatCount="indefinite"
                    />
                  </feTurbulence>
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="waterNoise"
                    scale="14"
                    xChannelSelector="R"
                    yChannelSelector="G"
                  />
                </filter>

                <linearGradient id="lakeSheen" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.04" />
                  <stop offset="48%" stopColor="#4ade80" stopOpacity="0.11" />
                  <stop offset="100%" stopColor="#052e16" stopOpacity="0.06" />
                </linearGradient>
              </defs>

              <g filter="url(#lakeSurfaceWave)">
                <rect x="0" y="0" width="1000" height="340" fill="url(#lakeSheen)" />

                <ellipse
                  cx="210"
                  cy="140"
                  rx="155"
                  ry="42"
                  fill="none"
                  stroke="#86efac"
                  strokeWidth="1.2"
                  strokeOpacity="0.18"
                >
                  <animate
                    attributeName="rx"
                    dur="6s"
                    values="125;185;125"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="ry"
                    dur="6s"
                    values="32;52;32"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="stroke-opacity"
                    dur="6s"
                    values="0.22;0.04;0.22"
                    repeatCount="indefinite"
                  />
                </ellipse>

                <ellipse
                  cx="510"
                  cy="165"
                  rx="170"
                  ry="46"
                  fill="none"
                  stroke="#4ade80"
                  strokeWidth="1.2"
                  strokeOpacity="0.16"
                >
                  <animate
                    attributeName="rx"
                    dur="7.5s"
                    values="140;205;140"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="ry"
                    dur="7.5s"
                    values="36;58;36"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="stroke-opacity"
                    dur="7.5s"
                    values="0.2;0.04;0.2"
                    repeatCount="indefinite"
                  />
                </ellipse>

                <ellipse
                  cx="790"
                  cy="150"
                  rx="160"
                  ry="44"
                  fill="none"
                  stroke="#86efac"
                  strokeWidth="1.2"
                  strokeOpacity="0.18"
                >
                  <animate
                    attributeName="rx"
                    dur="6.8s"
                    values="130;190;130"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="ry"
                    dur="6.8s"
                    values="34;54;34"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="stroke-opacity"
                    dur="6.8s"
                    values="0.22;0.04;0.22"
                    repeatCount="indefinite"
                  />
                </ellipse>

                <line
                  x1="70"
                  y1="215"
                  x2="930"
                  y2="215"
                  stroke="#86efac"
                  strokeWidth="1"
                  strokeOpacity="0.12"
                />
                <line
                  x1="140"
                  y1="265"
                  x2="860"
                  y2="265"
                  stroke="#4ade80"
                  strokeWidth="1"
                  strokeOpacity="0.1"
                />
              </g>
            </svg>
            {INTERNAL_DIMENSIONS.map((dim, idx) => {
              const isSelected = selectedSimilarity === dim.label;
              const score = regeneratedPass ? dim.cleanedScore : dim.initialScore;
              return (
                <button
                  type="button"
                  key={dim.label}
                  className={`similarity-float-node node-${idx + 1} ${
                    isSelected ? "is-selected" : ""
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSimilarity(isSelected ? null : dim.label);
                  }}
                  aria-pressed={isSelected}
                >
                  <div className="node-top-row">
                    <span className="node-index">0{idx + 1}</span>
                    <span className="node-score">{score}% overlap</span>
                  </div>
                  <strong>{dim.label}</strong>
                  <span>{dim.detail}</span>
                  <div className="node-meter">
                    <div
                      className="node-meter-fill"
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="uniqueness-wide-gif">
            {WIDE_UNIQUENESS_GIF.gifSrc ? (
              <img
                src={WIDE_UNIQUENESS_GIF.gifSrc}
                alt={WIDE_UNIQUENESS_GIF.title}
                className="uniqueness-wide-gif-img"
              />
            ) : (
              <div className="uniqueness-wide-placeholder">
                <span className="wide-pill">MOTION SHOWCASE • 16:9</span>
                <span>{WIDE_UNIQUENESS_GIF.gifLabel}</span>
              </div>
            )}
          </div>

          <div className="external-block">
            <span className="engine-num">02 / Market Originality</span>
            <h3>External Comparison</h3>
            <p className="uniqueness-desc">
              How do we solve originality against existing material on the
              internet? FLOW compares your concept against a catalog of public
              ads organized by industries and categories.
            </p>
            <ul className="external-points">
              <li>
                Benchmarks creative angles, pacing, and visual tropes against
                public ads in your industry and category
              </li>
              <li>
                Spots repetitive industry patterns before launch so your ad
                doesn&apos;t blend into the feed
              </li>
            </ul>
          </div>
        </section>

        <section className="product-cta-banner">
          <span className="cta-kicker">FROM PROMPT TO READY-TO-RUN AD</span>
          <h2>Ready to launch your next ad?</h2>
          <button
            type="button"
            className="prod-btn-primary"
            onClick={() => goToStudioOrLogin(navigate)}
          >
            {loggedIn ? "Start in Upload Studio →" : "Login to Start in Studio →"}
          </button>
        </section>
      </div>

      {activePopup && (
        <div
          className="gif-lightbox-backdrop"
          onClick={() => setActivePopupKey(null)}
        >
          <div
            className="info-popup-box"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="gif-lightbox-close"
              onClick={() => setActivePopupKey(null)}
              aria-label="Dismiss popup"
            >
              ✕
            </button>

            <span className="engine-num">{activePopup.badge}</span>
            <h3>{activePopup.title}</h3>
            <p className="info-popup-body">{activePopup.body}</p>

            <div className="info-popup-actions">
              <button
                type="button"
                className="prod-btn-secondary"
                onClick={() => setActivePopupKey(null)}
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}

export default Product;