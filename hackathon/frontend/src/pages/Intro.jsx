import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Intro.css";

const LETTERS = ["F", "L", "O", "W"];

const LETTER_WORDS = {
  F: "FLAWLESS",
  L: "LOOK",
  O: "OPTIMIZATION",
  W: "WORKFLOW",
};

const SEQUENCE_WORDS = LETTERS.map((char) => LETTER_WORDS[char]);

// Schimbă aici intervalul (în ms) dintre cuvinte la click pe "Click to enter"
const SEQUENCE_STEP_DELAY = 460;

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

function Intro() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const letterRefs = useRef([]);
  const navTimerRef = useRef(null);
  const sequenceTimersRef = useRef([]);

  const [sequenceWord, setSequenceWord] = useState(null);
  const [isEntering, setIsEntering] = useState(false);
  const [motionOffset, setMotionOffset] = useState({
    spotX: 50,
    spotY: 45,
  });

  const clearSequenceTimers = () => {
    sequenceTimersRef.current.forEach((id) => clearTimeout(id));
    sequenceTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
      clearSequenceTimers();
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

  const resetLetters = () => {
    letterRefs.current.forEach((el) => {
      if (!el) return;
      el.style.setProperty("--lx", "0px");
      el.style.setProperty("--ly", "0px");
      el.style.setProperty("--lrot", "0deg");
      el.style.setProperty("--lscale", "1");
    });
  };

  const handleMouseMove = (e) => {
    if (isEntering) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    setMotionOffset({
      spotX: nx * 100,
      spotY: ny * 100,
    });

    if (sequenceWord) return;

    const maxRadius = 150;

    letterRefs.current.forEach((el, idx) => {
      if (!el) return;
      const lRect = el.getBoundingClientRect();
      const cx = lRect.left + lRect.width / 2;
      const cy = lRect.top + lRect.height / 2;

      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist < maxRadius) {
        const strength = 1 - dist / maxRadius;
        const pushX = (-dx / (dist || 1)) * strength * 18;
        const pushY = (-dy / (dist || 1)) * strength * 22 - strength * 8;
        const rot =
          (dx / (dist || 1)) * strength * (idx % 2 === 0 ? 7 : -7);
        const scale = 1 + strength * 0.08;

        el.style.setProperty("--lx", `${pushX.toFixed(1)}px`);
        el.style.setProperty("--ly", `${pushY.toFixed(1)}px`);
        el.style.setProperty("--lrot", `${rot.toFixed(1)}deg`);
        el.style.setProperty("--lscale", scale.toFixed(3));
      } else {
        el.style.setProperty("--lx", "0px");
        el.style.setProperty("--ly", "0px");
        el.style.setProperty("--lrot", "0deg");
        el.style.setProperty("--lscale", "1");
      }
    });
  };

  const handleMouseLeave = () => {
    if (isEntering) return;
    setMotionOffset({ spotX: 50, spotY: 45 });
    resetLetters();
  };

  const startTransition = (e) => {
    e?.stopPropagation();
    if (isEntering || sequenceWord) return;

    clearSequenceTimers();
    resetLetters();

    // Afișează consecutiv: FLAWLESS -> LOOK -> OPTIMIZATION -> WORKFLOW
    setSequenceWord(SEQUENCE_WORDS[0]);

    SEQUENCE_WORDS.forEach((word, idx) => {
      if (idx > 0) {
        const t = setTimeout(() => {
          setSequenceWord(word);
        }, idx * SEQUENCE_STEP_DELAY);
        sequenceTimersRef.current.push(t);
      }
    });

    const sequenceTotalMs = SEQUENCE_WORDS.length * SEQUENCE_STEP_DELAY;

    const enterTimer = setTimeout(() => {
      setSequenceWord(null);
      setIsEntering(true);
    }, sequenceTotalMs);
    sequenceTimersRef.current.push(enterTimer);

    navTimerRef.current = setTimeout(() => {
      navigate("/home");
    }, sequenceTotalMs + 780);
  };

  const hideLettersRow = Boolean(sequenceWord) || isEntering;

  return (
    <main
      className={`intro-hero ${isEntering ? "is-entering" : ""} ${
        sequenceWord ? "has-word" : ""
      }`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        "--spot-x": `${motionOffset.spotX}%`,
        "--spot-y": `${motionOffset.spotY}%`,
      }}
    >
      <canvas ref={canvasRef} className="intro-terminal-canvas" />

      <div className="intro-vignette" aria-hidden="true" />

      <div className="intro-content">
        <div className="intro-studio-tag">
          <span className="intro-dot" />
          <span>FLOW STUDIO • VIDEO AD ENGINE</span>
        </div>

        <div className="intro-title-stage">
          <h1
            className={`masked-title ${hideLettersRow ? "is-hidden" : ""}`}
            aria-label="FLOW"
          >
            {LETTERS.map((char, index) => {
              const isEntryLetter = char === "F";
              return (
                <span
                  key={`${char}-${index}`}
                  ref={(el) => {
                    letterRefs.current[index] = el;
                  }}
                  className={`masked-letter ${
                    isEntryLetter ? "is-entry-f" : "is-side-letter"
                  }`}
                  style={{
                    "--letter-delay": `${index * 0.07}s`,
                    "--f-shift": `${(index - 1.5) * 42}px`,
                  }}
                >
                  <span className="masked-letter-glow" data-char={char}>
                    {char}
                  </span>
                  {isEntryLetter && (
                    <span className="intro-f-portal" aria-hidden="true" />
                  )}
                </span>
              );
            })}
          </h1>

          {sequenceWord && (
            <div
              key={sequenceWord}
              className="expanded-word-banner is-sequence"
            >
              {sequenceWord}
            </div>
          )}
        </div>

        <button
          type="button"
          className="intro-hint"
          onClick={startTransition}
          disabled={Boolean(sequenceWord) || isEntering}
        >
          <span>{sequenceWord ? "Launching..." : "Click to enter"}</span>
          <span className="intro-arrow">→</span>
        </button>
      </div>

      <div className="intro-flash" aria-hidden="true" />
    </main>
  );
}

export default Intro;