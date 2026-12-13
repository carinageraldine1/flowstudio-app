import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { validateAnswers, interpretProfile } from "../lib/ai";
import "./UserProfile.css";
import {
  CODE_LINES,
  STEPS,
  QUESTIONS,
  INITIAL_ANSWERS,
  capitalizeFirstLetter,
  getLocalFormatError,
  checkAnswer,
  pickKnownAnswers,
  buildProfile,
  legacyBrief,
  legacyColumns,
} from "./discoveryQuiz";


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
    const raw = localStorage.getItem("flow_discovery_answers");
    if (!raw) return INITIAL_ANSWERS;
    return pickKnownAnswers(JSON.parse(raw));
  } catch {
    return INITIAL_ANSWERS;
  }
}

function hasCompletedIntro() {
  try {
    return localStorage.getItem("flow_intro_completed") === "true";
  } catch {
    return false;
  }
}

function resolveUserName(user) {
  const raw =
    user?.fullName?.trim() ||
    user?.name?.trim() ||
    user?.username?.trim() ||
    (user?.email ? user.email.split("@")[0] : "");
  return capitalizeFirstLetter(raw) || "User";
}

function UserProfile({ initialView = "questionnaire" }) {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const inputRef = useRef(null);

  const [user, setUser] = useState(() => getStoredUser());
  const [answers, setAnswers] = useState(() => getStoredBrief());
  const [flaggedKeys, setFlaggedKeys] = useState({});

  const [stage, setStage] = useState(() => {
    if (initialView === "review") return "done";
    return hasCompletedIntro() ? "questions" : "greeting";
  });
  const [qIndex, setQIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [checkingLabel, setCheckingLabel] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [profileAnimKey, setProfileAnimKey] = useState(0);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 12 });

  const userName = resolveUserName(user);
  const currentQuestion = QUESTIONS[qIndex];
  const currentValue = capitalizeFirstLetter(
    answers[currentQuestion?.key] || ""
  );
  const maxChars = currentQuestion?.maxLength || 280;

  useEffect(() => {
    if (initialView === "review") {
      setStage("done");
    } else {
      setStage(hasCompletedIntro() ? "questions" : "greeting");
    }
    setErrorMsg("");
    setVisible(true);
  }, [initialView]);

  useEffect(() => {
    const syncAuth = () => setUser(getStoredUser());
    window.addEventListener("storage", syncAuth);
    window.addEventListener("flow-auth-change", syncAuth);
    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("flow-auth-change", syncAuth);
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadProfileFromSupabase() {
      if (!supabase) return;

      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser || !active) return;

      const { data, error } = await supabase
        .from("brand_profiles")
        .select("id, answers_json")
        .eq("user_id", authUser.id)
        .maybeSingle();

      if (error || !data || !active) return;

      const saved = data.answers_json?.discovery;
      if (!saved || typeof saved !== "object") return;

      const hydratedAnswers = pickKnownAnswers(saved);
      setAnswers(hydratedAnswers);
      localStorage.setItem(
        "flow_discovery_answers",
        JSON.stringify(hydratedAnswers)
      );
    }

    loadProfileFromSupabase();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (stage !== "greeting" && stage !== "welcome" && stage !== "explain") {
      return;
    }

    const visibleDuration = stage === "explain" ? 4200 : 2200;
    const totalDuration = visibleDuration + 450;

    setVisible(true);
    const fadeOutTimer = setTimeout(() => {
      setVisible(false);
    }, visibleDuration);

    const nextStageTimer = setTimeout(() => {
      if (stage === "greeting") setStage("welcome");
      else if (stage === "welcome") setStage("explain");
      else if (stage === "explain") {
        setStage("questions");
        setQIndex(0);
      }
      setVisible(true);
    }, totalDuration);

    return () => {
      clearTimeout(fadeOutTimer);
      clearTimeout(nextStageTimer);
    };
  }, [stage]);

  useEffect(() => {
    if (stage !== "generating") return;

    const timer = setTimeout(() => {
      setProfileAnimKey((prev) => prev + 1);
      setStage("done");
      setVisible(true);
    }, 1350);

    return () => clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    if (stage === "questions" && visible) {
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [stage, qIndex, visible]);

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

  const answeredCount = useMemo(
    () =>
      Object.values(answers).filter((v) => String(v || "").trim().length > 0)
        .length,
    [answers]
  );

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y });
  };

  const saveAnswers = (next) => {
    const clean = pickKnownAnswers(next);
    localStorage.setItem("flow_discovery_answers", JSON.stringify(clean));
    // Old keys, still read by ProfileSummary and Upload.
    localStorage.setItem("flow_user_brief", JSON.stringify(legacyBrief(clean)));
    localStorage.setItem("flow_profile", JSON.stringify(buildProfile(clean)));
  };

  const setAnswerValue = (key, value) => {
    setErrorMsg("");
    setFlaggedKeys((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
    setAnswers((prev) => {
      const next = { ...prev, [key]: value };
      saveAnswers(next);
      return next;
    });
  };

  const handleAnswerChange = (val) => {
    const formatted =
      currentQuestion.type === "url"
        ? String(val).trim().slice(0, maxChars)
        : capitalizeFirstLetter(val).slice(0, maxChars);
    setAnswerValue(currentQuestion.key, formatted);
  };

  const toggleMultiSuggestion = (item) => {
    const parts = currentValue
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = parts.some((p) => p.toLowerCase() === item.toLowerCase());
    const next = exists
      ? parts.filter((p) => p.toLowerCase() !== item.toLowerCase())
      : [...parts, item];
    setAnswerValue(currentQuestion.key, next.join(", ").slice(0, maxChars));
  };

  const handleFilesAdded = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const chunks = [];
    const skipped = [];
    for (const file of files) {
      if (/\.(txt|md|csv)$/i.test(file.name) || file.type.startsWith("text/")) {
        const text = await file.text();
        chunks.push(`--- ${file.name} ---\n${text.trim()}`);
      } else {
        skipped.push(file.name);
      }
    }
    if (chunks.length) {
      const joined = [currentValue.trim(), ...chunks].filter(Boolean).join("\n\n");
      setAnswerValue(currentQuestion.key, joined.slice(0, maxChars));
    }
    if (skipped.length) {
      setErrorMsg(
        `For now we can read only .txt, .md or .csv. Copy the text from: ${skipped.join(", ")}`
      );
    }
  };

  const transitionToQuestion = (nextIndex) => {
    setErrorMsg("");
    setVisible(false);
    setTimeout(() => {
      setQIndex(nextIndex);
      setVisible(true);
    }, 220);
  };

  const verifyQuestion = (q, rawValue) => {
    const value = String(rawValue || "").trim();
    const formatErr = getLocalFormatError(q, value);
    if (formatErr) return formatErr;
    const verdict = checkAnswer(q, value);
    return verdict.ok ? "" : verdict.reason;
  };

  // Local checks first (instant), then the AI check: no explicit language,
  // no gibberish, and an answer that actually answers the question.
  const verifyCurrentQuestion = async () => {
    let err = verifyQuestion(currentQuestion, currentValue);
    if (!err && currentValue.trim() && currentQuestion.type !== "choice" && currentQuestion.type !== "url") {
      setIsChecking(true);
      setCheckingLabel("Checking your answer…");
      const verdicts = await validateAnswers([currentQuestion], { [currentQuestion.key]: currentValue });
      setIsChecking(false);
      setCheckingLabel("");
      const v = verdicts[currentQuestion.key];
      if (v && !v.ok) err = v.reason;
    }
    if (err) {
      setFlaggedKeys((prev) => ({ ...prev, [currentQuestion.key]: err }));
      setErrorMsg(err);
      inputRef.current?.focus();
      return false;
    }
    setFlaggedKeys((prev) => {
      const copy = { ...prev };
      delete copy[currentQuestion.key];
      return copy;
    });
    return true;
  };

  const handleNext = async () => {
    if (isChecking) return;
    if (!(await verifyCurrentQuestion())) return;

    if (qIndex < QUESTIONS.length - 1) {
      transitionToQuestion(qIndex + 1);
    } else {
      saveAnswers(answers);
      setVisible(false);
      setTimeout(() => {
        setStage("generating");
      }, 220);
    }
  };

  const handlePrev = () => {
    if (isChecking) return;
    if (qIndex > 0) {
      transitionToQuestion(qIndex - 1);
    }
  };

  const handleSkipToReview = async () => {
    if (isChecking) return;
    if (!(await verifyCurrentQuestion())) return;
    setProfileAnimKey((prev) => prev + 1);
    setStage("done");
  };

  const handleInputKeyDown = (e) => {
    if (
      e.key === "Enter" &&
      (currentQuestion.type === "text" || currentQuestion.type === "url") &&
      !e.shiftKey
    ) {
      e.preventDefault();
      handleNext();
    }
  };

  const handleFinishToSummary = async () => {
    if (isChecking) return;

    for (let i = 0; i < QUESTIONS.length; i += 1) {
      const q = QUESTIONS[i];
      const err = verifyQuestion(q, answers[q.key]);
      if (err) {
        setFlaggedKeys((prev) => ({ ...prev, [q.key]: err }));
        setQIndex(i);
        setErrorMsg(`Question ${q.number}: ${err}`);
        setStage("questions");
        setVisible(true);
        return;
      }
    }

    const finalAnswers = pickKnownAnswers(
      Object.fromEntries(
        Object.entries(answers).map(([k, v]) => [k, String(v || "").trim()])
      )
    );
    const baseProfile = buildProfile(finalAnswers);

    setIsChecking(true);
    setErrorMsg("");

    // 1. Every answer once more through the AI check (answers may have been
    //    edited from this review screen).
    setCheckingLabel("Checking your answers…");
    const verdicts = await validateAnswers(QUESTIONS, finalAnswers);
    const badIndex = QUESTIONS.findIndex((q) => verdicts[q.key] && !verdicts[q.key].ok);
    if (badIndex >= 0) {
      const q = QUESTIONS[badIndex];
      setFlaggedKeys(
        Object.fromEntries(
          QUESTIONS.filter((x) => verdicts[x.key] && !verdicts[x.key].ok).map((x) => [x.key, verdicts[x.key].reason])
        )
      );
      setIsChecking(false);
      setCheckingLabel("");
      setErrorMsg(`Question ${q.number}: ${verdicts[q.key].reason}`);
      return;
    }

    // 2. The AI reads the answers as written and interprets them into the
    //    brand profile. Same answers as last time: keep that interpretation.
    setCheckingLabel("AI is reading your answers…");
    let profile;
    try {
      const stored = JSON.parse(localStorage.getItem("flow_profile") || "null");
      const sameAnswers =
        stored?.interpreted_by && JSON.stringify(stored.answers_raw) === JSON.stringify(finalAnswers);
      profile = sameAnswers ? stored : await interpretProfile(finalAnswers, baseProfile, QUESTIONS);
    } catch (e) {
      console.warn(`AI profile unavailable, using the answers as written: ${e.message}`);
      profile = { ...baseProfile, answers_raw: finalAnswers, interpreted_by: "rules" };
    }
    setCheckingLabel("Saving your profile…");

    if (supabase) {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      // Without a session we still save locally and continue.
      if (authUser?.id) {
        const { error: dbError } = await supabase.from("brand_profiles").upsert(
          {
            user_id: authUser.id,
            ...legacyColumns(finalAnswers),
            ...(profile.business?.name ? { business_name: profile.business.name } : {}),
            answers_json: {
              ...legacyBrief(finalAnswers),
              discovery: finalAnswers,
              profile,
            },
          },
          { onConflict: "user_id" }
        );

        // A database problem must not block the user: the profile is also
        // saved locally below, which is what the rest of the app reads.
        if (dbError) {
          console.warn(`Could not save profile to database: ${dbError.message}`);
        }
      }
    }

    setIsChecking(false);
    setCheckingLabel("");
    setFlaggedKeys({});
    localStorage.setItem("flow_intro_completed", "true");
    // Required by SummaryRouteGuard in App.jsx.
    localStorage.setItem("flow_profile_completed", "true");
    // Remember whose profile this is, so a new account on the same browser
    // still gets its own questionnaire.
    try {
      const owner = JSON.parse(localStorage.getItem("flow_user") || "null");
      localStorage.setItem("flow_profile_owner", owner?.id || owner?.email || "");
    } catch {
      /* ignore */
    }
    saveAnswers(finalAnswers);
    // After saveAnswers, which writes the plain (rule-based) profile.
    localStorage.setItem("flow_profile", JSON.stringify(profile));
    if (profile.business?.name) {
      try {
        const brief = JSON.parse(localStorage.getItem("flow_user_brief") || "{}");
        localStorage.setItem("flow_user_brief", JSON.stringify({ ...brief, q1_businessName: profile.business.name }));
      } catch {
        /* ignore */
      }
    }
    navigate("/profile_summary");
  };

  const replayFromStart = () => {
    if (isChecking) return;
    setErrorMsg("");
    setVisible(false);
    setTimeout(() => {
      setQIndex(0);
      setStage(hasCompletedIntro() ? "questions" : "greeting");
      setVisible(true);
    }, 200);
  };

  return (
    <main
      className="seq-page"
      onMouseMove={handleMouseMove}
      style={{
        "--spot-x": `${spotlight.x}%`,
        "--spot-y": `${spotlight.y}%`,
      }}
    >
      <canvas ref={canvasRef} className="seq-canvas" />
      <div className="seq-vignette" aria-hidden="true" />

      <div className="seq-center-stage">
        {stage === "greeting" && (
          <div className={`seq-text-only ${visible ? "is-in" : "is-out"}`}>
            <h1 className="seq-big-line">
              Greetings, <span>{userName}</span>...
            </h1>
          </div>
        )}

        {stage === "welcome" && (
          <div className={`seq-text-only ${visible ? "is-in" : "is-out"}`}>
            <h1 className="seq-big-line">
              Welcome to <span>FLOW Studio</span>.
            </h1>
          </div>
        )}

        {stage === "explain" && (
          <div className={`seq-text-only ${visible ? "is-in" : "is-out"}`}>
            <p className="seq-explain-line">
              15 short questions in 5 steps. Only 3 are required, the rest
              make your video ideas sharper.
            </p>
          </div>
        )}

        {stage === "questions" && (
          <div className={`seq-question-box ${visible ? "is-in" : "is-out"}`}>
            <div className="seq-q-meta">
              <span>
                STEP {currentQuestion.step + 1} / {STEPS.length} •{" "}
                {STEPS[currentQuestion.step].toUpperCase()}
              </span>
              <button
                type="button"
                className="seq-skip-to-profile"
                disabled={isChecking}
                onClick={handleSkipToReview}
              >
                Skip to review
              </button>
            </div>

            <div className="seq-progress" aria-hidden="true">
              <div
                className="seq-progress-fill"
                style={{ width: `${((qIndex + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>

            <p className="seq-q-count">
              {qIndex + 1} / {QUESTIONS.length} •{" "}
              {currentQuestion.required ? "REQUIRED" : "OPTIONAL"}
            </p>

            <h2 className="seq-q-label">{currentQuestion.label}</h2>
            {currentQuestion.example && (
              <p className="seq-q-example">{currentQuestion.example}</p>
            )}

            {currentQuestion.type === "choice" && (
              <div className="seq-chips seq-chips-large">
                {currentQuestion.options.map((item) => (
                  <button
                    key={item}
                    type="button"
                    disabled={isChecking}
                    className={`seq-chip ${currentValue === item ? "is-active" : ""}`}
                    onClick={() =>
                      setAnswerValue(
                        currentQuestion.key,
                        currentValue === item ? "" : item
                      )
                    }
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}

            {currentQuestion.suggestions && (
              <div className="seq-chips">
                {currentQuestion.suggestions.map((item) => {
                  const active = currentValue
                    .toLowerCase()
                    .split(/[,;\n]+/)
                    .map((x) => x.trim())
                    .includes(item.toLowerCase());
                  return (
                    <button
                      key={item}
                      type="button"
                      disabled={isChecking}
                      className={`seq-chip ${active ? "is-active" : ""}`}
                      onClick={() => toggleMultiSuggestion(item)}
                    >
                      {active ? "✓ " : "+ "}
                      {item}
                    </button>
                  );
                })}
              </div>
            )}

            {(currentQuestion.type === "textarea" ||
              currentQuestion.type === "materials") && (
              <textarea
                ref={inputRef}
                rows={currentQuestion.rows || 3}
                maxLength={maxChars}
                disabled={isChecking}
                className={`seq-textarea ${errorMsg ? "has-error" : ""}`}
                placeholder={currentQuestion.placeholder}
                value={currentValue}
                onChange={(e) => handleAnswerChange(e.target.value)}
              />
            )}

            {(currentQuestion.type === "text" ||
              currentQuestion.type === "url") && (
              <input
                ref={inputRef}
                type={currentQuestion.type === "url" ? "url" : "text"}
                inputMode={currentQuestion.type === "url" ? "url" : undefined}
                maxLength={maxChars}
                disabled={isChecking}
                className={`seq-input ${errorMsg ? "has-error" : ""}`}
                placeholder={currentQuestion.placeholder}
                value={currentValue}
                onChange={(e) => handleAnswerChange(e.target.value)}
                onKeyDown={handleInputKeyDown}
              />
            )}

            {currentQuestion.type === "materials" && (
              <label className="seq-file-row">
                <input
                  type="file"
                  multiple
                  accept=".txt,.md,.csv,text/plain,text/markdown,text/csv"
                  onChange={(e) => {
                    handleFilesAdded(e.target.files);
                    e.target.value = "";
                  }}
                />
                <span>+ Add files (.txt, .md, .csv)</span>
              </label>
            )}

            <div className="seq-q-subrow">
              {errorMsg ? (
                <p className="seq-error-text" role="alert">
                  {errorMsg}
                </p>
              ) : (
                <span className="seq-rule-hint">
                  {currentQuestion.required
                    ? "Required • a short answer is enough"
                    : "Optional • skip it if you're not sure"}
                </span>
              )}
              {currentQuestion.type !== "choice" && (
                <span
                  className={`seq-char-counter ${
                    currentValue.length >= maxChars ? "is-max" : ""
                  }`}
                >
                  {currentValue.length}/{maxChars}
                </span>
              )}
            </div>

            <div className="seq-q-actions">
              <button
                type="button"
                className="seq-btn-secondary"
                disabled={qIndex === 0 || isChecking}
                onClick={handlePrev}
              >
                ← Back
              </button>
              <button
                type="button"
                className="seq-btn-primary"
                disabled={isChecking}
                onClick={handleNext}
              >
                {isChecking
                  ? checkingLabel || "Checking…"
                  : qIndex === QUESTIONS.length - 1
                  ? "Finish ✓"
                  : !currentQuestion.required && !currentValue.trim()
                  ? "Skip →"
                  : "Next →"}
              </button>
            </div>
          </div>
        )}

        {stage === "generating" && (
          <div className="seq-generating-box" role="status" aria-live="polite">
            <div className="seq-scanner-ring" aria-hidden="true" />
            <p className="seq-generating-kicker">FLOW PROFILE ENGINE</p>
            <h2 className="seq-generating-title">
              Generating <span>{userName}&apos;s</span> Profile...
            </h2>
            <div className="seq-generating-bar">
              <div className="seq-generating-bar-fill" />
            </div>
          </div>
        )}

        {stage === "done" && (
          <div
            key={profileAnimKey}
            className="seq-profile-summary seq-profile-reveal"
          >
            <div className="seq-done-top">
              <div>
                <p className="seq-done-kicker">
                  Questionnaire Preview • {userName} ({answeredCount}/
                  {QUESTIONS.length} answered)
                </p>
                <h2 className="seq-done-title">
                  {`${userName}'s discovery answers`}
                </h2>
              </div>

              <div className="seq-done-top-actions">
                <button
                  type="button"
                  className="seq-btn-secondary"
                  disabled={isChecking}
                  onClick={() => {
                    setErrorMsg("");
                    setQIndex(0);
                    setStage("questions");
                    setVisible(true);
                  }}
                >
                  Edit Answers
                </button>
                <button
                  type="button"
                  className="seq-btn-secondary"
                  disabled={isChecking}
                  onClick={replayFromStart}
                >
                  Replay Intro
                </button>
              </div>
            </div>

            {errorMsg && (
              <p className="seq-error-text seq-banner-error" role="alert">
                {errorMsg}
              </p>
            )}

            <div className="seq-answers-list">
              {QUESTIONS.map((q, idx) => {
                const formattedVal = String(answers[q.key] || "").trim();
                const formatErr = getLocalFormatError(q, formattedVal);
                const aiReason = flaggedKeys[q.key];
                const invalid = Boolean(formatErr || aiReason);

                return (
                  <button
                    type="button"
                    key={q.key}
                    className={`seq-answer-row seq-row-stagger ${
                      invalid ? "is-invalid" : ""
                    }`}
                    style={{ "--row-delay": `${Math.min(idx * 35, 420)}ms` }}
                    onClick={() => {
                      setErrorMsg(aiReason || formatErr || "");
                      setQIndex(idx);
                      setStage("questions");
                      setVisible(true);
                    }}
                  >
                    <span className="seq-row-q">
                      {q.number}. {q.label}
                    </span>
                    <span className="seq-row-a">
                      {aiReason
                        ? `${formattedVal || "—"} • ${aiReason}`
                        : formattedVal ||
                          (q.required
                            ? "Required — click to complete"
                            : "Optional — not answered")}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="seq-done-footer">
              <button
                type="button"
                className="seq-btn-secondary"
                disabled={isChecking}
                onClick={replayFromStart}
              >
                ← Start Over
              </button>
              <button
                type="button"
                className="seq-btn-primary"
                disabled={isChecking}
                onClick={handleFinishToSummary}
              >
                {isChecking ? checkingLabel || "Checking..." : "Finish ✓"}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default UserProfile;