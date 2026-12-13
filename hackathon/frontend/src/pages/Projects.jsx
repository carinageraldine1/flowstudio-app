import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ProfileSummary.css";
import "./Projects.css";
import { loadProjects, loadVideo, projectTitle, projectDate } from "../lib/projects";

// /projects: every video made in the studio, newest first, with the rendered
// video when there is one.
function VideoSlot({ editId, videoUrl }) {
  const [job, setJob] = useState(undefined);

  useEffect(() => {
    let alive = true;
    if (videoUrl) return undefined;
    loadVideo(editId).then((j) => alive && setJob(j));
    return () => {
      alive = false;
    };
  }, [editId, videoUrl]);

  if (videoUrl) {
    return (
      <div className="prj-video">
        <video src={videoUrl} controls playsInline preload="metadata" />
      </div>
    );
  }
  if (job === undefined) return <div className="prj-video is-empty"><span className="prj-spinner" /></div>;
  if (job?.status === "done" && job.video?.url) {
    return (
      <div className="prj-video">
        <video src={job.video.url} controls playsInline preload="metadata" />
      </div>
    );
  }
  const text =
    job?.status === "error"
      ? "Render failed"
      : job
      ? `${job.step || "Rendering"}…`
      : "No video rendered yet";
  return (
    <div className="prj-video is-empty">
      <span>{text}</span>
    </div>
  );
}

export default function Projects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    let alive = true;
    loadProjects().then((list) => alive && setProjects(list));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <main className="acc-page">
      <div className="acc-container">
        <header className="acc-header">
          <div>
            <h1 className="acc-title">My projects</h1>
            <p className="acc-subtitle">Every video you made in the studio</p>
          </div>
          <div className="acc-header-actions">
            <button type="button" className="acc-btn-secondary" onClick={() => navigate("/profile_summary")}>
              ← Account
            </button>
            <button type="button" className="acc-btn-primary" onClick={() => navigate("/upload")}>
              New video →
            </button>
          </div>
        </header>

        {projects === null ? (
          <p className="prj-empty">Loading your projects…</p>
        ) : projects.length === 0 ? (
          <div className="acc-card prj-empty-card">
            <h2>No projects yet</h2>
            <p>Pick an idea on your Account page or open the studio to make your first video.</p>
            <button type="button" className="acc-btn-primary" onClick={() => navigate("/upload")}>
              Open Studio →
            </button>
          </div>
        ) : (
          <div className="prj-grid">
            {projects.map((p) => (
              <article className="acc-card prj-card" key={p.id}>
                <VideoSlot editId={p.editId} videoUrl={p.videoUrl} />
                <div className="prj-body">
                  <div className="prj-meta">
                    <span>{projectDate(p)}</span>
                    {p.mode && <span>Mode {p.mode}</span>}
                    {p.duration && <span>{p.duration}s</span>}
                  </div>
                  <h2>{projectTitle(p)}</h2>
                  {p.hook && <p className="prj-hook">“{p.hook}”</p>}
                  <div className="prj-tags">
                    {p.objective && <span>{p.objective}</span>}
                    {p.uniqueness != null && (
                      <span className={p.uniqueness >= 55 ? "is-good" : "is-low"}>{p.uniqueness}% unique</span>
                    )}
                  </div>
                  {p.script && (
                    <details className="prj-script">
                      <summary>Script</summary>
                      <p>{p.script}</p>
                    </details>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
