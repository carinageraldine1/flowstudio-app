import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import "./ProfileSummary.css";
import IdeaPool from "../components/IdeaPool";
import "./Projects.css";
import { loadProjects, projectTitle, projectDate } from "../lib/projects";
import { guessBusinessName, buildProfile } from "./discoveryQuiz";

const IDEA_COLORS = [
  ["#4ade80", "#22c55e"],
  ["#86efac", "#16a34a"],
  ["#4ade80", "#15803d"],
];

function getStoredProfile() {
  try {
    const raw = localStorage.getItem("flow_profile");
    if (raw) return JSON.parse(raw);
    const answers = localStorage.getItem("flow_discovery_answers");
    return answers ? buildProfile(JSON.parse(answers)) : null;
  } catch {
    return null;
  }
}

const PACING_MODES = [
  { id: "fast", label: "Fast Cut (15s)" },
  { id: "story", label: "Story Arc (25s)" },
  { id: "impact", label: "High Impact (20s)" },
];

function getStoredUser() {
  try {
    const raw = localStorage.getItem("flow_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getStoredBrief() {
  try {
    const raw = localStorage.getItem("flow_user_brief");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function resolveUserName(user) {
  return (
    user?.fullName?.trim() ||
    user?.name?.trim() ||
    user?.username?.trim() ||
    (user?.email ? user.email.split("@")[0] : "") ||
    "Creator"
  );
}

function createIdeaArtworkDataUrl(
  accentA,
  accentB,
  badgeText,
  titleText,
  seed = 0
) {
  const safeBadge = String(badgeText || "FLOW").slice(0, 16);
  const safeTitle = String(titleText || "Concept").slice(0, 28);
  const ringOffset = (seed % 3) * 14;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0b1d13" />
          <stop offset="55%" stop-color="#050b08" />
          <stop offset="100%" stop-color="#020403" />
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="42%" r="54%">
          <stop offset="0%" stop-color="${accentA}" stop-opacity="0.45" />
          <stop offset="65%" stop-color="${accentB}" stop-opacity="0.15" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="600" fill="url(#bg)" />
      <circle cx="300" cy="260" r="235" fill="url(#glow)" />
      <rect x="44" y="44" width="512" height="512" rx="36" fill="none" stroke="${accentA}" stroke-opacity="0.28" stroke-width="2" />
      <rect x="78" y="84" width="210" height="36" rx="18" fill="${accentA}" fill-opacity="0.16" stroke="${accentA}" stroke-opacity="0.45" />
      <text x="183" y="108" fill="#bbf7d0" font-family="system-ui, sans-serif" font-size="14" font-weight="700" letter-spacing="2" text-anchor="middle">${safeBadge.toUpperCase()}</text>
      <circle cx="300" cy="285" r="${104 - ringOffset}" fill="none" stroke="${accentA}" stroke-opacity="0.26" stroke-width="1.5" stroke-dasharray="8 8" />
      <circle cx="300" cy="285" r="84" fill="${accentA}" fill-opacity="0.14" stroke="${accentA}" stroke-opacity="0.6" stroke-width="2" />
      <polygon points="280,248 280,322 340,285" fill="#4ade80" />
      <text x="300" y="438" fill="#ffffff" font-family="system-ui, sans-serif" font-size="24" font-weight="800" text-anchor="middle">${safeTitle}</text>
      <text x="300" y="470" fill="#86efac" font-family="monospace" font-size="14" letter-spacing="2" text-anchor="middle">FLOW STUDIO VISUAL</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

function GuardrailBox({ label, text, variant }) {
  const [expanded, setExpanded] = useState(false);
  const clean = String(text || "").trim();
  if (!clean) return null;

  const isLong = clean.length > 180;
  const shownText =
    !isLong || expanded ? clean : `${clean.slice(0, 180).trim()}…`;

  return (
    <div className={`acc-guard ${variant}`}>
      <div className="acc-guard-head">
        <span>{label}</span>
        {isLong && (
          <button
            type="button"
            className="acc-guard-toggle"
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
      </div>
      <p>{shownText}</p>
    </div>
  );
}

function buildBrandSynthesis(answers, userName, remixSeed = 0, knownName = "") {
  const brand =
    answers.q1_businessName?.trim() || knownName.trim() || `${userName}'s Brand`;
  const industry = answers.q2_industry?.trim() || "digital commerce";
  const offer =
    answers.q3_productOrService?.trim() || "your flagship product or service";
  const edge =
    answers.q4_differentiator?.trim() ||
    "a distinct, high-value approach that stands apart in the market";
  const audience =
    answers.q5_targetAudience?.trim() || "high-intent modern buyers";
  const age = answers.q6_ageGroup?.trim()
    ? ` (${answers.q6_ageGroup.trim()})`
    : "";
  const motivation =
    answers.q7_interestsNeedsMotivations?.trim() ||
    "quality, clarity, and immediate results";
  const goal =
    answers.q8_mainGoal?.trim().toLowerCase() || "driving measurable growth";
  const cta =
    answers.q9_desiredAction?.trim() || "take immediate action after watching";
  const personality =
    answers.q10_brandPersonality?.trim() || "modern and confident";
  const style =
    answers.q11_visualStyle?.trim() || "cinematic and high-retention";
  const emotion =
    answers.q12_emotions?.trim().toLowerCase() || "curiosity and trust";
  const platform = answers.q13_platform?.trim() || "short-form social feeds";
  const videoType =
    answers.q14_videoType?.trim() || "high-converting storytelling";
  const assets = answers.q15_assets?.trim();
  const avoid = answers.q16_avoid?.trim();

  const summaryParagraph = `${brand} operates in ${industry} with a ${personality.toLowerCase()} identity, aiming to promote ${offer}. Backed by ${edge}, your campaigns are calibrated for ${audience}${age} who value ${motivation}. Every frame is designed in a ${style.toLowerCase()} visual language tailored for ${platform}, evoking ${emotion} to achieve your core objective of ${goal} and motivate viewers to ${cta}.`;

  const pillars = [
    {
      label: "Core Positioning",
      value: `${brand} • ${industry}`,
      detail: edge,
    },
    {
      label: "Target Persona",
      value: `${audience}${age}`,
      detail: `Driven by ${motivation}`,
    },
    {
      label: "Creative Direction",
      value: `${personality} • ${style}`,
      detail: `Evoking ${emotion} via ${videoType}`,
    },
    {
      label: "Distribution & CTA",
      value: platform,
      detail: `Goal: ${goal} → ${cta}`,
    },
  ];

  const hookVariants = [
    [
      `The "${brand}" Hook`,
      `Why ${brand} Stands Apart`,
      `${offer} Under the Spotlight`,
    ],
    [
      `Built for ${audience}`,
      `POV: ${audience}${age}`,
      `Inside ${brand} for ${audience}`,
    ],
    [
      `${brand} • ${goal}`,
      `Turning ${emotion} Into Action`,
      `${platform} Growth Blueprint`,
    ],
  ];

  const ideas = [
    {
      id: "idea-1",
      category: "hook",
      tag: "Concept 01 • Hook",
      title: hookVariants[0][remixSeed % hookVariants[0].length],
      styleBadge: style,
      imageUrl: createIdeaArtworkDataUrl(
        "#4ade80",
        "#22c55e",
        style,
        brand,
        remixSeed
      ),
      description: `Opens with a bold visual contrast highlighting ${edge}, then reveals ${offer} in a ${style.toLowerCase()} style built to spark ${emotion}.`,
    },
    {
      id: "idea-2",
      category: "story",
      tag: "Concept 02 • Story",
      title: hookVariants[1][remixSeed % hookVariants[1].length],
      styleBadge: videoType,
      imageUrl: createIdeaArtworkDataUrl(
        "#86efac",
        "#16a34a",
        videoType,
        audience,
        remixSeed + 1
      ),
      description: `A ${videoType.toLowerCase()} concept tailored for ${audience}${age}, connecting ${motivation} with ${offer} and ${cta}.`,
    },
    {
      id: "idea-3",
      category: "conversion",
      tag: "Concept 03 • Conversion",
      title: hookVariants[2][remixSeed % hookVariants[2].length],
      styleBadge: personality,
      imageUrl: createIdeaArtworkDataUrl(
        "#4ade80",
        "#15803d",
        personality,
        offer,
        remixSeed + 2
      ),
      description: `Focused ${personality.toLowerCase()} campaign for ${platform} centered on ${offer}, designed around ${emotion} and clear conversion.`,
    },
  ];

  return {
    brand,
    summaryParagraph,
    pillars,
    ideas,
    assets,
    avoid,
  };
}

function ProfileSummary() {
  const navigate = useNavigate();
  // My projects: the latest videos, full list on /projects.
  const [projects, setProjects] = useState(null);
  useEffect(() => {
    let alive = true;
    loadProjects().then((list) => alive && setProjects(list));
    return () => {
      alive = false;
    };
  }, []);

  const [user, setUser] = useState(() => getStoredUser());
  const [answers, setAnswers] = useState(() => getStoredBrief());
  const [brandProfileId, setBrandProfileId] = useState(null);
  const [dbSyncError, setDbSyncError] = useState("");
  const [selectedIdeaId, setSelectedIdeaId] = useState("idea-1");
  const [activeFilter, setActiveFilter] = useState("all");
  const [pacing, setPacing] = useState("fast");
  const [remixSeed, setRemixSeed] = useState(0);
  const [ideasState, setIdeasState] = useState(() =>
    getStoredProfile()?.business?.one_liner
      ? { status: "loading", ideas: [], generator: "", error: "" }
      : {
          status: "error",
          ideas: [],
          generator: "",
          error:
            "Finish the discovery quiz first, so we can build ideas from your answers.",
        }
  );
  const shownTitlesRef = useRef([]);

  // 3 ideas for today from the /idei rules (server: /api/ideas).
  useEffect(() => {
    const profile = getStoredProfile();
    if (!profile?.business?.one_liner) return;
    let active = true;
    fetch("/api/ideas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profile,
        seed: remixSeed,
        exclude: shownTitlesRef.current,
      }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
        return { data, generator: res.headers.get("X-Flow-Generator") || "" };
      })
      .then(({ data, generator }) => {
        if (!active) return;
        const ideas = data.ideas || [];
        shownTitlesRef.current = [
          ...shownTitlesRef.current,
          ...ideas.map((i) => i.title),
        ].slice(-12);
        localStorage.setItem("flow_ideas_today", JSON.stringify(data));
        setIdeasState({ status: "ready", ideas, generator, error: "" });
        if (ideas[0]) setSelectedIdeaId(ideas[0].id);
      })
      .catch((err) => {
        if (!active) return;
        setIdeasState({
          status: "error",
          ideas: [],
          generator: "",
          error: err.message || "Could not generate ideas.",
        });
      });
    return () => {
      active = false;
    };
  }, [remixSeed]);

  useEffect(() => {
    localStorage.setItem("flow_profile_completed", "true");
  }, []);

  const hydrateFromSupabase = async (isActive = () => true) => {
    if (!supabase) return;

    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !authUser || !isActive()) return;

    setUser((prev) => {
      const nextUser = {
        ...(prev || {}),
        id: authUser.id,
        email: authUser.email || prev?.email || "",
        isLoggedIn: true,
      };
      localStorage.setItem("flow_user", JSON.stringify(nextUser));
      return nextUser;
    });

    const { data, error } = await supabase
      .from("brand_profiles")
      .select(
        `
        id,
        business_name,
        industry,
        product_or_service,
        differentiator,
        target_audience,
        age_group,
        interests_needs_motivations,
        main_goal,
        desired_action,
        brand_personality,
        visual_style,
        emotions,
        platform,
        video_type,
        assets,
        avoid,
        answers_json
      `
      )
      .eq("user_id", authUser.id)
      .maybeSingle();

    if (!isActive()) return;

    if (error) {
      setDbSyncError(`Could not load brand profile from database: ${error.message}`);
      return;
    }

    if (!data) return;

    localStorage.setItem("flow_profile_completed", "true");
    setDbSyncError("");
    setBrandProfileId(data.id);

    const hasJsonAnswers =
      data.answers_json &&
      typeof data.answers_json === "object" &&
      Object.keys(data.answers_json).length > 0;

    const mergedBrief = hasJsonAnswers
      ? { ...getStoredBrief(), ...data.answers_json }
      : {
          ...getStoredBrief(),
          q1_businessName: data.business_name || "",
          q2_industry: data.industry || "",
          q3_productOrService: data.product_or_service || "",
          q4_differentiator: data.differentiator || "",
          q5_targetAudience: data.target_audience || "",
          q6_ageGroup: data.age_group || "",
          q7_interestsNeedsMotivations:
            data.interests_needs_motivations || "",
          q8_mainGoal: data.main_goal || "",
          q9_desiredAction: data.desired_action || "",
          q10_brandPersonality: data.brand_personality || "",
          q11_visualStyle: data.visual_style || "",
          q12_emotions: data.emotions || "",
          q13_platform: data.platform || "",
          q14_videoType: data.video_type || "",
          q15_assets: data.assets || "",
          q16_avoid: data.avoid || "",
        };

    setAnswers(mergedBrief);
    localStorage.setItem("flow_user_brief", JSON.stringify(mergedBrief));
  };

  useEffect(() => {
    let active = true;
    hydrateFromSupabase(() => active);

    const syncStorage = () => {
      setUser(getStoredUser());
      setAnswers(getStoredBrief());
      hydrateFromSupabase(() => active);
    };

    const { data: authListener } = supabase
      ? supabase.auth.onAuthStateChange(() => {
          hydrateFromSupabase(() => active);
        })
      : { data: null };

    window.addEventListener("storage", syncStorage);
    window.addEventListener("flow-auth-change", syncStorage);
    return () => {
      active = false;
      authListener?.subscription?.unsubscribe();
      window.removeEventListener("storage", syncStorage);
      window.removeEventListener("flow-auth-change", syncStorage);
    };
  }, []);

  const userName = resolveUserName(user);
  // Business name: the quiz profile, else the company given at sign-up.
  const knownBusinessName = useMemo(() => {
    let fromProfile = getStoredProfile()?.business?.name || "";
    if (!fromProfile) {
      // Profiles saved before the name was kept: work it out from the answers.
      try {
        fromProfile = guessBusinessName(
          JSON.parse(localStorage.getItem("flow_discovery_answers") || "{}")
        );
      } catch {
        fromProfile = "";
      }
    }
    const fromSignup = user?.company?.name || "";
    return fromProfile || (fromSignup !== "FLOW Studio" ? fromSignup : "");
  }, [user]);
  const [poolProfile, setPoolProfile] = useState(() => getStoredProfile());
  // The AI's reading of the answers (UserProfile → /api/ai profile) replaces
  // the template text; without it the template is built from the answers.
  const synthesis = useMemo(() => {
    const base = buildBrandSynthesis(answers, userName, remixSeed, knownBusinessName);
    const ai = poolProfile?.summary;
    if (!ai?.paragraph) return base;
    const neverSay = (poolProfile.never_say || []).join(", ");
    return {
      ...base,
      brand: poolProfile.business?.name || base.brand,
      summaryParagraph: ai.paragraph,
      pillars: ai.pillars?.length === 4 ? ai.pillars : base.pillars,
      avoid: neverSay || base.avoid,
      interpreted: true,
    };
  }, [answers, userName, remixSeed, knownBusinessName, poolProfile]);
  // Suggestions built from the Idea Pool answers; they replace today's 3
  // ideas until the user switches back.
  const [poolSuggestions, setPoolSuggestions] = useState(null);
  const [dismissedPool, setDismissedPool] = useState(null);
  // Dismissal is kept per set of picks (key), so the AI version arriving
  // later does not bring back ideas the user switched away from.
  const poolActive = Boolean(poolSuggestions) && dismissedPool !== poolSuggestions.key;

  const ideaCards = useMemo(
    () =>
      (poolActive ? poolSuggestions.ideas.map((c) => c.idea) : ideasState.ideas).map((idea, k) => {
        const [c1, c2] = IDEA_COLORS[k % IDEA_COLORS.length];
        return {
          id: idea.id,
          category: idea.source,
          tag: `Idea 0${k + 1} • ${
            idea.source === "pool"
              ? idea.angle
              : idea.source === "outlier"
              ? "Working on YouTube"
              : "From your answers"
          }`,
          title: idea.title,
          styleBadge: idea.hook_formula,
          imageUrl: createIdeaArtworkDataUrl(
            c1,
            c2,
            idea.hook_formula,
            idea.hook_on_screen,
            remixSeed + k
          ),
          description: idea.hook_spoken,
          idea,
        };
      }),
    [ideasState.ideas, remixSeed, poolActive, poolSuggestions]
  );

  const visibleIdeas = useMemo(() => {
    if (poolActive || activeFilter === "all") return ideaCards;
    return ideaCards.filter((item) => item.category === activeFilter);
  }, [ideaCards, activeFilter, poolActive]);

  const activeConcept = useMemo(
    () => ideaCards.find((item) => item.id === selectedIdeaId) || ideaCards[0],
    [ideaCards, selectedIdeaId]
  );

  const activePacingLabel =
    PACING_MODES.find((m) => m.id === pacing)?.label || "Fast Cut (15s)";

  const handleSelectIdea = (idea) => {
    const enrichedConcept = {
      ...idea,
      pacing: activePacingLabel,
      brandProfileId,
    };
    setSelectedIdeaId(idea.id);
    localStorage.setItem(
      "flow_selected_concept",
      JSON.stringify(enrichedConcept)
    );
    navigate("/upload", { state: { selectedConcept: enrichedConcept } });
  };

  const handleOpenStudio = () => {
    if (activeConcept) {
      handleSelectIdea(activeConcept);
    } else {
      navigate("/upload");
    }
  };

  return (
    <main className="acc-page">
      <div className="acc-container">
        <header className="acc-header">
          <div>
            <h1 className="acc-title">Account</h1>
            <p className="acc-subtitle">Your brand profile and today's video ideas</p>
          </div>
          <div className="acc-header-actions">
            <button type="button" className="acc-btn-secondary" onClick={() => navigate("/prices")}>
              Explore Plans
            </button>
            <button type="button" className="acc-btn-primary" onClick={handleOpenStudio}>
              Open Studio →
            </button>
          </div>
        </header>

        {dbSyncError && (
          <p className="acc-note is-warning" role="alert">
            {dbSyncError}
          </p>
        )}

        <section className="acc-card acc-profile" aria-label="Brand profile">
          <div className="acc-identity">
            <div className="acc-avatar" aria-hidden="true">
              {synthesis.brand.charAt(0).toUpperCase()}
            </div>
            <div className="acc-identity-text">
              <h2>{synthesis.brand}</h2>
              <p>
                Prepared for <strong>{userName}</strong>
                {user?.email ? ` · ${user.email}` : ""}
              </p>
            </div>
            <span className="acc-badge">
              {synthesis.interpreted ? "Profile ready · AI" : "Profile ready"}
            </span>
          </div>

          <div className="acc-block">
            <span className="acc-label">Profile conclusion</span>
            <p className="acc-conclusion">{synthesis.summaryParagraph}</p>
          </div>

          {(synthesis.assets || synthesis.avoid) && (
            <div className="acc-grid-2">
              <GuardrailBox label="Assets ready" text={synthesis.assets} variant="is-positive" />
              <GuardrailBox label="Avoid" text={synthesis.avoid} variant="is-negative" />
            </div>
          )}

          <div className="acc-pillars">
            {synthesis.pillars.map((pillar) => (
              <div className="acc-pillar" key={pillar.label}>
                <span className="acc-label">{pillar.label}</span>
                <strong>{pillar.value}</strong>
                <p>{pillar.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="acc-card acc-projects" aria-label="My projects">
          <div className="acc-projects-head">
            <div>
              <h2>My projects</h2>
              <p>
                {projects === null
                  ? "Loading…"
                  : projects.length
                  ? `${projects.length} video${projects.length === 1 ? "" : "s"} made in the studio`
                  : "Your videos will show up here once you make one in the studio."}
              </p>
            </div>
            <button type="button" className="acc-btn-secondary" onClick={() => navigate("/projects")}>
              View all projects →
            </button>
          </div>
          {projects?.length > 0 && (
            <ul className="acc-projects-list">
              {projects.slice(0, 3).map((p) => (
                <li key={p.id}>
                  <strong>{projectTitle(p)}</strong>
                  <small>
                    {[projectDate(p), p.uniqueness != null ? `${p.uniqueness}% unique` : ""].filter(Boolean).join(" · ")}
                  </small>
                </li>
              ))}
            </ul>
          )}
        </section>

        <IdeaPool
          profile={poolProfile}
          onProfileChange={setPoolProfile}
          brand={synthesis.brand}
          apiIdeas={ideasState.ideas}
          onUse={handleSelectIdea}
          onSuggestions={setPoolSuggestions}
        />

        <section className="acc-ideas" aria-label="Ideas for today">
          <div className="acc-section-head">
            <div>
              <h2>Here are 3 ideas for today's video</h2>
              <p>
                {poolActive
                  ? "Built from what you picked in the Idea Pool, with a collage plan for each"
                  : "From your answers and what works this week"}
              </p>
            </div>
            <div className="acc-toolbar">
              <div className="acc-segment" role="group" aria-label="Filter ideas">
                {(poolActive
                  ? [{ id: "all", label: `Idea Pool (${ideaCards.length})` }]
                  : [
                      { id: "all", label: `All (${ideaCards.length})` },
                      { id: "quiz", label: "From your answers" },
                      { id: "outlier", label: "Working on YouTube" },
                    ]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={poolActive || activeFilter === tab.id ? "is-active" : ""}
                    aria-pressed={poolActive || activeFilter === tab.id}
                    onClick={() => setActiveFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="acc-btn-secondary"
                disabled={ideasState.status === "loading"}
                onClick={() => {
                  if (poolActive) setDismissedPool(poolSuggestions.key);
                  setIdeasState((prev) => ({ ...prev, status: "loading", error: "" }));
                  setRemixSeed((prev) => prev + 1);
                }}
              >
                {ideasState.status === "loading" ? "Thinking..." : "↻ New ideas"}
              </button>
            </div>
          </div>

          {poolSuggestions && (
            <div className={`acc-pool-bar ${poolActive ? "" : "is-off"}`}>
              <span className="acc-pool-label">
                {poolActive
                  ? poolSuggestions.ai
                    ? "From your Idea Pool · written by AI"
                    : poolSuggestions.pending
                    ? "From your Idea Pool · AI is writing your 3 ideas…"
                    : "From your Idea Pool"
                  : "Your Idea Pool picks are ready"}
              </span>
              {poolActive && (
                <ol className="acc-pool-steps">
                  {poolSuggestions.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              )}
              <button
                type="button"
                className="acc-link-btn"
                onClick={() => setDismissedPool(poolActive ? poolSuggestions.key : null)}
              >
                {poolActive ? "Show today's ideas instead" : "Use my Idea Pool answers →"}
              </button>
            </div>
          )}

          {activeConcept && (
            <div className="acc-active-bar">
              <span className="acc-active-info">
                <span className="acc-dot" aria-hidden="true" />
                Active: <strong>{activeConcept.title}</strong>
              </span>
              <div className="acc-segment is-small" role="group" aria-label="Pacing">
                {PACING_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    className={pacing === mode.id ? "is-active" : ""}
                    aria-pressed={pacing === mode.id}
                    onClick={() => setPacing(mode.id)}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!poolActive && ideasState.status === "loading" && (
            <div className="acc-ideas-grid" aria-busy="true">
              {[0, 1, 2].map((k) => (
                <div key={k} className="acc-idea is-skeleton">
                  <div className="acc-idea-art" />
                  <div className="acc-idea-body">
                    <span className="acc-skel" />
                    <span className="acc-skel is-wide" />
                    <span className="acc-skel" />
                  </div>
                </div>
              ))}
              <p className="acc-sr-only" role="status">
                Building 3 ideas from your answers...
              </p>
            </div>
          )}
          {!poolActive && ideasState.status === "error" && (
            <p className="acc-note is-warning" role="alert">
              {ideasState.error}
            </p>
          )}

          {(poolActive || ideasState.status !== "loading") && (
            <div className="acc-ideas-grid">
              {visibleIdeas.map((idea) => {
                const isSelected = selectedIdeaId === idea.id;
                return (
                  <article
                    key={`${idea.id}-${remixSeed}`}
                    className={`acc-idea ${isSelected ? "is-selected" : ""}`}
                    onClick={() => setSelectedIdeaId(idea.id)}
                  >
                    <div className="acc-idea-art">
                      <img src={idea.imageUrl} alt="" />
                      {isSelected && <span className="acc-badge is-floating">Active</span>}
                    </div>
                    <div className="acc-idea-body">
                      <div className="acc-idea-meta">
                        <span>{idea.tag}</span>
                        <span className="acc-score">{idea.idea.score}/10</span>
                      </div>
                      <h3>{idea.title}</h3>
                      {idea.idea.creative_twist && (
                        <p className="acc-idea-line is-creative">
                          <span>✦ Creative idea</span>
                          {idea.idea.creative_twist}
                        </p>
                      )}
                      <p className="acc-idea-line">
                        <span>Say</span>
                        {idea.description}
                      </p>
                      <p className="acc-idea-line">
                        <span>On screen</span>
                        {idea.idea.hook_on_screen}
                      </p>
                      <ul className="acc-points">
                        {idea.idea.key_points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                      {idea.idea.collage && (
                        <div className="acc-collage">
                          <span className="acc-collage-head">
                            Collage plan · {idea.idea.collage.format} · {idea.idea.collage.total}s
                          </span>
                          <ol className="acc-collage-strip">
                            {idea.idea.collage.clips.map((clip) => (
                              <li
                                key={clip.label}
                                className={`is-${clip.type}`}
                                style={{ flexGrow: clip.end - clip.start }}
                                title={clip.shot}
                              >
                                <b>{clip.label}</b>
                                <small>
                                  {clip.start}–{clip.end}s
                                </small>
                              </li>
                            ))}
                          </ol>
                          <details onClick={(e) => e.stopPropagation()}>
                            <summary>Shot list for the edit</summary>
                            <ul>
                              {idea.idea.collage.clips.map((clip) => (
                                <li key={clip.label}>
                                  <strong>
                                    {clip.start}–{clip.end}s · {clip.label}
                                  </strong>
                                  {clip.shot}
                                  <em>On screen: {clip.text}</em>
                                </li>
                              ))}
                            </ul>
                          </details>
                        </div>
                      )}
                      <p className="acc-origin">
                        {idea.styleBadge} · {idea.idea.origin}
                      </p>
                      {idea.idea.evidence && (
                        <a
                          className="acc-evidence"
                          href={idea.idea.evidence.url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          ▶ {idea.idea.evidence.multiple}x usual views · {idea.idea.evidence.channel}
                        </a>
                      )}
                      <button
                        type="button"
                        className="acc-btn-primary is-block"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectIdea(idea);
                        }}
                      >
                        Use this idea →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default ProfileSummary;
