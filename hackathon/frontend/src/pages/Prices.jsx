import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Prices.css";

const CODE_LINES = [
  "import { flowEngine, billingTier } from '@flow/core';",
  "const workspace = new StudioWorkspace({ tier: 'STUDIO_TEAM', seats: 3 });",
  "await workspace.unlock({ scriptMemory: true, brollAi: 60 });",
  "BILLING: Monthly or annual (2 months free + VAT) [ACTIVE]",
  "STARTER: Customer-question ideas + Teleprompter [READY]",
  "CREATOR: 12 approved clips + 24 AI B-roll frames [READY]",
  "STUDIO_TEAM: 30 approved clips + 60 AI B-roll frames + 3 roles [READY]",
  "status: 200 OK | subscription_sync | instant_upgrade: true",
];

const PLANS = [
  {
    id: "Starter",
    badge: "Ideas & Scripts",
    name: "Starter",
    audience: "Only ideas & scripts",
    monthlyPrice: 19,
    yearlyPrice: 190,
    highlighted: false,
    accent: "starter",
    ctaLabel: "Choose Starter →",
  },
  {
    id: "Basic",
    badge: "Most Popular",
    name: "Creator",
    audience: "Weekly solo founder",
    monthlyPrice: 49,
    yearlyPrice: 490,
    highlighted: true,
    accent: "creator",
    ctaLabel: "Choose Creator →",
  },
  {
    id: "Pro",
    badge: "Team & Volume",
    name: "Studio Team",
    audience: "Partners & content prep",
    monthlyPrice: 99,
    yearlyPrice: 990,
    highlighted: false,
    accent: "luxury",
    ctaLabel: "Choose Studio Team →",
  },
];

const COMPARISON_GROUPS = [
  {
    category: "Ideation & Scripting",
    rows: [
      {
        keyword: "3 ideas per clip • Client Q&A",
        detail:
          "3 new ideas for every clip, from customer questions, with proof of “working this week” (unselected ideas stay in your list).",
        values: [true, true, true],
      },
      {
        keyword: "Scripts / month",
        detail:
          "Monthly script allowance: unlimited / per idea on Starter, 12 scripts on Creator, and 30 scripts on Studio Team.",
        values: ["Unlimited", "12 scripts", "30 scripts"],
      },
      {
        keyword: "Idea memory • No repeats",
        detail:
          "Idea memory tracks past topics so you never repeat previously covered themes.",
        values: [true, true, true],
      },
      {
        keyword: "Fact-safe script • Never-say rules",
        detail:
          "Scripts generated without invented numbers, enforcing your custom “never say” rules.",
        values: [true, true, true],
      },
      {
        keyword: "Smart teleprompter",
        detail:
          "Adjustable speed, camera-side text placement, free recording mode, and “repeat sentence” support.",
        values: [true, true, true],
      },
    ],
  },
  {
    category: "Video Production & AI B-Roll",
    rows: [
      {
        keyword: "Approved clips / month",
        detail:
          "Edited and approved final clips delivered each month (12 on Creator, 30 on Studio Team).",
        values: [false, "12 clips", "30 clips"],
      },
      {
        keyword: "Processed clips (+3 buffer)",
        detail:
          "Total clips processed per month including unapproved takes: package + 3 (15 on Creator, 33 on Studio Team).",
        values: [false, "15 clips", "33 clips"],
      },
      {
        keyword: "Auto-cut pauses • Glossary captions",
        detail:
          "Removes silences/pauses automatically and generates subtitles using your custom brand glossary.",
        values: [false, true, true],
      },
      {
        keyword: "Clean & Animated styles",
        detail:
          "Clean style (default) and Animated style using fixed approved templates.",
        values: [false, true, true],
      },
      {
        keyword: "Own photos & clips B-roll",
        detail:
          "Uses B-roll footage and photos you provide directly from your brand assets.",
        values: [false, true, true],
      },
      {
        keyword: "Niche B-roll shot list",
        detail:
          "Shot list of B-roll frames inspired by what performs best in your niche.",
        values: [false, true, true],
      },
      {
        keyword: "AI B-roll (no people)",
        detail:
          "AI-generated B-roll for missing shots (no people): 24 frames/month on Creator, 60 frames/month on Studio Team.",
        values: [false, "24 frames / mo", "60 frames / mo"],
      },
      {
        keyword: "Faceless mode",
        detail:
          "Faceless video mode pairing your voiceover with your visuals and B-roll.",
        values: [false, true, true],
      },
      {
        keyword: "FlowStudio music library",
        detail:
          "Background music tracks sourced from the FlowStudio library.",
        values: [false, true, true],
      },
      {
        keyword: "9:16 & 1:1 formats",
        detail:
          "Exports formatted for vertical (9:16) and square (1:1) social placements.",
        values: [false, true, true],
      },
    ],
  },
  {
    category: "Review, Export & Team",
    rows: [
      {
        keyword: "Fact-check • Approval • 3 reworks",
        detail:
          "Fact-check + approval before export, plus up to 3 free script reworks.",
        values: [false, true, true],
      },
      {
        keyword: "Caption & hashtags ready",
        detail:
          "Ready-to-publish post caption and hashtags included.",
        values: [false, true, true],
      },
      {
        keyword: "Final clip + raw footage download",
        detail:
          "Download both the finished edited clip and the raw recording.",
        values: [false, true, true],
      },
      {
        keyword: "Team roles (up to 3 users)",
        detail:
          "Workflow roles: a teammate prepares, the founder approves (up to 3 people).",
        values: [false, false, "Up to 3 people"],
      },
    ],
  },
];

function CheckIcon({ accent }) {
  return (
    <span className={`matrix-check is-${accent}`} aria-label="Included">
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

function DashIcon() {
  return (
    <span className="matrix-dash" aria-label="Not included">
      —
    </span>
  );
}

function renderCellValue(val, accent) {
  if (val === true) return <CheckIcon accent={accent} />;
  if (val === false || val === "—") return <DashIcon />;
  return <span className={`matrix-pill is-${accent}`}>{val}</span>;
}

function getStoredUser() {
  try {
    const raw = localStorage.getItem("flow_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function isProfileSummaryCompleted() {
  return localStorage.getItem("flow_profile_completed") === "true";
}

function Prices() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const [billedYearly, setBilledYearly] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 12 });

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
    const columns = Math.ceil(canvas.width / 28);

    const streamStates = Array.from({ length: columns }, () => {
      const line = CODE_LINES[Math.floor(Math.random() * CODE_LINES.length)];
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height,
        speed: 0.5 + Math.random() * 0.85,
        line,
        charIdx: 0,
        opacity: 0.08 + Math.random() * 0.14,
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
          s.speed = 0.5 + Math.random() * 0.85;
          s.opacity = 0.08 + Math.random() * 0.14;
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

  const handleSelectPlan = (tierLabel) => {
    const current = getStoredUser();
    const alreadyCompletedSummary = isProfileSummaryCompleted();
    const nextDestination = alreadyCompletedSummary
      ? "/profile_summary"
      : "/profile";

    localStorage.setItem("flow_plan_selected", "true");
    if (!alreadyCompletedSummary) {
      localStorage.setItem("flow_profile_completed", "false");
    }

    if (current?.isLoggedIn) {
      const updated = {
        ...current,
        tier: tierLabel,
        billingCycle: billedYearly ? "yearly" : "monthly",
      };
      localStorage.setItem("flow_user", JSON.stringify(updated));
      window.dispatchEvent(new Event("flow-auth-change"));
      navigate(nextDestination, { replace: true });
    } else {
      navigate("/login", {
        state: { redirectTo: nextDestination, selectedTier: tierLabel },
      });
    }
  };

  return (
    <main
      className="prices-page"
      onMouseMove={handleMouseMove}
      style={{
        "--spot-x": `${spotlight.x}%`,
        "--spot-y": `${spotlight.y}%`,
      }}
    >
      <canvas ref={canvasRef} className="prices-terminal-canvas" />
      <div className="prices-vignette" aria-hidden="true" />

      <div className="prices-container">
        <header className="prices-header">
          <div className="prices-top-pills">
            <div className="studio-status-pill">
              <span className="status-dot" />
              <span>FLOW STUDIO • SUBSCRIPTIONS</span>
            </div>
            <span className="prices-badge">Pricing + VAT</span>
          </div>

          <h1 className="prices-title">
            Choose the Right Plan for <span>FlowStudio</span>
          </h1>
          <p className="prices-subtitle">
            Hover or tap any keyword in the first column to reveal full details.
          </p>

          <div
            className="global-billing-toggle"
            role="group"
            aria-label="Billing frequency"
          >
            <button
              type="button"
              className={`billing-cycle-btn ${!billedYearly ? "is-active" : ""}`}
              onClick={() => setBilledYearly(false)}
            >
              Monthly (+ VAT)
            </button>
            <button
              type="button"
              className={`billing-cycle-btn ${billedYearly ? "is-active" : ""}`}
              onClick={() => setBilledYearly(true)}
            >
              Annual <span className="billing-bonus-tag">2 months free + VAT</span>
            </button>
          </div>
        </header>

        <section
          className="matrix-wrapper"
          aria-label="Subscription comparison table"
        >
          <div className="matrix-scroll">
            <table className="pricing-matrix">
              <thead>
                <tr>
                  <th className="matrix-corner">
                    <div className="matrix-header-stack">
                      <span className="matrix-corner-kicker">Features</span>
                      <span className="matrix-corner-title">Plan Matrix</span>
                      <p className="matrix-corner-note">
                        Hover or tap a keyword for details
                      </p>
                    </div>
                  </th>

                  {PLANS.map((plan) => {
                    const price = billedYearly
                      ? plan.yearlyPrice
                      : plan.monthlyPrice;
                    const unit = billedYearly
                      ? "/ year (+ VAT)"
                      : "/ month (+ VAT)";
                    const altNote = billedYearly
                      ? `€${(plan.yearlyPrice / 12).toFixed(2)}/mo eq.`
                      : `€${plan.yearlyPrice}/yr (2 mos free)`;

                    return (
                      <th
                        key={plan.id}
                        scope="col"
                        className={`matrix-plan-th is-${plan.accent}`}
                      >
                        <div className="matrix-header-stack">
                          <div className="matrix-plan-top">
                            <span className="matrix-plan-badge">
                              {plan.badge}
                            </span>
                            {plan.highlighted && (
                              <span className="matrix-popular-tag">Popular</span>
                            )}
                          </div>

                          <div className="matrix-plan-name">{plan.name}</div>
                          <p className="matrix-plan-audience">{plan.audience}</p>

                          <div className="matrix-plan-footer">
                            <div className="matrix-plan-price">
                              <strong>€{price}</strong>
                              <span>{unit}</span>
                            </div>
                            <div className="matrix-plan-alt">{altNote}</div>

                            <button
                              type="button"
                              className={`matrix-cta is-${plan.accent}`}
                              onClick={() => handleSelectPlan(plan.id)}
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
                {COMPARISON_GROUPS.map((group) => (
                  <GroupRows
                    key={group.category}
                    group={group}
                    plans={PLANS}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

function GroupRows({ group, plans }) {
  return (
    <>
      <tr className="matrix-group-row">
        <th colSpan={plans.length + 1} scope="colgroup">
          {group.category}
        </th>
      </tr>
      {group.rows.map((row) => (
        <tr key={row.keyword} className="matrix-feature-row">
          <th
            scope="row"
            className="matrix-feature-cell"
            tabIndex={0}
            aria-label={`${row.keyword}: ${row.detail}`}
          >
            <span className="matrix-feature-keyword">{row.keyword}</span>
            <span className="matrix-hover-popover" role="tooltip">
              {row.detail}
            </span>
          </th>
          {row.values.map((val, idx) => {
            const plan = plans[idx];
            return (
              <td
                key={`${row.keyword}-${plan.id}`}
                className={`matrix-val-cell is-${plan.accent}`}
              >
                {renderCellValue(val, plan.accent)}
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}

export default Prices;