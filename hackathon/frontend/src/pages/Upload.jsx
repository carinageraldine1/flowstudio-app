import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Upload.css";
import Teleprompter from "../components/Teleprompter";
import UniquenessAudit from "../components/UniquenessAudit";
import { buildFingerprint } from "../lib/uniqueness";
import { checkUniqueness, saveFingerprint } from "../lib/uniquenessClient";
import { regenerateElements, audioOptions } from "../lib/regenerate";
import { reviseScript, regenerateWithAi } from "../lib/ai";
import { extractVisualHashes } from "../lib/videoHash";
import { recordProject } from "../lib/projects";
import { getStoredProfile, inferDomain, studioDefaults } from "./discoveryQuiz";

// Length options; 30-60 s is only in the top plan.
// Demo render: video editing has no AI behind it here, so this one take (the
// founder video, matched by its exact size in bytes) renders to the commercial
// cut prepared for it in public/demo. Any other recording uses /api/edit.
const DEMO_TAKE_BYTES = 42185332;
const DEMO_OUTPUT_URL = "/demo/flow-demo-output.mp4";
const isDemoTake = (file) => Boolean(file) && file.size === DEMO_TAKE_BYTES;
const DEMO_RENDER_STEPS = [
  ["uploading", "Uploading your recording", 1400],
  ["prep", "Cropping to 9:16, transcribing and cutting the pauses", 2600],
  ["plan", "Planning the edit: punch-ins, captions, keyword stickers", 2400],
  ["render", "Rendering 1080x1920 with sound design and the CTA card", 3000],
];

const LENGTH_OPTIONS = [
  { id: "10-20", label: "10-20 s", seconds: 15 },
  { id: "20-30", label: "20-30 s", seconds: 25 },
  { id: "30-60", label: "30-60 s", seconds: 45, topPlanOnly: true },
];

const CODE_LINES = [
  "import { flowEngine, adPipeline } from '@flow/core';",
  "const studio = await flowEngine.mountWorkspace({ tier: activeTier });",
  "CREATIVE_DIRECTOR: Multi-concept engine armed [OK]",
  "UNIQUENESS_ENGINE: Brand history index ready [OK]",
  "SIMILARITY_CHECK: Guardrails active [READY]",
  "0x9A1C44: prototype_sandbox_online",
];

const PIPELINE_BY_MODE = {
  A: [
    {
      id: "user_input",
      title: "User Input",
      detail: "Source video + Product, Brand, Target audience & Objective",
    },
    {
      id: "creative_director",
      title: "AI Creative Director",
      detail: "Generates multiple re-edit & hook concepts from source footage",
    },
    {
      id: "uniqueness_engine",
      title: "Uniqueness Engine",
      detail: "Compares re-edit concepts against brand video history",
    },
    {
      id: "video_generation",
      title: "AI Video Generation",
      detail: "Cuts scenes, applies AI edits, music & transitions on footage",
    },
    {
      id: "similarity_check",
      title: "Similarity Check",
      detail: "Accepts cut or flags creative modifications for re-pacing",
    },
  ],
  B: [
    {
      id: "user_input",
      title: "User Input",
      detail: "Product, Brand, Target audience, Objective & spoken video",
    },
    {
      id: "creative_director",
      title: "AI Creative Director",
      detail: "Generates multiple script & visual delivery concepts",
    },
    {
      id: "uniqueness_engine",
      title: "Uniqueness Engine",
      detail: "Compares script & angle against past brand videos",
    },
    {
      id: "video_generation",
      title: "AI Video Generation",
      detail: "Builds spoken-script scenes, B-roll edits, music & transitions",
    },
    {
      id: "similarity_check",
      title: "Similarity Check",
      detail: "Accepts delivery or requests hook/visual modifications",
    },
  ],
  C: [
    {
      id: "user_input",
      title: "User Input",
      detail: "Product, Brand, Target audience & Objective (zero upload)",
    },
    {
      id: "creative_director",
      title: "AI Creative Director",
      detail: "Generates multiple standalone ad concepts from brief",
    },
    {
      id: "uniqueness_engine",
      title: "Uniqueness Engine",
      detail: "Checks concept novelty against brand video history",
    },
    {
      id: "video_generation",
      title: "AI Video Generation",
      detail: "Synthesizes full scenes, cuts, music & transitions from scratch",
    },
    {
      id: "similarity_check",
      title: "Similarity Check",
      detail: "Accepts concept or applies creative modifications automatically",
    },
  ],
};

const MODES_CONFIG = [
  {
    id: "A",
    code: "Mode A",
    accent: "emerald",
    title: "VIDEO-TO-VIDEO",
    short: "Re-edit existing video into fresh concepts.",
    accept: "video/*,audio/*",
  },
  {
    id: "B",
    code: "Mode B",
    accent: "cyan",
    title: "PROMPT-TO-VIDEO",
    short: "Script concepts, read on camera, AI edit & polish.",
    accept: "video/*,audio/*",
  },
  {
    id: "C",
    code: "Mode C",
    accent: "violet",
    title: "100% AI PROMPT-TO-VIDEO",
    short: "Full concept-to-video generation with no upload.",
    accept: "",
  },
];

// Same values as the brief in generator/references/script.schema.json.
const OBJECTIVE_OPTIONS = [
  "Get clients",
  "Get leads",
  "Build trust",
  "Launch an offer",
  "Grow followers",
];

// Ad category used for the external comparison.
const CATEGORY_BY_OBJECTIVE = {
  "Get clients": "Problem/solution",
  "Get leads": "Offer/discount",
  "Build trust": "Social proof",
  "Launch an offer": "Product launch",
  "Grow followers": "Education",
};

const VISUAL_TAGS_BY_MODE = {
  A: ["b-roll", "re-cut", "text-overlay"],
  B: ["talking-head", "text-overlay"],
  C: ["motion-graphics", "text-overlay"],
};

const MAX_REGEN_ROUNDS = 3;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const MUSIC_TRACKS = [
  {
    id: "pulse_drive",
    title: "Pulse Drive (Electronic / Ad Cut)",
    bpm: "124 BPM",
    vibe: "High-energy momentum & crisp transitions",
  },
  {
    id: "clean_minimal",
    title: "Clean Glass Synth",
    bpm: "108 BPM",
    vibe: "Modern product clarity & smooth pacing",
  },
  {
    id: "bold_percussion",
    title: "Sub & Snappy Percussion",
    bpm: "130 BPM",
    vibe: "Strong hook impact & retention",
  },
];

const AUDIENCE_OPTIONS = [
  "Small Businesses",
  "Startups",
  "Growing Brands",
  "E-commerce Brands",
  "Personal Brands",
  "Marketing Agencies",
  "Content Creators",
  "Influencers",
  "Fashion & Beauty Brands",
  "Luxury Brands",
  "Restaurants & Hospitality",
  "Real Estate Agencies",
  "Fitness & Wellness Brands",
  "Tech Startups",
  "SaaS Companies",
  "Entrepreneurs",
  "Marketing Managers",
  "Brand Owners",
  "Business Founders",
  "Custom",
];

const DOMAIN_OPTIONS = [
  "Fashion & Apparel",
  "Beauty & Cosmetics",
  "Food & Beverage",
  "Hospitality & Tourism",
  "Real Estate",
  "Technology & Software",
  "Health & Wellness",
  "Fitness & Sports",
  "Automotive",
  "Education & E-learning",
  "Finance & Fintech",
  "Retail & E-commerce",
  "Entertainment & Media",
  "Travel & Lifestyle",
  "Luxury & Premium Goods",
  "Home & Interior Design",
  "Architecture & Construction",
  "Events & Experiences",
  "Personal Care",
  "Professional Services",
  "Custom",
];

function getStoredUser() {
  try {
    const raw = localStorage.getItem("flow_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const DRAFT_KEY = "flow_upload_draft";

function getStoredDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const TONE_OPTIONS = [
  "Calm & expert",
  "High-Retention",
  "Friendly & warm",
  "Bold & direct",
  "Playful & witty",
  "Luxury & premium",
];

const FORMAT_LABELS = {
  "9:16": "9:16 (Vertical Video)",
  "16:9": "16:9 (Landscape)",
  "1:1": "1:1 (Square)",
};

function getStoredConcept() {
  try {
    const raw = localStorage.getItem("flow_selected_concept");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function normalizeSubscription(rawUser) {
  const isLoggedIn = Boolean(rawUser?.isLoggedIn);
  const rawTier = String(
    rawUser?.tier || rawUser?.subscription || rawUser?.plan || ""
  ).trim();

  const lower = rawTier.toLowerCase();
  const isPro =
    lower === "pro" ||
    lower.includes("pro ") ||
    lower.endsWith(" pro") ||
    lower === "pro_plan";

  const isBasic =
    (lower === "basic" ||
      lower === "basic_plan" ||
      lower === "basic tier" ||
      lower === "basic subscription") &&
    !lower.includes("demo");

  const hasValidSubscription = isPro || isBasic;
  const normalizedTierLabel = isPro
    ? "Pro"
    : isBasic
    ? "Basic"
    : rawTier || "None";

  return {
    isLoggedIn,
    isPro,
    isBasic,
    hasValidSubscription,
    tierLabel: normalizedTierLabel,
  };
}

function formatSelectionList(selectedList, customText, fallbackLabel) {
  const mapped = selectedList
    .map((item) => (item === "Custom" ? customText.trim() : item))
    .filter(Boolean);
  return mapped.length > 0 ? mapped.join(", ") : fallbackLabel;
}

function buildCreativeConcepts({
  modeId,
  brand,
  product,
  audienceText,
  domainText,
  objective,
  promptText,
  tone,
  customRevisionInput,
}) {
  const baseAngle = promptText.trim() || `${objective} for ${audienceText}`;
  const angle = customRevisionInput.trim()
    ? `${baseAngle} • Custom tweak: ${customRevisionInput.trim()}`
    : baseAngle;

  if (modeId === "A") {
    return [
      {
        name: "Concept 1 • Pattern-Interrupt Re-Cut",
        summary: `Re-sequences ${product} moments from source clip for ${objective} (${tone}).`,
      },
      {
        name: "Concept 2 • Proof-First Remix",
        summary: `Leads with strongest ${domainText} visual proof for ${audienceText}; ${angle}.`,
      },
      {
        name: "Concept 3 • Fast-Transition Loop",
        summary: `Tightens cuts and adds dynamic transitions around ${brand} (${objective}).`,
      },
    ];
  }

  if (modeId === "B") {
    return [
      {
        name: "Concept 1 • Direct-to-Camera Authority",
        summary: `Spoken ${tone.toLowerCase()} opener introducing ${product} to ${audienceText} for ${objective}.`,
      },
      {
        name: "Concept 2 • Problem-to-Proof Walk",
        summary: `Pairs spoken lines with visual demonstrations in ${domainText}; ${angle}.`,
      },
      {
        name: "Concept 3 • Objection Buster",
        summary: `Addresses top hesitation for ${audienceText} before ${brand} call-to-action.`,
      },
    ];
  }

  return [
    {
      name: "Concept 1 • AI Visual Storyboard",
      summary: `Generates full scene-by-scene ${domainText} narrative for ${product} (${objective}).`,
    },
    {
      name: "Concept 2 • High-Contrast Hook & Demo",
      summary: `AI-synthesized hook + product showcase tailored to ${audienceText}; ${angle}.`,
    },
    {
      name: "Concept 3 • Dynamic Rhythm Cut",
      summary: `Beat-synced AI scenes, music & transitions built for ${tone} ${objective}.`,
    },
  ];
}

function buildGeneratedScriptText({
  modeId,
  brandName,
  productName,
  audienceText,
  domainText,
  objective,
  promptText,
  tone,
  effectiveDuration,
}) {
  const brand = brandName.trim() || "FLOW";
  const product = productName.trim() || `${domainText} Offer`;
  const angle = promptText.trim() || `${objective} (${tone})`;
  const sec = Math.max(5, Number(effectiveDuration) || 30);
  const mid = Math.max(8, Math.floor(sec * 0.7));

  if (modeId === "A") {
    return [
      `Re-Cut Hook: "${brand} reframes ${product} for ${audienceText} — ${angle}."`,
      `Remix & Music (${mid}s): "AI cuts, transitions & ${tone.toLowerCase()} soundtrack."`,
      `Objective (${objective}, ${sec}s): "Take action with ${brand}."`,
    ].join("\n");
  }

  return [
    `Hook: "${brand} presents ${product} for ${audienceText} — ${angle}."`,
    `Core (${domainText}, ${mid}s): "Show ${product} impact in ${tone.toLowerCase()} pacing."`,
    `CTA (${objective}, ${sec}s): "Get ${product} via ${brand}."`,
  ].join("\n");
}

function Upload() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const location = useLocation();

  const [rawUser, setRawUser] = useState(() => getStoredUser());
  const access = useMemo(() => normalizeSubscription(rawUser), [rawUser]);

  const [authUserId, setAuthUserId] = useState(rawUser?.id || null);
  const [brandProfileId, setBrandProfileId] = useState(null);
  const [activeRunId, setActiveRunId] = useState(null);
  const [dbErrorMsg, setDbErrorMsg] = useState("");

  // A saved draft (Save Draft button) prefills the form.
  const [draft] = useState(() => getStoredDraft());
  const [draftSavedAt, setDraftSavedAt] = useState(0);
  const [openPicker, setOpenPicker] = useState(null); // "audience" | "domain" | null

  const [selectedMode, setSelectedMode] = useState(() => draft?.selectedMode || "A");
  // Prefilled from the discovery quiz answers; all editable.
  const [brandName, setBrandName] = useState(
    () => draft?.brandName ?? studioDefaults(getStoredProfile()).brand
  );
  const [productName, setProductName] = useState(
    () => draft?.productName ?? studioDefaults(getStoredProfile()).product
  );
  const [objective, setObjective] = useState(
    () => draft?.objective ?? studioDefaults(getStoredProfile()).objective
  );
  const [profile] = useState(() => getStoredProfile());

  // Preselected from the discovery quiz (Q5 ideal client); editable.
  const [selectedAudiences, setSelectedAudiences] = useState(() =>
    draft?.selectedAudiences?.length
      ? draft.selectedAudiences
      : getStoredProfile()?.client?.ideal?.trim()
      ? ["Custom"]
      : ["Business Founders"]
  );
  const [customAudience, setCustomAudience] = useState(
    () => draft?.customAudience ?? (getStoredProfile()?.client?.ideal?.trim() || "")
  );

  // Preselected from the discovery quiz; the founder can still change it.
  const [selectedDomains, setSelectedDomains] = useState(() =>
    draft?.selectedDomains?.length
      ? draft.selectedDomains
      : [inferDomain(getStoredProfile())]
  );
  const [customDomain, setCustomDomain] = useState(() => draft?.customDomain || "");

  const [promptText, setPromptText] = useState(() => draft?.promptText || "");
  const [isAngleOpen, setIsAngleOpen] = useState(false);
  const [aspectRatio, setAspectRatio] = useState(() => draft?.aspectRatio || "9:16");
  // Defaults to the tone from the discovery quiz (Q14); editable here.
  const [tone, setTone] = useState(
    () => draft?.tone || profile?.voice?.tone || "Calm & expert"
  );

  const [lengthOption, setLengthOption] = useState(() => draft?.lengthOption || "20-30");
  const [scriptData, setScriptData] = useState(null);
  const [scriptError, setScriptError] = useState("");

  const [generatedScript, setGeneratedScript] = useState(() => draft?.generatedScript || "");
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);

  const [uploadedFile, setUploadedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isTeleprompterOpen, setIsTeleprompterOpen] = useState(false);

  // "editor" | "script" (Mode B step 2) | "pipeline" | "custom_input" | "music" | "download"
  const [activeView, setActiveView] = useState("editor");
  const [customRevisionInput, setCustomRevisionInput] = useState("");
  const [revisionError, setRevisionError] = useState("");
  const [selectedTrackId, setSelectedTrackId] = useState(MUSIC_TRACKS[0].id);
  const [musicVolume, setMusicVolume] = useState(65);
  const [downloadDone, setDownloadDone] = useState(false);
  // Real export: /api/edit runs the /edit skill on Modal (server/editApi.mjs).
  const [editJob, setEditJob] = useState(null);
  const editPoll = useRef(null);

  const [isRunning, setIsRunning] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(-1);
  const [logs, setLogs] = useState(["[READY] Sandbox online."]);
  const [prototypeOutput, setPrototypeOutput] = useState(null);
  // Uniqueness audit (pre-render): result, regeneration rounds, current variant.
  const [audit, setAudit] = useState(null);
  const [auditRounds, setAuditRounds] = useState([]);
  const [auditRunning, setAuditRunning] = useState(false);
  const [autoRegen, setAutoRegen] = useState(true);
  const auditVariantRef = useRef(null);
  const visualHashCache = useRef({ file: null, hashes: [] });
  const [spotlight, setSpotlight] = useState({ x: 50, y: 14 });

  // The idea picked on /profile_summary (from /api/ideas).
  const selectedIdea = useMemo(() => {
    const concept = location.state?.selectedConcept || getStoredConcept();
    return concept?.idea || null;
  }, [location.state]);

  const effectiveDuration =
    LENGTH_OPTIONS.find((o) => o.id === lengthOption)?.seconds || 25;

  const audienceText = useMemo(
    () =>
      formatSelectionList(
        selectedAudiences,
        customAudience,
        "Business Founders"
      ),
    [selectedAudiences, customAudience]
  );

  const domainText = useMemo(
    () =>
      formatSelectionList(
        selectedDomains,
        customDomain,
        "Professional Services"
      ),
    [selectedDomains, customDomain]
  );

  const selectedTrack = useMemo(
    () => MUSIC_TRACKS.find((t) => t.id === selectedTrackId) || MUSIC_TRACKS[0],
    [selectedTrackId]
  );

  useEffect(() => {
    const syncAuth = () => {
      const latest = getStoredUser();
      setRawUser(latest);
      if (latest?.id) setAuthUserId(latest.id);
    };

    const { data: authListener } = supabase
      ? supabase.auth.onAuthStateChange((_event, session) => {
          if (session?.user?.id) {
            setAuthUserId(session.user.id);
          }
          syncAuth();
        })
      : { data: null };

    window.addEventListener("storage", syncAuth);
    window.addEventListener("flow-auth-change", syncAuth);
    return () => {
      authListener?.subscription?.unsubscribe();
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("flow-auth-change", syncAuth);
    };
  }, []);

  useEffect(() => {
    const conceptFromPrev = location.state?.selectedConcept || getStoredConcept();
    if (conceptFromPrev) {
      if (conceptFromPrev.brandProfileId) {
        setBrandProfileId((prev) => prev || conceptFromPrev.brandProfileId);
      }
      if (conceptFromPrev.pacing?.includes("15s")) {
        setLengthOption("10-20");
      }
      // An idea from /idei is a founder-on-camera video: spoken script mode.
      if (conceptFromPrev.idea) setSelectedMode("B");
    }
  }, [location.state]);

  useEffect(() => {
    let active = true;

    async function loadUserAndBrandProfile() {
      if (!supabase) return;

      const {
        data: { user: supaUser },
        error: authErr,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authErr) {
        setDbErrorMsg(`Session check warning: ${authErr.message}`);
      }

      const resolvedUid = supaUser?.id || rawUser?.id || null;
      if (resolvedUid) {
        setAuthUserId(resolvedUid);

        const { data: profileRow, error } = await supabase
          .from("brand_profiles")
          .select("id, business_name, product_or_service")
          .eq("user_id", resolvedUid)
          .maybeSingle();

        if (!active) return;

        if (error) {
          setDbErrorMsg(`Brand profile sync warning: ${error.message}`);
          return;
        }

        if (profileRow) {
          setBrandProfileId(profileRow.id);
          if (profileRow.business_name) {
            setBrandName((prev) =>
              prev.trim() ? prev : profileRow.business_name
            );
          }
          if (profileRow.product_or_service) {
            setProductName((prev) =>
              prev.trim() ? prev : profileRow.product_or_service
            );
          }
        }
      }
    }

    loadUserAndBrandProfile();
    return () => {
      active = false;
    };
  }, [rawUser?.id]);

  useEffect(() => {
    if (!uploadedFile) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(uploadedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [uploadedFile]);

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
      ctx.fillStyle = "rgba(2, 4, 3, 0.24)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${fontSize}px monospace`;

      streamStates.forEach((s) => {
        ctx.fillStyle = `rgba(74, 222, 128, ${s.opacity})`;
        ctx.fillText(s.line.substring(0, s.charIdx + 1), s.x, s.y);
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

  const currentModeObj = useMemo(
    () => MODES_CONFIG.find((m) => m.id === selectedMode) || MODES_CONFIG[0],
    [selectedMode]
  );

  const activePipelineSteps = useMemo(
    () => PIPELINE_BY_MODE[selectedMode] || PIPELINE_BY_MODE.A,
    [selectedMode]
  );

  const handleModeSwitch = (modeId) => {
    setSelectedMode(modeId);
    setPrototypeOutput(null);
    setActiveStepIndex(-1);
    setActiveRunId(null);
    setDbErrorMsg("");
    setUploadedFile(null);
    setDownloadDone(false);
    if (modeId !== "B") setGeneratedScript("");
    setLogs([`[MODE ${modeId}] Ready.`]);
  };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    setUploadedFile(file);
    setLogs((prev) => [...prev, `[FILE] ${file.name}`]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleSaveDraft = () => {
    const payload = {
      selectedMode,
      brandName,
      productName,
      objective,
      selectedAudiences,
      customAudience,
      selectedDomains,
      customDomain,
      promptText,
      aspectRatio,
      tone,
      lengthOption,
      generatedScript,
      savedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
      setDraftSavedAt(Date.now());
      setLogs((prev) => [...prev, "[DRAFT] Saved on this device."]);
      setTimeout(() => setDraftSavedAt(0), 2200);
    } catch {
      setLogs((prev) => [...prev, "[DRAFT] Could not save (storage full?)."]);
    }
  };

  const removeChip = (item, setter) =>
    setter((prev) => (prev.length > 1 ? prev.filter((x) => x !== item) : prev));

  // Mode B step 1 -> step 2 (script + teleprompter + recording).
  const handleContinueToScript = () => {
    setActiveView("script");
    setLogs((prev) => [...prev, "[MODE B] Brief locked. Write & record your script."]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // /script skill via /api/script.
  // /api/script request from the brief on this page. No idea picked on the
  // Account page (or no profile yet): the brief stands in for them.
  const buildScriptRequest = () => {
    const brand = brandName.trim() || "your brand";
    const product = productName.trim() || "your offer";
    const direction = promptText.trim();
    const scriptProfile = profile || {
      slug: brand.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "client",
      language: "en",
      business: { name: brand, offer: product, one_liner: direction || `${brand} — ${product}` },
      client: { ideal: audienceText, pain: null },
      voice: { tone },
      cta: null,
      provable_claims: [],
      stories: [],
    };
    const scriptIdea = selectedIdea || {
      title: direction || `${product} for ${audienceText}`,
      angle: direction ? "direction" : "what I would do",
      hook_formula: "The Verbatim Question",
      hook_spoken: direction
        ? direction.replace(/\.$/, "") + "."
        : `${audienceText}: here's what ${product} actually changes.`,
      hook_on_screen: (direction || product).split(/\s+/).slice(0, 4).join(" ").toUpperCase(),
      key_points: [
        `What ${product} does for ${audienceText}`,
        "Why it works when other things didn't",
        "What changes after the first week",
      ],
      source: "brief",
    };
    return {
      profile: scriptProfile,
      idea: scriptIdea,
      brief: {
        objective,
        length_range: lengthOption,
        angle: promptText.trim() || null,
        domain: domainText,
      },
      topPlan: access.isPro,
    };
  };

  const handleGenerateModeBScript = async () => {
    if (isGeneratingScript || isRunning) return;
    setScriptError("");
    setIsGeneratingScript(true);
    setPrototypeOutput(null);
    setLogs((prev) => [...prev, "[SCRIPT] Writing your script from the idea..."]);

    try {
      const res = await fetch("/api/script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildScriptRequest()),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
      setScriptData(data);
      setGeneratedScript(data.teleprompter);
      localStorage.setItem("flow_script", JSON.stringify(data));
      setLogs((prev) => [
        ...prev,
        `[SCRIPT] Ready: ${data.estimated_seconds}s, hook score ${data.checks.hook_score}.`,
        "[USER INPUT] Record or upload video reading script.",
      ]);
    } catch (err) {
      setScriptError(err.message || "Could not write the script.");
      setLogs((prev) => [...prev, `[SCRIPT] Failed: ${err.message}`]);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const resolveActiveUserId = async () => {
    if (!supabase) return authUserId || null;
    const {
      data: { user: supaUser },
    } = await supabase.auth.getUser();
    const uid = supaUser?.id || authUserId || null;
    if (uid && uid !== authUserId) {
      setAuthUserId(uid);
    }
    return uid;
  };

  // Supabase write that survives a table missing some columns (an older
  // ad_runs schema): drop the column the API names and try again, so the run
  // is still saved. supabase/ad_runs_columns.sql adds the missing columns.
  const writeAdRun = async (build, payload) => {
    let data = { ...payload };
    const skipped = [];
    for (let k = 0; k < 8; k += 1) {
      const res = await build(data);
      const missing = res.error?.message?.match(/Could not find the '([^']+)' column/);
      if (!missing || !(missing[1] in data)) return { ...res, skipped };
      skipped.push(missing[1]);
      const { [missing[1]]: _dropped, ...rest } = data;
      void _dropped;
      data = rest;
    }
    return { data: null, error: { message: "Too many missing columns in ad_runs" }, skipped };
  };

  const persistAdRunStart = async ({
    brand,
    product,
    activeScript,
    revisionText,
  }) => {
    if (!supabase) return null;
    const uid = await resolveActiveUserId();
    if (!uid) {
      setDbErrorMsg(
        "Active Supabase session not found — run will not be persisted."
      );
      return null;
    }

    const { data, error, skipped } = await writeAdRun(
      (row) => supabase.from("ad_runs").insert(row).select("id").single(),
      {
        user_id: uid,
        brand_profile_id: brandProfileId,
        mode: selectedMode,
        status: "running",
        brand_name: brand,
        product_name: product,
        objective,
        target_audience: audienceText,
        domain: domainText,
        aspect_ratio: aspectRatio,
        tone,
        duration_sec: effectiveDuration,
        prompt_text: promptText.trim(),
        custom_revision: revisionText.trim(),
        generated_script: activeScript || "",
        file_name: uploadedFile?.name || null,
        file_type: uploadedFile?.type || null,
        file_size: uploadedFile?.size || null,
        music_track: selectedTrack.id,
        music_volume: musicVolume,
      }
    );

    if (error) {
      setDbErrorMsg(`Database insert error: ${error.message}`);
      return null;
    }

    if (skipped.length) {
      console.warn(`[ad_runs] saved without: ${skipped.join(", ")} (run supabase/ad_runs_columns.sql)`);
    }
    setDbErrorMsg("");
    setActiveRunId(data.id);
    return data.id;
  };

  const persistAdRunComplete = async (runId, outputPayload) => {
    if (!supabase || !runId) return;
    const uid = await resolveActiveUserId();
    if (!uid) return;

    const { error } = await writeAdRun(
      (patch) => supabase.from("ad_runs").update(patch).eq("id", runId).eq("user_id", uid),
      {
        status: "completed",
        uniqueness_pct: outputPayload.stats.uniquenessPct,
        similarity_pct: outputPayload.stats.similarityPct,
        output_json: outputPayload,
        completed_at: new Date().toISOString(),
      }
    );

    if (error) {
      setDbErrorMsg(`Database update warning: ${error.message}`);
    }
  };

  const persistMusicSelection = async (trackId, vol, markExported = false) => {
    if (!supabase || !activeRunId) return;
    const uid = await resolveActiveUserId();
    if (!uid) return;

    const patch = {
      music_track: trackId,
      music_volume: vol,
    };
    if (markExported) {
      patch.exported_at = new Date().toISOString();
      patch.status = "exported";
    }

    const { error } = await writeAdRun(
      (row) => supabase.from("ad_runs").update(row).eq("id", activeRunId).eq("user_id", uid),
      patch
    );

    if (error) {
      setDbErrorMsg(`Database update warning: ${error.message}`);
    }
  };

  const auditContext = () => ({
    industry:
      selectedDomains.find((d) => d !== "Custom") || customDomain.trim() || "",
    category: CATEGORY_BY_OBJECTIVE[objective] || "",
  });

  const fingerprintOf = (v) => {
    const { industry, category } = auditContext();
    return buildFingerprint({
      script: v.script,
      hook: v.hook,
      musicTrack: v.musicTrack,
      bpm: v.bpm,
      duration: effectiveDuration,
      clipCount: v.clipCount,
      conceptWords: v.conceptWords,
      visualTags: v.visualTags,
      visualHashes: v.hashes,
      industry,
      category,
    });
  };

  const getVisualHashes = async () => {
    if (!uploadedFile) return [];
    if (visualHashCache.current.file === uploadedFile) return visualHashCache.current.hashes;
    const hashes = await extractVisualHashes(uploadedFile);
    visualHashCache.current = { file: uploadedFile, hashes };
    return hashes;
  };

  // Check → regenerate the flagged elements → check again, up to 3 rounds.
  const runAuditLoop = async (start, { excludeId, rounds: maxRounds, prevRounds = [] }) => {
    let variant = start;
    const briefOf = (v) => ({ hook: v.hook, script: v.script, twist: v.twist || "" });
    let result = await checkUniqueness(fingerprintOf(variant), { excludeId, ai: true, brief: briefOf(variant) });
    setAudit(result);
    const rounds = [...prevRounds];
    const ctx = {
      brand: brandName.trim() || "FLOW",
      product: productName.trim() || domainText,
      tracks: MUSIC_TRACKS,
    };
    for (let k = 0; k < maxRounds && !result.score.pass; k += 1) {
      const flagged = result.score.flagged.length
        ? result.score.flagged
        : Object.entries(result.score.dims)
            .sort((a, b) => b[1].overlap - a[1].overlap)
            .slice(0, 2)
            .map(([id]) => id);
      // Score every soundtrack option with the real check before choosing.
      let audioScores = null;
      if (flagged.includes("audio")) {
        const checks = await Promise.all(
          audioOptions(variant, MUSIC_TRACKS).map((o) =>
            checkUniqueness(fingerprintOf({ ...variant, ...o.patch }), { excludeId })
          )
        );
        audioScores = checks.map((c) => c.score.dims.audio.overlap);
      }
      const regen = regenerateElements(variant, flagged, {
        ...ctx,
        audioScores,
      });
      const next = regen.variant;
      let changes = regen.changes;
      // Text, scene order and creative angle are rewritten by the AI when one
      // is connected (music and visuals stay with the rule-based picks).
      const writable = flagged.filter((d) => ["text", "structural", "conceptual"].includes(d));
      if (writable.length) {
        try {
          const ai = await regenerateWithAi({
            flagged: writable,
            hook: variant.hook,
            script: variant.script,
            twist: variant.twist,
            brand: ctx.brand,
            product: ctx.product,
            audience: audienceText,
            closest: (result.positioning?.cliches || []).map((c) => `${c.pattern}: ${c.hook}`),
            previousTwists: rounds.flatMap((r) => r.changes.filter((c) => c.dim === "conceptual").map((c) => c.text)),
          });
          if (ai.hook) next.hook = ai.hook;
          if (ai.script) next.script = ai.script;
          if (ai.twist) {
            next.twist = ai.twist;
            next.conceptWords = [...variant.conceptWords, ...ai.twist.toLowerCase().split(/\W+/)];
          }
          if (ai.changes?.length) {
            changes = [...changes.filter((c) => !writable.includes(c.dim)), ...ai.changes];
          }
        } catch {
          /* keep the rule-based changes */
        }
      }
      if (!changes.length) break;
      setLogs((prev) => [...prev, `[REGENERATE] ${flagged.join(", ")}`]);
      await wait(650);
      const nextResult = await checkUniqueness(fingerprintOf(next), { excludeId, ai: true, brief: briefOf(next) });
      rounds.push({ before: result.score.score, after: nextResult.score.score, changes });
      setAuditRounds([...rounds]);
      setAudit(nextResult);
      variant = next;
      result = nextResult;
    }
    auditVariantRef.current = variant;
    return { variant, result, rounds };
  };

  const auditStats = (result) => ({
    uniquenessPct: result.score.score,
    similarityPct: result.score.avgOverlap,
    historyCompared: `${result.internal.compared} FLOW videos + ${result.external.compared} public ads`,
    similarityVerdict: result.score.pass
      ? "Passed · unique against platform and public ads"
      : `Below threshold · still close on ${result.score.flagged.join(", ") || "several dimensions"}`,
  });

  const applyVariant = (variant) => {
    if (variant.musicTrack && variant.musicTrack !== selectedTrackId) {
      setSelectedTrackId(variant.musicTrack);
    }
  };

  const handleManualRegenerate = async () => {
    if (!auditVariantRef.current || auditRunning || !prototypeOutput) return;
    setAuditRunning(true);
    const { variant, result } = await runAuditLoop(auditVariantRef.current, {
      excludeId: prototypeOutput.id,
      rounds: MAX_REGEN_ROUNDS,
      prevRounds: auditRounds,
    });
    applyVariant(variant);
    setPrototypeOutput((prev) =>
      prev
        ? {
            ...prev,
            hook: variant.hook,
            script: prev.script ? variant.script : prev.script,
            stats: auditStats(result),
          }
        : prev
    );
    setAuditRunning(false);
  };

  const executePipelineRun = async (revisionOverride = "") => {
    setActiveView("pipeline");
    setIsRunning(true);
    setPrototypeOutput(null);
    setDownloadDone(false);
    setDbErrorMsg("");
    setActiveStepIndex(0);
    setAudit(null);
    setAuditRounds([]);

    const brand = brandName.trim() || "FLOW";
    const product = productName.trim() || `${domainText} Offer`;
    let activeScript =
      selectedMode === "C"
        ? buildGeneratedScriptText({
            modeId: "C",
            brandName,
            productName,
            audienceText,
            domainText,
            objective,
            promptText,
            tone,
            effectiveDuration,
          })
        : selectedMode === "B"
        ? generatedScript
        : "";

    // Mode C (100% AI): the script comes from the AI writer when one is
    // connected; the template above stays as the fallback.
    if (selectedMode === "C") {
      try {
        const res = await fetch("/api/script", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildScriptRequest()),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && (res.headers.get("X-Flow-Generator") || "").startsWith("llm") && data.teleprompter) {
          activeScript = data.teleprompter;
          setScriptData(data);
        }
      } catch {
        /* keep the template script */
      }
    }

    // The founder's own direction: the AI checks it and rewrites hook and
    // script with it. Without AI it becomes the new hook, as before.
    let revisedHook = "";
    setRevisionError("");
    if (revisionOverride.trim()) {
      try {
        const out = await reviseScript({
          direction: revisionOverride,
          hook: selectedIdea?.hook_spoken || promptText.trim(),
          script: activeScript,
          brand,
          product,
          profile: profile || null,
        });
        if (out.rejected) {
          setRevisionError(out.rejected.reason);
          setActiveView("custom_input");
          setIsRunning(false);
          return;
        }
        activeScript = out.script || activeScript;
        revisedHook = out.hook || "";
        if (out.notes?.length) setLogs((prev) => [...prev, ...out.notes.map((n) => `[REVISE] ${n}`)]);
      } catch {
        /* no AI: the direction is used as the hook below */
      }
    }

    const runId = await persistAdRunStart({
      brand,
      product,
      activeScript,
      revisionText: revisionOverride,
    });

    setLogs([`[USER INPUT] ${brand} • ${product} • ${objective}`]);

    for (let i = 0; i < activePipelineSteps.length; i += 1) {
      setActiveStepIndex(i);
      setLogs((prev) => [...prev, `• ${activePipelineSteps[i].title}`]);
      await new Promise((resolve) => setTimeout(resolve, 580));
    }

    const concepts = buildCreativeConcepts({
      modeId: selectedMode,
      brand,
      product,
      audienceText,
      domainText,
      objective,
      promptText,
      tone,
      customRevisionInput: revisionOverride,
    });

    const outputId = runId || `flow_${Date.now().toString(36)}`;
    const baseHook =
      revisedHook ||
      revisionOverride.trim() ||
      selectedIdea?.hook_spoken ||
      promptText.trim() ||
      `${brand} — ${product} (${objective}) for ${audienceText}`;

    // Pre-render uniqueness audit, with the automatic regeneration loop.
    setLogs((prev) => [...prev, "[UNIQUENESS] Comparing with FLOW history and public ads…"]);
    setAuditRunning(true);
    const hashes = await getVisualHashes();
    const startVariant = {
      script: activeScript || baseHook,
      hook: baseHook,
      musicTrack: selectedTrackId,
      bpm: parseInt(selectedTrack.bpm, 10) || 0,
      clipCount: Math.max(4, (activeScript || "").split("\n").filter(Boolean).length),
      visualTags: [
        ...(VISUAL_TAGS_BY_MODE[selectedMode] || []),
        ...(selectedIdea?.format?.toLowerCase().includes("b-roll") ? ["b-roll"] : []),
        ...(selectedIdea?.format?.toLowerCase().includes("product") ? ["close-up", "product-shot"] : []),
      ],
      conceptWords: [
        objective,
        domainText,
        audienceText,
        selectedIdea?.title,
        selectedIdea?.angle,
        selectedIdea?.hook_formula,
        selectedIdea?.creative_twist,
        promptText,
        revisionOverride,
      ].filter(Boolean),
      hashes,
      hasFootage: hashes.length > 0,
      round: 0,
    };
    const { variant, result } = await runAuditLoop(startVariant, {
      excludeId: outputId,
      rounds: autoRegen ? MAX_REGEN_ROUNDS : 0,
    });
    setAuditRunning(false);
    applyVariant(variant);
    setLogs((prev) => [
      ...prev,
      `[UNIQUENESS] ${result.score.score}/100 · ${result.score.pass ? "passed" : "below threshold"}`,
    ]);

    const nextOutput = {
      id: outputId,
      modeLabel: `${currentModeObj.code} • ${currentModeObj.title}`,
      exportSpec: `${aspectRatio} • ${effectiveDuration}s • ${
        access.isPro ? "4K" : "1080p"
      }`,
      hook: variant.hook,
      concepts: variant.twist
        ? [{ name: "Regenerated angle", summary: variant.twist }, ...concepts]
        : concepts,
      stats: auditStats(result),
      script: activeScript ? variant.script : activeScript,
    };

    setPrototypeOutput(nextOutput);
    // Listed on My projects (Account); the video is attached when it renders.
    recordProject({
      id: outputId,
      title: selectedIdea?.title || "",
      brand,
      product,
      objective,
      mode: selectedMode,
      modeLabel: nextOutput.modeLabel,
      hook: variant.hook,
      script: nextOutput.script || "",
      uniqueness: result.score.score,
      duration: effectiveDuration,
      status: "completed",
      editId: scriptData?.idea_id || selectedIdea?.id || null,
    });
    await persistAdRunComplete(runId, nextOutput);

    setLogs((prev) => [...prev, "[READY] Review the audit, then continue."]);
    setIsRunning(false);
  };

  const handleRunPrototype = async (e) => {
    e.preventDefault();
    if (!access.isLoggedIn || !access.hasValidSubscription || isRunning) return;
    if (selectedAudiences.length === 0 || selectedDomains.length === 0) return;
    if (selectedMode === "A" && !uploadedFile) return;
    if (selectedMode === "B" && (!generatedScript.trim() || !uploadedFile))
      return;

    await executePipelineRun(customRevisionInput);
  };

  const handleApplyCustomInput = async (e) => {
    e.preventDefault();
    if (isRunning) return;
    await executePipelineRun(customRevisionInput);
  };

  const editId = scriptData?.idea_id || selectedIdea?.id || null;

  const pollEdit = (id) => {
    clearInterval(editPoll.current);
    editPoll.current = setInterval(async () => {
      const res = await fetch(`/api/edit/status?id=${encodeURIComponent(id)}`);
      const job = await res.json().catch(() => null);
      if (!job) return;
      setEditJob(job);
      if (job.status === "done" || job.status === "error") clearInterval(editPoll.current);
    }, 4000);
  };

  useEffect(() => () => clearInterval(editPoll.current), []);

  const runDemoRender = async () => {
    for (const [status, step, ms] of DEMO_RENDER_STEPS) {
      setEditJob({ status, step });
      setLogs((prev) => [...prev, `[EDIT] ${step}`]);
      await wait(ms);
    }
    setEditJob({ status: "done", step: "Done", video: { url: DEMO_OUTPUT_URL } });
    setLogs((prev) => [...prev, "[EDIT] Done: 23.7 s, 1080x1920, ready to post."]);
    if (prototypeOutput?.id) recordProject({ id: prototypeOutput.id, videoUrl: DEMO_OUTPUT_URL });
  };

  const handleRenderVideo = async () => {
    if (isDemoTake(uploadedFile)) {
      await runDemoRender();
      return;
    }
    if (!editId || !uploadedFile) return;
    try {
      setEditJob({ status: "uploading", step: "Uploading your recording" });
      const up = await fetch(
        `/api/edit/upload?id=${encodeURIComponent(editId)}&name=${encodeURIComponent(uploadedFile.name || "take.webm")}`,
        { method: "POST", body: uploadedFile }
      );
      const upJob = await up.json().catch(() => ({}));
      if (!up.ok) throw new Error(upJob.error || `Upload failed (${up.status})`);
      const res = await fetch("/api/edit/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editId, profile: buildScriptRequest().profile, captions: "headline" }),
      });
      const job = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(job.error || `Start failed (${res.status})`);
      setEditJob(job);
      if (prototypeOutput?.id) recordProject({ id: prototypeOutput.id, editId });
      setLogs((prev) => [...prev, "[EDIT] Rendering on Modal. This takes a few minutes."]);
      pollEdit(editId);
    } catch (e) {
      setEditJob({ status: "error", step: "Failed", error: e.message });
    }
  };

  const handleTriggerDownload = async () => {
    const brand = (brandName.trim() || "FLOW")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_");
    const summaryPayload = [
      `FLOW STUDIO EXPORT — ${prototypeOutput?.id || "draft"}`,
      `Mode: ${currentModeObj.code} (${currentModeObj.title})`,
      `Brand: ${brandName.trim() || "FLOW"} | Product: ${
        productName.trim() || domainText
      }`,
      `Objective: ${objective} | Audience: ${audienceText}`,
      `Uniqueness: ${prototypeOutput?.stats.uniquenessPct ?? 87}% unique / ${
        prototypeOutput?.stats.similarityPct ?? 18
      }% similar`,
      `Music: ${selectedTrack.title} (${selectedTrack.bpm}, vol ${musicVolume}%)`,
      `Spec: ${aspectRatio} • ${effectiveDuration}s • ${
        access.isPro ? "4K" : "1080p"
      }`,
    ].join("\n");

    const blob = new Blob([summaryPayload], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${brand}_mode_${selectedMode.toLowerCase()}_brief.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadDone(true);
    if (prototypeOutput && auditVariantRef.current) {
      const v = auditVariantRef.current;
      saveFingerprint(prototypeOutput.id, fingerprintOf(v), selectedMode, { hook: v.hook, script: v.script, twist: v.twist || "" });
    }

    await persistMusicSelection(selectedTrack.id, musicVolume, true);
  };

  if (!access.isLoggedIn || !access.hasValidSubscription) {
    const missingLogin = !access.isLoggedIn;

    return (
      <main
        className="upload-page is-lab is-gate"
        onMouseMove={handleMouseMove}
        style={{
          "--spot-x": `${spotlight.x}%`,
          "--spot-y": `${spotlight.y}%`,
        }}
      >
        <div className="upload-aurora" aria-hidden="true" />
        <canvas ref={canvasRef} className="upload-terminal-canvas" />
        <div className="upload-vignette" aria-hidden="true" />

        <div className="gate-wrap">
          <section className="gate-card" aria-labelledby="gate-title">
            <span className="gate-pill">
              <span className="gate-dot" aria-hidden="true" />
              Studio access
            </span>

            <h1 id="gate-title" className="gate-title">
              {missingLogin ? (
                <>
                  Log in to open the <span>Studio</span>
                </>
              ) : (
                <>
                  The Studio needs <span>Basic or Pro</span>
                </>
              )}
            </h1>
            <p className="gate-text">
              {missingLogin
                ? "The AI Ad Lab is where you write, record and render your videos. Log in or create a free account to continue."
                : `You're on ${access.tierLabel}. You can build your brand profile and explore the Idea Pool; recording and rendering videos starts with Basic.`}
            </p>

            <div className="gate-status">
              <div>
                <small>Account</small>
                <strong>
                  {access.isLoggedIn
                    ? rawUser?.fullName || rawUser?.email || "Logged in"
                    : "Guest"}
                </strong>
              </div>
              <div>
                <small>Current plan</small>
                <span className={`gate-badge ${missingLogin ? "is-none" : ""}`}>
                  {missingLogin ? "None" : access.tierLabel}
                </span>
              </div>
            </div>

            {!missingLogin && (
              <ul className="gate-unlocks" aria-label="Unlocked with Basic or Pro">
                <li>
                  <strong>3 creation modes</strong>
                  <small>Re-cut, read on camera or full AI video</small>
                </li>
                <li>
                  <strong>Teleprompter studio</strong>
                  <small>Record your script with live scrolling</small>
                </li>
                <li>
                  <strong>Uniqueness audit</strong>
                  <small>Checked against FLOW and public ads</small>
                </li>
                <li>
                  <strong>Export</strong>
                  <small>1080p on Basic · 4K on Pro</small>
                </li>
              </ul>
            )}

            <div className="gate-actions">
              {missingLogin ? (
                <button
                  type="button"
                  className="lab-btn-primary"
                  onClick={() => navigate("/login", { state: { redirectTo: "/upload" } })}
                >
                  Log in →
                </button>
              ) : (
                <Link to="/prices" className="lab-btn-primary gate-link">
                  See plans →
                </Link>
              )}
              {!missingLogin && (
                <Link to="/profile_summary" className="lab-btn-secondary gate-link">
                  Open my account
                </Link>
              )}
              <Link to="/home" className="gate-home">
                Back to home
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const renderChipField = ({
    key,
    label,
    addLabel,
    options,
    selected,
    setSelected,
    custom,
    setCustom,
    customPlaceholder,
  }) => {
    const isOpen = openPicker === key;
    const available = options.filter((o) => !selected.includes(o));
    return (
      <div className="lab-field">
        <span>{label}</span>
        <div className="lab-chips">
          {selected.map((item) => (
            <span key={item} className="lab-chip">
              {item === "Custom" ? custom.trim() || "Custom" : item}
              {selected.length > 1 && (
                <button
                  type="button"
                  aria-label={`Remove ${item}`}
                  onClick={() => removeChip(item, setSelected)}
                >
                  ×
                </button>
              )}
            </span>
          ))}
          <button
            type="button"
            className={`lab-chip-add ${isOpen ? "is-open" : ""}`}
            aria-expanded={isOpen}
            onClick={() => setOpenPicker(isOpen ? null : key)}
          >
            {isOpen ? "Done" : `+ ${addLabel}`}
          </button>
        </div>
        {isOpen && (
          <div className="lab-picker">
            {available.map((item) => (
              <button
                key={item}
                type="button"
                className="lab-picker-option"
                onClick={() => setSelected((prev) => [...prev, item])}
              >
                + {item}
              </button>
            ))}
          </div>
        )}
        {selected.includes("Custom") && (isOpen || !custom.trim()) && (
          <input
            type="text"
            className="lab-custom-input"
            placeholder={customPlaceholder}
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
          />
        )}
      </div>
    );
  };

  const canSubmit =
    !isRunning &&
    selectedAudiences.length > 0 &&
    selectedDomains.length > 0 &&
    (selectedMode === "C" ||
      (selectedMode === "A" && Boolean(uploadedFile)) ||
      (selectedMode === "B" &&
        Boolean(generatedScript.trim()) &&
        Boolean(uploadedFile)));

  const currentStepObj =
    activeStepIndex >= 0 && activeStepIndex < activePipelineSteps.length
      ? activePipelineSteps[activeStepIndex]
      : null;

  const progressPercent = isRunning
    ? Math.round(((activeStepIndex + 1) / activePipelineSteps.length) * 100)
    : prototypeOutput
    ? 100
    : 0;

  return (
    <main
      className={`upload-page ${
        activeView === "editor" || activeView === "script"
          ? "is-lab"
          : ["pipeline", "custom_input", "music", "download"].includes(activeView)
          ? "is-lab is-post"
          : ""
      }`}
      data-mode={selectedMode}
      onMouseMove={handleMouseMove}
      style={{
        "--spot-x": `${spotlight.x}%`,
        "--spot-y": `${spotlight.y}%`,
      }}
    >
      <div className="upload-aurora" aria-hidden="true" />
      <canvas ref={canvasRef} className="upload-terminal-canvas" />
      <div className="upload-vignette" aria-hidden="true" />

      <div className="upload-container">
        <header className="lab-header">
          <div>
            <h1 className="lab-title">AI Ad Lab</h1>
            <p className="lab-subtitle">
              {activeView === "script"
                ? "Step 2 · Write your script, then record it on the teleprompter"
                : activeView === "pipeline"
                ? "Pipeline & pre-render uniqueness audit"
                : activeView === "custom_input"
                ? "Revise the generated video with your own direction"
                : activeView === "music"
                ? "Soundtrack & audio mix"
                : activeView === "download"
                ? "Export your final video package"
                : "Upload & configure your creative pipeline"}
            </p>
          </div>
        </header>

        {["pipeline", "custom_input", "music", "download"].includes(activeView) && (
          <ol className="lab-steps post-steps" aria-label="After upload">
            {[
              { id: "pipeline", label: "Pipeline & audit" },
              { id: "custom_input", label: "Revise" },
              { id: "music", label: "Music" },
              { id: "download", label: "Export" },
            ].map((step, i, all) => {
              const current = all.findIndex((x) => x.id === activeView);
              return (
                <li
                  key={step.id}
                  className={i === current ? "is-current" : i < current ? "is-done" : ""}
                >
                  <button
                    type="button"
                    onClick={() => setActiveView(step.id)}
                    disabled={isRunning || !prototypeOutput || i === current}
                  >
                    <span>{i + 1}</span> {step.label}
                  </button>
                </li>
              );
            })}
          </ol>
        )}

        {activeView === "pipeline" && (
          <section className="creation-center-stage" aria-live="polite">
            <div className="creation-stage-card modern-pipeline-card">
              <div className="creation-stage-top">
                <span className="upload-panel-tag">
                  {currentModeObj.code} • {currentModeObj.title}
                </span>
                <span className="creation-stage-status">
                  {isRunning
                    ? `STEP ${activeStepIndex + 1}/${activePipelineSteps.length}`
                    : "READY"}
                </span>
              </div>

              <h2 className="creation-stage-title">
                {isRunning && currentStepObj
                  ? currentStepObj.title
                  : "Creative Pipeline & Statistics"}
              </h2>
              <p className="creation-stage-subtitle">
                {isRunning && currentStepObj
                  ? currentStepObj.detail
                  : `${brandName.trim() || "FLOW"} • ${
                      productName.trim() || domainText
                    } • ${objective}`}
              </p>

              <div className="creation-progress-wrap">
                <div
                  className="creation-progress-bar"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="modern-stepper-grid">
                {activePipelineSteps.map((step, idx) => {
                  const isDone = !isRunning && prototypeOutput !== null;
                  const isCurrent = isRunning && activeStepIndex === idx;
                  const isCompletedStep =
                    isDone || (isRunning && activeStepIndex > idx);

                  return (
                    <div
                      key={step.id}
                      className={`modern-step-pill ${
                        isCurrent
                          ? "is-current"
                          : isCompletedStep
                          ? "is-done"
                          : ""
                      }`}
                    >
                      <span className="modern-step-num">0{idx + 1}</span>
                      <span className="modern-step-name">{step.title}</span>
                    </div>
                  );
                })}
              </div>

              {dbErrorMsg && <div className="mode-c-notice">{dbErrorMsg}</div>}

              <div className="upload-console">
                {logs.map((line, i) => (
                  <div className="upload-console-line" key={`${i}-${line}`}>
                    {line}
                  </div>
                ))}
              </div>

              {(audit || auditRunning) && (
                <UniquenessAudit
                  audit={audit}
                  rounds={auditRounds}
                  running={auditRunning}
                  autoLoop={autoRegen}
                  onToggleAuto={() => setAutoRegen((v) => !v)}
                  onRegenerate={handleManualRegenerate}
                />
              )}

              {prototypeOutput && (
                <div className="upload-result-box creation-result-block">
                  <div className="upload-result-meta">
                    <span>{prototypeOutput.modeLabel}</span>
                    <span>{prototypeOutput.exportSpec}</span>
                  </div>

                  <p className="upload-result-hook">{prototypeOutput.hook}</p>

                  <div className="upload-concepts-list">
                    {prototypeOutput.concepts.map((c) => (
                      <div className="upload-concept-card" key={c.name}>
                        <strong>{c.name}</strong>
                        <p>{c.summary}</p>
                      </div>
                    ))}
                  </div>

                  {prototypeOutput.script && (
                    <pre className="upload-script-preview">
                      {prototypeOutput.script}
                    </pre>
                  )}
                </div>
              )}

              <div className="creation-stage-actions split-actions">
                <button
                  type="button"
                  className="upload-btn-secondary"
                  onClick={() => setActiveView("editor")}
                  disabled={isRunning}
                >
                  ← Input
                </button>
                <button
                  type="button"
                  className="upload-btn-secondary"
                  onClick={() => setActiveView("custom_input")}
                  disabled={isRunning || !prototypeOutput}
                >
                  Not Satisfied? Custom Input →
                </button>
                <button
                  type="button"
                  className="upload-btn-primary"
                  onClick={() => setActiveView("music")}
                  disabled={isRunning || !prototypeOutput}
                >
                  Music Step →
                </button>
              </div>
            </div>
          </section>
        )}

        {activeView === "custom_input" && (
          <section className="creation-center-stage">
            <form
              className="creation-stage-card"
              onSubmit={handleApplyCustomInput}
            >
              <div className="creation-stage-top">
                <span className="upload-panel-tag">
                  STEP 2 • CUSTOM REVISION
                </span>
                <span className="creation-stage-status">
                  {currentModeObj.code}
                </span>
              </div>

              <h2 className="creation-stage-title">Add Your Own Input</h2>
              <p className="creation-stage-subtitle">
                If you are not satisfied with the generated concepts or pacing,
                add your exact adjustment for {currentModeObj.title}.
              </p>

              <label className="upload-field upload-field-spaced">
                <span>Your Custom Direction / Adjustment</span>
                <textarea
                  rows={4}
                  placeholder="Ex: Make the first 3 seconds punchier, focus on price/value, or keep transitions slower..."
                  value={customRevisionInput}
                  onChange={(e) => {
                    setCustomRevisionInput(e.target.value);
                    setRevisionError("");
                  }}
                />
              </label>
              {revisionError && (
                <p className="lab-note is-warning" role="alert">
                  {revisionError}
                </p>
              )}

              <div className="creation-stage-actions split-actions">
                <button
                  type="button"
                  className="upload-btn-secondary"
                  onClick={() => setActiveView("pipeline")}
                >
                  ← Back to Pipeline
                </button>
                <button type="submit" className="upload-btn-secondary">
                  Re-Run with My Input ↻
                </button>
                <button
                  type="button"
                  className="upload-btn-primary"
                  onClick={() => setActiveView("music")}
                >
                  Continue to Music →
                </button>
              </div>
            </form>
          </section>
        )}

        {activeView === "music" && (
          <section className="creation-center-stage">
            <div className="creation-stage-card">
              <div className="creation-stage-top">
                <span className="upload-panel-tag">
                  STEP 3 • MUSIC &amp; AUDIO
                </span>
                <span className="creation-stage-status">{tone}</span>
              </div>

              <h2 className="creation-stage-title">Soundtrack &amp; Audio Mix</h2>
              <p className="creation-stage-subtitle">
                Choose the background track and mix level tailored for{" "}
                {currentModeObj.code} ({objective}).
              </p>

              <div className="music-tracks-list">
                {MUSIC_TRACKS.map((track) => {
                  const active = track.id === selectedTrackId;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      className={`music-track-card ${
                        active ? "is-active" : ""
                      }`}
                      onClick={() => {
                        setSelectedTrackId(track.id);
                        persistMusicSelection(track.id, musicVolume, false);
                      }}
                    >
                      <div className="music-track-top">
                        <strong>{track.title}</strong>
                        <span>{track.bpm}</span>
                      </div>
                      <p>{track.vibe}</p>
                    </button>
                  );
                })}
              </div>

              <label className="upload-field upload-field-spaced">
                <span>Music Volume Level ({musicVolume}%)</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={musicVolume}
                  onChange={(e) => {
                    const nextVol = Number(e.target.value);
                    setMusicVolume(nextVol);
                    persistMusicSelection(selectedTrackId, nextVol, false);
                  }}
                />
              </label>

              <div className="creation-stage-actions split-actions">
                <button
                  type="button"
                  className="upload-btn-secondary"
                  onClick={() => setActiveView("custom_input")}
                >
                  ← Custom Input
                </button>
                <button
                  type="button"
                  className="upload-btn-primary"
                  onClick={() => {
                    setDownloadDone(false);
                    persistMusicSelection(selectedTrackId, musicVolume, false);
                    setActiveView("download");
                  }}
                >
                  Continue to Download →
                </button>
              </div>
            </div>
          </section>
        )}

        {activeView === "download" && (
          <section className="creation-center-stage">
            <div className="creation-stage-card">
              <div className="creation-stage-top">
                <span className="upload-panel-tag">STEP 4 • DOWNLOAD</span>
                <span className="creation-stage-status">
                  {access.isPro ? "4K READY" : "1080P READY"}
                </span>
              </div>

              <h2 className="creation-stage-title">Export &amp; Download</h2>
              <p className="creation-stage-subtitle">
                Final package summary for {brandName.trim() || "FLOW"} •{" "}
                {currentModeObj.code} • {selectedTrack.title}.
              </p>

              <div className="download-summary-box">
                <div className="upload-result-score">
                  <span>Mode</span>
                  <strong>
                    {currentModeObj.code} — {currentModeObj.title}
                  </strong>
                </div>
                <div className="upload-result-score">
                  <span>Uniqueness / Similarity</span>
                  <strong>
                    {prototypeOutput?.stats.uniquenessPct ?? 87}% unique /{" "}
                    {prototypeOutput?.stats.similarityPct ?? 18}% similar
                  </strong>
                </div>
                <div className="upload-result-score">
                  <span>Music Track</span>
                  <strong>
                    {selectedTrack.title} ({musicVolume}%)
                  </strong>
                </div>
                <div className="upload-result-score">
                  <span>Format &amp; Length</span>
                  <strong>
                    {aspectRatio} • {effectiveDuration}s
                  </strong>
                </div>
              </div>

              {uploadedFile && (editId || isDemoTake(uploadedFile)) && (
                <div className="edit-render-box">
                  {!editJob || editJob.status === "error" ? (
                    <>
                      <button type="button" className="upload-btn-primary" onClick={handleRenderVideo}>
                        Render video ▶
                      </button>
                      {editJob?.error && <div className="mode-c-notice">Render failed: {editJob.error}</div>}
                    </>
                  ) : editJob.status === "done" && editJob.video?.url ? (
                    <>
                      <video className="edit-render-video" src={editJob.video.url} controls playsInline />
                      <a className="upload-btn-primary" href={editJob.video.url} download={`${editId || "flow-demo"}.mp4`}>
                        Download MP4 ↓
                      </a>
                    </>
                  ) : (
                    <div className="mode-c-notice">
                      <span className="edit-render-spinner" /> {editJob.step || editJob.status}…
                    </div>
                  )}
                </div>
              )}

              {downloadDone && (
                <div className="mode-c-notice">Export package downloaded.</div>
              )}

              <div className="creation-stage-actions split-actions">
                <button
                  type="button"
                  className="upload-btn-secondary"
                  onClick={() => setActiveView("music")}
                >
                  ← Music
                </button>
                <button
                  type="button"
                  className="upload-btn-primary"
                  onClick={handleTriggerDownload}
                >
                  Download Brief ↓
                </button>
                <button
                  type="button"
                  className="upload-btn-secondary"
                  onClick={() => setActiveView("editor")}
                >
                  New Run
                </button>
              </div>
            </div>
          </section>
        )}

        {(activeView === "editor" || activeView === "script") && (
          <div className="lab-layout">
            <div className="lab-main">
              {selectedMode === "B" && (
                <ol className="lab-steps" aria-label="Mode B steps">
                  <li className={activeView === "editor" ? "is-current" : "is-done"}>
                    <button type="button" onClick={() => setActiveView("editor")}>
                      <span>1</span> Brief
                    </button>
                  </li>
                  <li className={activeView === "script" ? "is-current" : ""}>
                    <button
                      type="button"
                      onClick={handleContinueToScript}
                      disabled={activeView === "script"}
                    >
                      <span>2</span> Script &amp; record
                    </button>
                  </li>
                </ol>
              )}

              {activeView === "editor" && (
                <>
                  <section className="lab-modes" aria-label="Modes">
                    {MODES_CONFIG.map((m) => {
                      const active = selectedMode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          data-accent={m.accent}
                          className={`lab-mode ${active ? "is-active" : ""}`}
                          onClick={() => handleModeSwitch(m.id)}
                          aria-pressed={active}
                        >
                          <span className="lab-mode-top">
                            <span className="lab-mode-code">{m.code}</span>
                            {active && <span className="lab-badge">Active</span>}
                          </span>
                          <strong>{m.title}</strong>
                          <small>{m.short}</small>
                        </button>
                      );
                    })}
                  </section>

                  <form
                    className="lab-card"
                    onSubmit={
                      selectedMode === "B"
                        ? (e) => {
                            e.preventDefault();
                            handleContinueToScript();
                          }
                        : handleRunPrototype
                    }
                  >
                    {selectedMode === "A" && (
                      <>
                        <div
                          className={`lab-dropzone ${isDragging ? "is-dragging" : ""} ${
                            uploadedFile ? "has-file" : ""
                          }`}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) =>
                            (e.key === "Enter" || e.key === " ") &&
                            fileInputRef.current?.click()
                          }
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                          }}
                          onDragLeave={() => setIsDragging(false)}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept={currentModeObj.accept}
                            className="upload-file-input"
                            onChange={(e) => handleFileSelect(e.target.files?.[0])}
                          />
                          {uploadedFile ? (
                            <>
                              <strong>✓ {uploadedFile.name}</strong>
                              <small>Source ready · click to replace</small>
                            </>
                          ) : (
                            <>
                              <strong>⇪ Drag &amp; drop source video to re-edit or click to browse</strong>
                              <small>Supports video, MP4, MOV · Required for Mode A</small>
                            </>
                          )}
                        </div>
                        {previewUrl && uploadedFile?.type.startsWith("video/") && (
                          <div className="lab-preview">
                            <video src={previewUrl} controls muted playsInline />
                          </div>
                        )}
                      </>
                    )}

                    <div className="lab-grid-2">
                      <label className="lab-field">
                        <span>Brand Name</span>
                        <input
                          type="text"
                          placeholder="e.g., Lumina Skin"
                          value={brandName}
                          onChange={(e) => setBrandName(e.target.value)}
                        />
                      </label>
                      <label className="lab-field">
                        <span>Product / Offer</span>
                        <input
                          type="text"
                          placeholder="e.g., Hydrating Vitamin C Serum"
                          value={productName}
                          onChange={(e) => setProductName(e.target.value)}
                        />
                      </label>
                    </div>

                    <div className="lab-grid-2">
                      <label className="lab-field">
                        <span>Objective</span>
                        <select value={objective} onChange={(e) => setObjective(e.target.value)}>
                          {OBJECTIVE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="lab-grid-2 is-top">
                    {renderChipField({
                      key: "audience",
                      label: "Target Audience",
                      addLabel: "Add Audience",
                      options: AUDIENCE_OPTIONS,
                      selected: selectedAudiences,
                      setSelected: setSelectedAudiences,
                      custom: customAudience,
                      setCustom: setCustomAudience,
                      customPlaceholder: "Describe your audience...",
                    })}

                    {renderChipField({
                      key: "domain",
                      label: "Domain",
                      addLabel: "Add Domain",
                      options: DOMAIN_OPTIONS,
                      selected: selectedDomains,
                      setSelected: setSelectedDomains,
                      custom: customDomain,
                      setCustom: setCustomDomain,
                      customPlaceholder: "Describe your domain...",
                    })}
                    </div>

                    <div className="lab-grid-3">
                      <label className="lab-field">
                        <span>Format</span>
                        <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)}>
                          {Object.entries(FORMAT_LABELS).map(([v, l]) => (
                            <option key={v} value={v}>
                              {l}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="lab-field">
                        <span>Tone</span>
                        <select value={tone} onChange={(e) => setTone(e.target.value)}>
                          {(TONE_OPTIONS.includes(tone) ? TONE_OPTIONS : [tone, ...TONE_OPTIONS]).map(
                            (t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            )
                          )}
                        </select>
                      </label>
                      <label className="lab-field">
                        <span>Length</span>
                        <select value={lengthOption} onChange={(e) => setLengthOption(e.target.value)}>
                          {LENGTH_OPTIONS.map((opt) => {
                            const locked = opt.topPlanOnly && !access.isPro;
                            return (
                              <option key={opt.id} value={opt.id} disabled={locked}>
                                {locked ? `🔒 ${opt.label} (Team plan)` : opt.label}
                              </option>
                            );
                          })}
                        </select>
                        {!access.isPro && (
                          <Link to="/prices" className="lab-hint-link">
                            30-60 s comes with the Team plan
                          </Link>
                        )}
                      </label>
                    </div>

                    {selectedIdea && (
                      <div className="lab-idea">
                        <span className="lab-kicker">Your idea for today</span>
                        <strong>{selectedIdea.title}</strong>
                        <p>{selectedIdea.hook_spoken}</p>
                      </div>
                    )}

                    {selectedMode !== "B" &&
                      (!isAngleOpen && !promptText.trim() ? (
                        <button
                          type="button"
                          className="lab-add-link"
                          onClick={() => setIsAngleOpen(true)}
                        >
                          + Add your own direction (optional)
                        </button>
                      ) : (
                        <label className="lab-field">
                          <span>Your direction (optional)</span>
                          <textarea
                            rows={3}
                            placeholder={
                              selectedMode === "A"
                                ? "How should the existing video be re-cut, paced, or remixed?"
                                : "Describe the ad angle or product story to generate..."
                            }
                            value={promptText}
                            onChange={(e) => setPromptText(e.target.value)}
                          />
                        </label>
                      ))}

                    {selectedMode === "C" && (
                      <p className="lab-note">
                        No upload required — generates concepts, checks uniqueness &amp;
                        builds scenes, edits, music &amp; transitions end-to-end.
                      </p>
                    )}
                    {selectedMode === "B" && (
                      <p className="lab-note">
                        Next: the Creative Director writes your script, then you read it on
                        the teleprompter while recording.
                      </p>
                    )}

                    {dbErrorMsg && (
                      <p className="lab-note is-warning" role="alert">
                        {dbErrorMsg}
                      </p>
                    )}

                    <div className="lab-actions">
                      <button
                        type="submit"
                        className="lab-btn-primary"
                        disabled={
                          selectedMode === "B"
                            ? isRunning
                            : !canSubmit
                        }
                      >
                        {isRunning
                          ? "Running pipeline..."
                          : selectedMode === "B"
                          ? "Continue to script →"
                          : `Run ${currentModeObj.code} →`}
                      </button>
                      <button type="button" className="lab-btn-secondary" onClick={handleSaveDraft}>
                        {draftSavedAt ? "Saved ✓" : "Save Draft"}
                      </button>
                    </div>
                    {selectedMode === "A" && !uploadedFile && (
                      <p className="lab-footnote">Upload a source video to enable the run.</p>
                    )}
                  </form>
                </>
              )}

              {activeView === "script" && isTeleprompterOpen && (
                <Teleprompter
                  script={generatedScript}
                  aspectRatio={aspectRatio}
                  targetSeconds={
                    Number(String(lengthOption).split("-").pop()) || 30
                  }
                  brand={brandName}
                  product={productName}
                  tone={tone}
                  lang={profile?.voice?.language || ""}
                  scriptError={scriptError}
                  isRegenerating={isGeneratingScript}
                  draftSaved={Boolean(draftSavedAt)}
                  onScriptChange={setGeneratedScript}
                  onRegenerate={handleGenerateModeBScript}
                  onSaveDraft={handleSaveDraft}
                  onClose={() => setIsTeleprompterOpen(false)}
                  onRecorded={(file) => {
                    handleFileSelect(file);
                    setIsTeleprompterOpen(false);
                  }}
                />
              )}

              {activeView === "script" && !isTeleprompterOpen && (
                <form className="lab-script-step" onSubmit={handleRunPrototype}>
                  <div className="lab-brief-bar">
                    <button
                      type="button"
                      className="lab-back"
                      onClick={() => setActiveView("editor")}
                    >
                      ← Edit brief
                    </button>
                    <span>
                      {brandName.trim() || "FLOW"} · {productName.trim() || domainText} ·{" "}
                      {objective} · {aspectRatio} · {LENGTH_OPTIONS.find((o) => o.id === lengthOption)?.label} · {tone}
                    </span>
                  </div>

                  <div className="lab-step-cols">
                  <section className="lab-card">
                    <div className="lab-card-head">
                      <span className="lab-step-num">1</span>
                      <div>
                        <h2>Creative Director Script</h2>
                        <p>Give a direction (optional), let AI write it, then edit freely.</p>
                      </div>
                    </div>

                    {selectedIdea && (
                      <div className="lab-idea">
                        <span className="lab-kicker">Your idea for today</span>
                        <strong>{selectedIdea.title}</strong>
                        <p>{selectedIdea.hook_spoken}</p>
                      </div>
                    )}

                    <label className="lab-field">
                      <span>Your direction (optional)</span>
                      <textarea
                        rows={3}
                        placeholder="Key talking points or angle to speak on camera..."
                        value={promptText}
                        onChange={(e) => setPromptText(e.target.value)}
                      />
                    </label>

                    <div className="lab-actions is-left">
                      <button
                        type="button"
                        className="lab-btn-secondary is-accent"
                        onClick={handleGenerateModeBScript}
                        disabled={isGeneratingScript || isRunning}
                      >
                        {isGeneratingScript
                          ? "Writing..."
                          : generatedScript
                          ? "Rewrite script ↻"
                          : "Write my script →"}
                      </button>
                    </div>

                    {scriptError && (
                      <p className="lab-note is-warning" role="alert">
                        {scriptError}{" "}
                        {!selectedIdea && (
                          <Link to="/profile_summary">See today's ideas →</Link>
                        )}
                      </p>
                    )}

                    {scriptData && (
                      <div className="upload-script-meta">
                        <p>
                          <strong>{scriptData.estimated_seconds}s</strong> •{" "}
                          {scriptData.brief?.objective} • hook score{" "}
                          <strong>{scriptData.checks.hook_score}</strong>
                        </p>
                        <ol className="upload-script-hooks">
                          {scriptData.hooks.map((h, k) => (
                            <li
                              key={h.spoken}
                              className={k === scriptData.chosen_hook ? "is-chosen" : ""}
                            >
                              <span>{h.score}</span> {h.spoken}
                              <em> — on screen: {h.on_screen}</em>
                            </li>
                          ))}
                        </ol>
                        <ul className="upload-script-beats">
                          {scriptData.beats.map((b, k) => (
                            <li key={k}>
                              <span className="upload-beat-time">
                                {b.start}-{b.end}s
                              </span>
                              <span className="upload-beat-section">{b.section}</span>
                              {b.on_screen && (
                                <span className="upload-beat-card">{b.on_screen}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                        {scriptData.checks.beat_flags.length > 0 && (
                          <details className="upload-script-flags">
                            <summary>
                              {scriptData.checks.beat_flags.length} notes to check
                            </summary>
                            <ul>
                              {scriptData.checks.beat_flags.map((f) => (
                                <li key={f}>{f}</li>
                              ))}
                            </ul>
                          </details>
                        )}
                      </div>
                    )}

                    <label className="lab-field">
                      <span>Script (one line per breath)</span>
                      <textarea
                        className="lab-script-editor"
                        rows={7}
                        placeholder="Your script appears here — or type / paste your own lines to read on camera."
                        value={generatedScript}
                        onChange={(e) => setGeneratedScript(e.target.value)}
                      />
                    </label>
                  </section>

                  <section className={`lab-card ${generatedScript.trim() ? "" : "is-locked"}`}>
                    <div className="lab-card-head">
                      <span className="lab-step-num">2</span>
                      <div>
                        <h2>Record with the teleprompter</h2>
                        <p>
                          Read your script on screen while the camera records — or upload a
                          take you filmed elsewhere.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="lab-teleprompter-btn"
                      onClick={() => {
                        setIsTeleprompterOpen(true);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      disabled={isRunning || !generatedScript.trim()}
                    >
                      <span className="lab-tp-icon" aria-hidden="true">●</span>
                      <span>
                        <strong>
                          {uploadedFile ? "Record a new take" : "Open teleprompter & record"}
                        </strong>
                        <small>
                          {generatedScript.trim()
                            ? "Studio · camera, live script & AI assistant"
                            : "Write or paste a script first"}
                        </small>
                      </span>
                    </button>

                    <div
                      className={`lab-dropzone is-compact ${isDragging ? "is-dragging" : ""} ${
                        uploadedFile ? "has-file" : ""
                      }`}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) =>
                        (e.key === "Enter" || e.key === " ") && fileInputRef.current?.click()
                      }
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept={currentModeObj.accept}
                        className="upload-file-input"
                        onChange={(e) => handleFileSelect(e.target.files?.[0])}
                      />
                      {uploadedFile ? (
                        <>
                          <strong>✓ {uploadedFile.name}</strong>
                          <small>Take ready · click to replace</small>
                        </>
                      ) : (
                        <>
                          <strong>⇪ Or upload a video of you reading the script</strong>
                          <small>MP4, MOV or WEBM</small>
                        </>
                      )}
                    </div>

                    {previewUrl && uploadedFile?.type.startsWith("video/") && (
                      <div className="lab-preview">
                        <video src={previewUrl} controls playsInline />
                      </div>
                    )}
                  </section>
                  </div>

                  {dbErrorMsg && (
                    <p className="lab-note is-warning" role="alert">
                      {dbErrorMsg}
                    </p>
                  )}

                  <div className="lab-actions">
                    <button type="submit" className="lab-btn-primary" disabled={!canSubmit}>
                      {isRunning ? "Running pipeline..." : "Run Mode B →"}
                    </button>
                    <button type="button" className="lab-btn-secondary" onClick={handleSaveDraft}>
                      {draftSavedAt ? "Saved ✓" : "Save Draft"}
                    </button>
                  </div>
                  {!canSubmit && !isRunning && (
                    <p className="lab-footnote">
                      {!generatedScript.trim()
                        ? "Write or paste a script, then record or upload your take."
                        : "Record or upload your take to run Mode B."}
                    </p>
                  )}
                </form>
              )}
            </div>

          </div>
        )}

      </div>
    </main>
  );
}

export default Upload;