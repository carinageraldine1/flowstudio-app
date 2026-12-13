import { useState } from "react";
import { DIMENSIONS, DIMENSION_LIMIT, PASS_SCORE } from "../lib/uniqueness";
import "./UniquenessAudit.css";

// Pre-render audit: shows how close the video is to (1) videos already made
// on FLOW and (2) public ads of the same industry, on five dimensions.

const CARD_POS = [
  { x: 4, y: 6 },
  { x: 27, y: 14 },
  { x: 52, y: 4 },
  { x: 75, y: 12 },
  { x: 39, y: 56 },
];

const SOURCES = [
  { id: "combined", label: "Combined" },
  { id: "internal", label: "Internal · FLOW" },
  { id: "external", label: "External · public ads" },
];

export default function UniquenessAudit({ audit, rounds = [], running, autoLoop, onToggleAuto, onRegenerate }) {
  const [source, setSource] = useState("combined");
  const [showPositioning, setShowPositioning] = useState(false);

  if (!audit) {
    return (
      <section className="ua is-pending" aria-busy="true">
        <span className="ua-kicker">01 / Pre-render audit</span>
        <h2 className="ua-title">Uniqueness Scoring Tool</h2>
        <p className="ua-desc">Comparing your video with the platform history and public ads…</p>
      </section>
    );
  }

  const { score, internal, external, positioning } = audit;
  const overlapOf = (id) =>
    source === "combined"
      ? score.dims[id].overlap
      : (source === "internal" ? internal : external).dims[id].overlap;
  const libOf = (id) =>
    source === "external" || (source === "combined" && score.dims[id].source === "external") ? external : internal;
  const matchOf = (id) => libOf(id).dims[id].match;
  // The AI found this dimension closer by meaning than the hashes did.
  const byMeaning = (id) => libOf(id).dims[id].by === "ai";
  const ai = audit.ai;
  const shownAvg = Math.round(DIMENSIONS.reduce((s, d) => s + overlapOf(d.id), 0) / DIMENSIONS.length);
  const status = running ? "Regenerating…" : score.pass ? "Passed" : "Threshold check";
  const ext = positioning?.industry || "your industry";

  return (
    <section className="ua" aria-label="Uniqueness scoring">
      <span className="ua-kicker">01 / Pre-render audit</span>
      <h2 className="ua-title">Uniqueness Scoring Tool — Internal &amp; External Comparison</h2>
      <p className="ua-desc">
        Before the video is created, the system compares it against videos previously generated on
        our platform and against a catalog of public ads organized by industry and category,
        across all five similarity dimensions.
      </p>

      <div className="ua-chips">
        <button
          type="button"
          className={`ua-chip ${autoLoop ? "is-on" : ""}`}
          aria-pressed={autoLoop}
          onClick={onToggleAuto}
        >
          Automatic Regeneration Loop {autoLoop ? "· on" : "· off"} ↗
        </button>
        <button
          type="button"
          className={`ua-chip ${showPositioning ? "is-on" : ""}`}
          aria-pressed={showPositioning}
          onClick={() => setShowPositioning((v) => !v)}
        >
          Category-Smart Positioning ↗
        </button>
      </div>

      <div className="ua-stats">
        <div>
          <small>Uniqueness score</small>
          <strong className={score.pass ? "is-good" : "is-warn"}>{score.score}/100</strong>
        </div>
        <div>
          <small>Avg. overlap</small>
          <strong>{shownAvg}%</strong>
        </div>
        <div>
          <small>Status</small>
          <strong className={`ua-status ${score.pass ? "is-good" : "is-warn"}`}>{status}</strong>
        </div>
        <button type="button" className="ua-regen" onClick={onRegenerate} disabled={running || score.pass}>
          {running ? "Regenerating…" : score.pass ? "Unique enough ✓" : "Simulate auto-regenerate"}
          {!score.pass && !running && <span aria-hidden="true"> ⚡</span>}
        </button>
      </div>

      <div className="ua-sources" role="group" aria-label="Compare against">
        {SOURCES.map((s) => (
          <button
            key={s.id}
            type="button"
            className={source === s.id ? "is-active" : ""}
            aria-pressed={source === s.id}
            onClick={() => setSource(s.id)}
          >
            {s.label}
          </button>
        ))}
        <span className="ua-compared">
          {internal.compared} FLOW videos{audit.source === "device" ? " (this device)" : ""} ·{" "}
          {external.compared} public ad patterns in {ext}
          {ai?.marketPatterns ? ` (${ai.marketPatterns} from the AI market scan)` : ""}
          {ai ? " · checked by AI" : ""}
        </span>
      </div>

      <div className={`ua-map ${running ? "is-running" : ""}`}>
        <svg className="ua-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M14 22 C 24 40, 30 30, 38 30 S 54 20, 62 20 S 78 30, 86 28" />
          <path d="M38 30 C 42 46, 46 50, 50 62" />
          <path d="M62 20 C 60 40, 56 50, 50 62" />
          <path d="M0 78 C 20 70, 40 86, 60 76 S 90 70, 100 78" className="is-wave" />
          <path d="M0 88 C 25 82, 45 94, 70 86 S 92 84, 100 90" className="is-wave" />
        </svg>
        {DIMENSIONS.map((d, i) => {
          const overlap = overlapOf(d.id);
          const match = matchOf(d.id);
          const flagged = overlap >= DIMENSION_LIMIT;
          return (
            <article
              key={d.id}
              className={`ua-card ${flagged ? "is-flagged" : ""}`}
              style={{ left: `${CARD_POS[i].x}%`, top: `${CARD_POS[i].y}%`, "--i": i }}
            >
              <div className="ua-card-top">
                <span>0{i + 1}</span>
                <b>
                  {overlap}% overlap{byMeaning(d.id) ? " · by meaning" : ""}
                </b>
              </div>
              <h3>{d.label}</h3>
              <p>{d.question}</p>
              <span className="ua-bar">
                <span style={{ width: `${overlap}%` }} />
              </span>
              {match && overlap > 0 && (
                <small className="ua-match" title={match.hook || ""}>
                  Closest: {match.label}
                </small>
              )}
            </article>
          );
        })}
      </div>

      <p className="ua-rule">
        A dimension at {DIMENSION_LIMIT}% overlap or more is regenerated. The video passes from{" "}
        {PASS_SCORE}/100.
        {ai
          ? " Text, structure and concept are scored twice, by exact match and by meaning (AI); the stricter score counts."
          : " Scored by exact match (hashes); connect an AI key to also compare by meaning."}
      </p>

      {ai && (ai.verdict || ai.notes?.internal || ai.notes?.external || ai.advice?.length > 0) && (
        <div className="ua-ai">
          <h3>AI read · by meaning</h3>
          {ai.verdict && <p className="ua-ai-verdict">{ai.verdict}</p>}
          <dl>
            {ai.notes?.internal && (
              <div>
                <dt>Internal · FLOW</dt>
                <dd>{ai.notes.internal}</dd>
              </div>
            )}
            {ai.notes?.external && (
              <div>
                <dt>External · public ads</dt>
                <dd>{ai.notes.external}</dd>
              </div>
            )}
          </dl>
          {ai.advice?.length > 0 && (
            <ul>
              {ai.advice.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {rounds.length > 0 && (
        <div className="ua-log">
          <h3>What the AI regenerated</h3>
          <ol>
            {rounds.map((r, k) => (
              <li key={k}>
                <div className="ua-log-head">
                  <span>Round {k + 1}</span>
                  <b>
                    {r.before} → {r.after}/100
                  </b>
                </div>
                <ul>
                  {r.changes.map((c) => (
                    <li key={c.dim + c.text}>
                      <em>{DIMENSIONS.find((d) => d.id === c.dim)?.label}</em>
                      {c.text}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      )}

      {showPositioning && positioning && (
        <div className="ua-positioning">
          <h3>Category-smart positioning · {positioning.industry}</h3>
          <p>
            Out of {positioning.patternsInCategory} public ad patterns in this category, these are
            the closest to your video. Crowded ones are where your ad would blend in.
          </p>
          <ul>
            {positioning.cliches.map((c) => (
              <li key={c.pattern}>
                <div>
                  <strong>{c.pattern}</strong>
                  <small>
                    {c.category}
                    {c.source === "ai-market-scan" ? " · AI market scan" : ""} · “{c.hook}”
                  </small>
                </div>
                <span className={c.overlap >= 50 ? "is-warn" : "is-good"}>
                  {c.overlap >= 50 ? "Crowded" : "Room to stand out"} · {c.overlap}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
