import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./Teleprompter.css";
import { simplifyWithAi } from "../lib/ai";

// Teleprompter studio (Mode B, step 2): camera preview on the left, the
// script in the middle with the current line highlighted, script settings &
// AI actions on the right, recording controls at the bottom. The finished
// take is handed back as a File, exactly like an uploaded video.

const WPM_MIN = 80;
const WPM_MAX = 220;
const FONT_MIN = 18;
const FONT_MAX = 56;
const FOCUS_MIN = 15;
const FOCUS_MAX = 60;

function pickMimeType() {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "video/mp4;codecs=avc1,mp4a",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
    "video/mp4",
  ];
  return candidates.find((t) => MediaRecorder.isTypeSupported(t)) || "";
}

const normalizeWord = (w) =>
  w
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9']/g, "");

const countWords = (line) => line.split(/\s+/).filter(Boolean).length;

const fmtTime = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// Shorter, easier-to-read lines: split long sentences at natural breaks and
// drop common filler words.
function simplifyScript(text) {
  const FILLERS = /\b(really|very|just|actually|basically|literally|totally)\s+/gi;
  const out = [];
  String(text || "")
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .forEach((line) => {
      const clean = line.replace(FILLERS, "").replace(/\s{2,}/g, " ").trim();
      const parts = clean
        .split(/(?<=[.!?])\s+/)
        .flatMap((sentence) => {
          if (countWords(sentence) <= 14) return [sentence];
          const pieces = sentence.split(/,\s+|\s+—\s+|;\s+|\s+-\s+/);
          return pieces.length > 1 ? pieces : [sentence];
        })
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1));
      out.push(...parts);
    });
  return out.join("\n");
}

const METER_BARS = 10;

function Meter({ lit, compact }) {
  return (
    <span className={`tps-meter ${compact ? "is-compact" : ""}`} aria-label="Microphone level">
      <span className="tps-meter-icon" aria-hidden="true">
        🔊
      </span>
      {Array.from({ length: METER_BARS }, (_, i) => (
        <i key={i} className={i < lit ? "is-on" : ""} />
      ))}
    </span>
  );
}

function Toggle({ label, checked, onChange, disabled, title }) {
  return (
    <label className={`tps-toggle ${disabled ? "is-disabled" : ""}`} title={title}>
      <span>{label}</span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="tps-switch" aria-hidden="true" />
    </label>
  );
}

function Stepper({ label, value, display, min, max, step, onChange }) {
  return (
    <div className="tps-control">
      <span className="tps-control-label">
        {label}: <strong>{display}</strong>
      </span>
      <div className="tps-slider-row">
        <button
          type="button"
          className="tps-step-btn"
          onClick={() => onChange(Math.max(min, value - step))}
          aria-label={`Decrease ${label}`}
        >
          −
        </button>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={label}
          style={{ "--fill": `${((value - min) / (max - min)) * 100}%` }}
        />
        <button
          type="button"
          className="tps-step-btn"
          onClick={() => onChange(Math.min(max, value + step))}
          aria-label={`Increase ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}

export default function Teleprompter({
  script,
  aspectRatio = "9:16",
  targetSeconds = 30,
  brand = "",
  product = "",
  tone = "",
  lang = "",
  scriptError = "",
  isRegenerating = false,
  draftSaved = false,
  onScriptChange,
  onRegenerate,
  onSaveDraft,
  onClose,
  onRecorded,
}) {
  const [simplifying, setSimplifying] = useState(false);
  const videoRef = useRef(null);
  const scrollRef = useRef(null);
  const lineRefs = useRef([]);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(0);
  const elapsedRef = useRef(0);
  const countdownRef = useRef(0);
  const recognitionRef = useRef(null);
  const wordPointerRef = useRef(0);
  const audioCtxRef = useRef(null);

  const [cameraError, setCameraError] = useState("");
  const [cameraInfo, setCameraInfo] = useState(null);
  const [blurSupported, setBlurSupported] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);

  const [phase, setPhase] = useState("idle"); // idle | countdown | recording | paused | review
  const [countdown, setCountdown] = useState(3);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false); // prompter advancing
  const [activeLine, setActiveLine] = useState(0);

  const [wpm, setWpm] = useState(140);
  const [fontSize, setFontSize] = useState(26);
  const [scrollMode, setScrollMode] = useState("auto"); // voice | auto | manual
  const [focus, setFocus] = useState(30);
  const [mirrorText, setMirrorText] = useState(false);
  const [videoGuide, setVideoGuide] = useState(true);
  const [bgBlur, setBgBlur] = useState(false);
  const [voiceNote, setVoiceNote] = useState("");

  const [recordedUrl, setRecordedUrl] = useState("");
  const [recordedFile, setRecordedFile] = useState(null);

  const lines = useMemo(
    () =>
      String(script || "")
        .split(/\n+/)
        .map((l) => l.trim())
        .filter(Boolean),
    [script]
  );

  // Flattened words → line index, for voice sync.
  const wordIndex = useMemo(() => {
    const words = [];
    lines.forEach((line, li) =>
      line.split(/\s+/).forEach((w) => {
        const n = normalizeWord(w);
        if (n) words.push({ w: n, li });
      })
    );
    return words;
  }, [lines]);

  const totalWords = wordIndex.length;
  const estimatedSeconds = Math.round((totalWords / wpm) * 60);
  const voiceSupported =
    typeof window !== "undefined" &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  /* ---------------- Camera + microphone ---------------- */
  useEffect(() => {
    let cancelled = false;
    let rafId = 0;
    let lastPush = 0;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("This browser can't use the camera. You can still upload a video.");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: { echoCancellation: true, noiseSuppression: true },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;

        const vTrack = stream.getVideoTracks()[0];
        const s = vTrack?.getSettings?.() || {};
        const h = s.height || 0;
        const res = h >= 2160 ? "4K" : h >= 1080 ? "1080p" : h >= 720 ? "720p" : h ? `${h}p` : "";
        setCameraInfo({
          label: (vTrack?.label || "Camera").replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)\s*$/i, ""),
          spec: [res, s.frameRate ? `${Math.round(s.frameRate)}fps` : ""].filter(Boolean).join(" "),
        });
        const caps = vTrack?.getCapabilities?.() || {};
        setBlurSupported(Array.isArray(caps.backgroundBlur) && caps.backgroundBlur.includes(true));

        // Microphone level meter.
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx && stream.getAudioTracks().length) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          ctx.createMediaStreamSource(stream).connect(analyser);
          const data = new Uint8Array(analyser.fftSize);
          const loop = (ts) => {
            analyser.getByteTimeDomainData(data);
            let sum = 0;
            for (let i = 0; i < data.length; i += 1) {
              const v = (data[i] - 128) / 128;
              sum += v * v;
            }
            if (ts - lastPush > 90) {
              lastPush = ts;
              setAudioLevel(Math.min(1, Math.sqrt(sum / data.length) * 4));
            }
            rafId = requestAnimationFrame(loop);
          };
          rafId = requestAnimationFrame(loop);
        }
      } catch (err) {
        setCameraError(
          err?.name === "NotAllowedError"
            ? "Camera blocked. Allow camera and microphone in your browser, then reopen the studio."
            : `Camera unavailable: ${err?.message || err}`
        );
      }
    }
    start();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      clearInterval(timerRef.current);
      clearInterval(countdownRef.current);
      try {
        recognitionRef.current?.abort();
      } catch {
        /* ignore */
      }
      if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close?.();
    };
  }, []);

  // Re-attach the live stream after leaving review.
  useEffect(() => {
    if (phase !== "review" && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [phase]);

  useEffect(() => () => recordedUrl && URL.revokeObjectURL(recordedUrl), [recordedUrl]);

  const handleBlur = async (on) => {
    setBgBlur(on);
    const track = streamRef.current?.getVideoTracks()[0];
    try {
      await track?.applyConstraints({ advanced: [{ backgroundBlur: on }] });
    } catch {
      setBgBlur(false);
    }
  };

  /* ---------------- Prompter movement ---------------- */

  // Keep the active line at the focus height.
  useEffect(() => {
    const box = scrollRef.current;
    const node = lineRefs.current[activeLine];
    if (!box || !node) return;
    const target = node.offsetTop - box.clientHeight * (focus / 100) + 4;
    box.scrollTo({ top: Math.max(0, target), behavior: "smooth" });
  }, [activeLine, focus, fontSize, lines.length]);

  // Auto-scroll: hold each line for as long as it takes to say it at the WPM.
  useEffect(() => {
    if (!running || scrollMode !== "auto") return undefined;
    if (activeLine >= lines.length - 1) {
      const t = setTimeout(() => setRunning(false), 1200);
      return () => clearTimeout(t);
    }
    const words = countWords(lines[activeLine] || "");
    const ms = Math.max(900, (words / wpm) * 60000);
    const t = setTimeout(() => setActiveLine((i) => Math.min(lines.length - 1, i + 1)), ms);
    return () => clearTimeout(t);
  }, [running, scrollMode, activeLine, wpm, lines]);

  // Voice-sync: follow the speaker's words with the browser's speech recognition.
  useEffect(() => {
    if (!running || scrollMode !== "voice") return undefined;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return undefined;
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = lang || document.documentElement.lang || navigator.language || "en-US";
    let stopped = false;

    rec.onresult = (event) => {
      let heard = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        heard += ` ${event.results[i][0].transcript}`;
      }
      const spoken = heard.split(/\s+/).map(normalizeWord).filter(Boolean).slice(-6);
      let ptr = wordPointerRef.current;
      spoken.forEach((w) => {
        for (let k = ptr; k < Math.min(wordIndex.length, ptr + 8); k += 1) {
          if (wordIndex[k].w === w) {
            ptr = k + 1;
            break;
          }
        }
      });
      if (ptr !== wordPointerRef.current) {
        wordPointerRef.current = ptr;
        const li = wordIndex[Math.min(ptr, wordIndex.length - 1)]?.li ?? 0;
        setActiveLine(li);
      }
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setVoiceNote("Voice-sync needs microphone permission. Switched to Auto-scroll.");
        setScrollMode("auto");
      }
    };
    rec.onend = () => {
      if (!stopped) {
        try {
          rec.start();
        } catch {
          /* already restarting */
        }
      }
    };
    try {
      rec.start();
      recognitionRef.current = rec;
    } catch {
      queueMicrotask(() => {
        setVoiceNote("Voice-sync could not start. Switched to Auto-scroll.");
        setScrollMode("auto");
      });
    }
    return () => {
      stopped = true;
      try {
        rec.abort();
      } catch {
        /* ignore */
      }
    };
  }, [running, scrollMode, lang, wordIndex]);

  const pickMode = (mode) => {
    setVoiceNote("");
    if (mode === "voice" && !voiceSupported) {
      setVoiceNote("Voice-sync works in Chrome and Edge. Using Auto-scroll here.");
      setScrollMode("auto");
      return;
    }
    if (mode === "voice") {
      // Resume voice tracking from the current line.
      const first = wordIndex.findIndex((w) => w.li === activeLine);
      wordPointerRef.current = Math.max(0, first);
    }
    setScrollMode(mode);
  };

  const goToLine = (i) => {
    const li = Math.max(0, Math.min(lines.length - 1, i));
    setActiveLine(li);
    const first = wordIndex.findIndex((w) => w.li === li);
    wordPointerRef.current = Math.max(0, first);
  };

  /* ---------------- Recording ---------------- */

  const startTimer = () => {
    clearInterval(timerRef.current);
    const t0 = Date.now() - elapsedRef.current * 1000;
    timerRef.current = setInterval(() => {
      elapsedRef.current = (Date.now() - t0) / 1000;
      setElapsed(Math.floor(elapsedRef.current));
    }, 250);
  };

  const beginRecording = useCallback(() => {
    const stream = streamRef.current;
    if (!stream) {
      setPhase("idle");
      return;
    }
    const mimeType = pickMimeType();
    let recorder;
    try {
      recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    } catch (err) {
      setCameraError(`Recording isn't supported here: ${err.message}`);
      setPhase("idle");
      return;
    }
    chunksRef.current = [];
    recorder.ondataavailable = (e) => e.data?.size && chunksRef.current.push(e.data);
    recorder.onstop = () => {
      const type = recorder.mimeType || mimeType || "video/webm";
      const ext = type.includes("mp4") ? "mp4" : "webm";
      const blob = new Blob(chunksRef.current, { type });
      const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      setRecordedFile(new File([blob], `teleprompter-take-${stamp}.${ext}`, { type }));
      setRecordedUrl(URL.createObjectURL(blob));
      setPhase("review");
    };
    recorder.start(250);
    recorderRef.current = recorder;
    elapsedRef.current = 0;
    setElapsed(0);
    startTimer();
    setPhase("recording");
    setRunning(scrollMode !== "manual");
  }, [scrollMode]);

  const handleStart = () => {
    goToLine(0);
    setRunning(false);
    setRecordedFile(null);
    setRecordedUrl("");
    setCountdown(3);
    setPhase("countdown");
    let n = 3;
    clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      n -= 1;
      if (n <= 0) {
        clearInterval(countdownRef.current);
        beginRecording();
      } else {
        setCountdown(n);
      }
    }, 1000);
  };

  const handleStop = () => {
    setRunning(false);
    clearInterval(timerRef.current);
    const rec = recorderRef.current;
    if (rec && rec.state !== "inactive") rec.stop();
  };

  const handlePause = () => {
    const rec = recorderRef.current;
    if (phase === "recording") {
      if (rec?.state === "recording") rec.pause();
      clearInterval(timerRef.current);
      setRunning(false);
      setPhase("paused");
    } else if (phase === "paused") {
      if (rec?.state === "paused") rec.resume();
      startTimer();
      setRunning(scrollMode !== "manual");
      setPhase("recording");
    } else if (phase === "idle") {
      // Practice run without recording.
      setRunning((r) => !r);
    }
  };

  const handleReset = () => {
    if (phase === "idle" || phase === "review") setRunning(false);
    goToLine(0);
  };

  const handleRetake = () => {
    setPhase("idle");
    setRecordedFile(null);
    setRecordedUrl("");
    elapsedRef.current = 0;
    setElapsed(0);
    goToLine(0);
  };

  const isRecording = phase === "recording" || phase === "paused";

  // Keyboard: Space pause/resume, ↑/↓ previous/next line, Esc back.
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.("input, textarea, select, button")) return;
      if (e.key === " ") {
        e.preventDefault();
        handlePause();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        goToLine(activeLine + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        goToLine(activeLine - 1);
      } else if (e.key === "Escape" && !isRecording) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const litBars = Math.round(audioLevel * METER_BARS);

  const showReview = phase === "review" && recordedUrl;

  return (
    <section className="tps" aria-label="Teleprompter studio">
      {/* Row 1: mode card + controls */}
      <div className="tps-mode-card">
        <div className="tps-mode-top">
          <span>Mode B:</span>
          <span className="tps-badge">Active</span>
        </div>
        <strong>PROMPT-TO-VIDEO</strong>
        <small>Read on Camera &amp; AI Teleprompter</small>
        <button type="button" className="tps-back" onClick={onClose} disabled={isRecording}>
          ← Back to script
        </button>
      </div>

      <div className="tps-controls">
        <Stepper
          label="Speed"
          value={wpm}
          display={`${wpm} WPM`}
          min={WPM_MIN}
          max={WPM_MAX}
          step={5}
          onChange={setWpm}
        />
        <Stepper
          label="Font Size"
          value={fontSize}
          display={`${fontSize}px`}
          min={FONT_MIN}
          max={FONT_MAX}
          step={2}
          onChange={setFontSize}
        />
        <div className="tps-control">
          <span className="tps-control-label">Auto-Scroll Mode</span>
          <div className="tps-segment" role="group" aria-label="Auto-scroll mode">
            {[
              { id: "voice", label: "Voice-Sync" },
              { id: "auto", label: "Auto-scroll" },
              { id: "manual", label: "Manual" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                className={scrollMode === m.id ? "is-active" : ""}
                aria-pressed={scrollMode === m.id}
                onClick={() => pickMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
        <div className="tps-control">
          <span className="tps-control-label">Margin/Focus Height</span>
          <div className="tps-slider-row">
            <span className="tps-focus-icon" aria-hidden="true">⌶</span>
            <input
              type="range"
              min={FOCUS_MIN}
              max={FOCUS_MAX}
              value={focus}
              onChange={(e) => setFocus(Number(e.target.value))}
              aria-label="Focus height"
              style={{ "--fill": `${((focus - FOCUS_MIN) / (FOCUS_MAX - FOCUS_MIN)) * 100}%` }}
            />
            <span className="tps-focus-icon" aria-hidden="true">⌶</span>
          </div>
        </div>
        <div className="tps-progress" aria-hidden="true">
          <span
            style={{
              width: `${lines.length ? ((activeLine + 1) / lines.length) * 100 : 0}%`,
            }}
          />
        </div>
      </div>

      {/* Row 2: camera */}
      <div className="tps-card tps-camera">
        <h3>Camera Preview</h3>
        <div className="tps-camera-meta">
          <span className="tps-chip">
            <span aria-hidden="true">▭</span>
            {cameraInfo ? `${cameraInfo.label}${cameraInfo.spec ? ` · ${cameraInfo.spec}` : ""}` : "Camera"}
          </span>
          <Meter lit={litBars} />
        </div>

        <div className={`tps-video-wrap ${showReview ? "is-review" : ""}`}>
          {showReview ? (
            <video className="tps-video" src={recordedUrl} controls playsInline autoPlay />
          ) : (
            <>
              <video ref={videoRef} className="tps-video is-mirrored" autoPlay muted playsInline />
              {videoGuide && (
                <div className={`tps-guide is-${aspectRatio.replace(":", "x")}`} aria-hidden="true">
                  <span className="tps-grid" />
                  <span className="tps-corner is-tl" />
                  <span className="tps-corner is-tr" />
                  <span className="tps-corner is-bl" />
                  <span className="tps-corner is-br" />
                </div>
              )}
              {!cameraInfo && (
                <div className="tps-camera-msg">{cameraError || "Starting camera…"}</div>
              )}
              {phase === "countdown" && <div className="tps-countdown">{countdown}</div>}
              <span className={`tps-rec ${isRecording ? "is-live" : ""}`}>
                <i /> {phase === "paused" ? "Paused" : isRecording ? "REC" : "REC ready"}
              </span>
              <span className="tps-timer">
                {fmtTime(elapsed)} / {fmtTime(targetSeconds)}
              </span>
              <Meter lit={litBars} compact />
            </>
          )}
        </div>

        <div className="tps-toggles">
          <span className="tps-toggles-label">Settings:</span>
          <Toggle label="Mirror Text" checked={mirrorText} onChange={setMirrorText} />
          <Toggle label="Video Guide" checked={videoGuide} onChange={setVideoGuide} />
          <Toggle
            label="Background Blur"
            checked={bgBlur}
            onChange={handleBlur}
            disabled={!blurSupported}
            title={blurSupported ? "" : "This camera/browser doesn't offer background blur"}
          />
        </div>
      </div>

      {/* Row 2: script + assistant */}
      <div className="tps-card tps-script">
        <div className="tps-lines-wrap" style={{ "--tps-font": `${fontSize}px`, "--tps-focus": `${focus}%` }}>
          <div
            ref={scrollRef}
            className={`tps-lines ${mirrorText ? "is-mirrored" : ""} ${
              scrollMode === "manual" ? "is-manual" : ""
            }`}
          >
            <div className="tps-pad-top" />
            {lines.length === 0 && (
              <p className="tps-line is-active">Write or paste your script first.</p>
            )}
            {lines.map((line, i) => (
              <p
                key={i}
                ref={(n) => (lineRefs.current[i] = n)}
                className={`tps-line ${i === activeLine ? "is-active" : ""} ${
                  i < activeLine ? "is-read" : ""
                }`}
                onClick={() => goToLine(i)}
              >
                {i === activeLine && <span className="tps-spark">✨ </span>}
                {line}
              </p>
            ))}
            <div className="tps-pad-bottom" />
          </div>
        </div>

        <aside className="tps-assistant">
          <h3>Script Settings &amp; AI Assistant</h3>
          <dl>
            <div>
              <dt>Brand</dt>
              <dd>{brand || "—"}</dd>
            </div>
            <div>
              <dt>Product</dt>
              <dd>{product || "—"}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>
                {targetSeconds} seconds
                <small> · ~{estimatedSeconds}s at {wpm} WPM</small>
              </dd>
            </div>
            <div>
              <dt>Tone</dt>
              <dd>{tone || "—"}</dd>
            </div>
          </dl>
          <div className="tps-ai-actions">
            <button
              type="button"
              onClick={onRegenerate}
              disabled={isRegenerating || isRecording}
            >
              <span aria-hidden="true">↻</span>
              {isRegenerating ? "Regenerating…" : "Regenerate Script with AI"}
            </button>
            <button
              type="button"
              onClick={async () => {
                // AI rewrite for reading aloud; the local splitter without AI.
                setSimplifying(true);
                let next;
                try {
                  next = await simplifyWithAi(script, tone);
                } catch {
                  next = simplifyScript(script);
                }
                setSimplifying(false);
                onScriptChange(next);
                goToLine(0);
              }}
              disabled={isRecording || !lines.length || simplifying}
            >
              <span aria-hidden="true">⇄</span>
              {simplifying ? "Simplifying…" : "Simplify Sentences"}
            </button>
          </div>
          {(scriptError || voiceNote) && (
            <p className="tps-note" role="status">
              {scriptError || voiceNote}
            </p>
          )}
          <p className="tps-keys">Space pause · ↑/↓ line · Esc back</p>
        </aside>
      </div>

      {/* Row 3: bottom bar */}
      <div className="tps-bottom">
        <div className="tps-bottom-main">
          {showReview ? (
            <>
              <button type="button" className="tps-btn-primary" onClick={() => onRecorded(recordedFile)}>
                Use this take →
              </button>
              <button type="button" className="tps-btn-secondary" onClick={handleRetake}>
                ↺ Retake
              </button>
            </>
          ) : (
            <>
              {isRecording ? (
                <button type="button" className="tps-btn-primary is-stop" onClick={handleStop}>
                  <span className="tps-stop-icon" aria-hidden="true" /> Stop recording
                </button>
              ) : (
                <button
                  type="button"
                  className="tps-btn-primary"
                  onClick={handleStart}
                  disabled={phase === "countdown" || !cameraInfo || !lines.length}
                >
                  <span className="tps-rec-icon" aria-hidden="true" />
                  {phase === "countdown" ? `Starting in ${countdown}…` : "Start Recording & Teleprompter →"}
                </button>
              )}
              <button
                type="button"
                className="tps-btn-secondary"
                onClick={handlePause}
                disabled={phase === "countdown" || !lines.length}
              >
                {phase === "paused"
                  ? "▶ Resume"
                  : running
                  ? "❚❚ Pause"
                  : isRecording
                  ? "❚❚ Pause"
                  : "▶ Practice"}
              </button>
              <button type="button" className="tps-btn-secondary" onClick={handleReset}>
                ↺ Reset Script
              </button>
            </>
          )}
        </div>
        <button type="button" className="tps-btn-secondary is-draft" onClick={onSaveDraft}>
          {draftSaved ? "Saved ✓" : "Save Draft"}
        </button>
      </div>
    </section>
  );
}
