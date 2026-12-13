"""FlowStudio /edit on Modal.

Runs the /edit pipeline (generator/tools) in a Modal container instead of on this machine.
The job folder (data/edits/<idea-id>) goes up as a tar, the results (work/, build/, output/)
come back as a tar. The plan (step 4) is the only judgement step and is written between
the two stages, locally or by Claude through the API.

    modal run generator/modal_edit.py --job data/edits/<idea-id> --stage prep  --lang en --crop-x 740
    # write work/plan.json
    modal run generator/modal_edit.py --job data/edits/<idea-id> --stage render --lang en
"""

import io
import json
import shlex
import subprocess
import tarfile
import time
from pathlib import Path

import modal

ROOT = Path(__file__).resolve().parent.parent
REMOTE = "/repo"
HYPERFRAMES = "hyperframes@0.10.39"

image = (
    modal.Image.debian_slim(python_version="3.12")
    .apt_install(
        "ffmpeg", "curl", "ca-certificates", "gnupg", "fonts-liberation", "fonts-noto-color-emoji",
        "fonts-dejavu-core",  # symbols the templates use (✓ × → ▲ ★ ⇆) that Liberation lacks
        # libraries headless Chrome needs
        "libnss3", "libatk1.0-0", "libatk-bridge2.0-0", "libcups2", "libdrm2", "libxkbcommon0",
        "libxcomposite1", "libxdamage1", "libxfixes3", "libxrandr2", "libgbm1", "libasound2",
        "libpango-1.0-0", "libcairo2", "libx11-xcb1", "libxshmfence1",
    )
    .run_commands(
        "curl -fsSL https://deb.nodesource.com/setup_22.x | bash -",
        "apt-get install -y nodejs",
        f"npm install -g {HYPERFRAMES}",
        "hyperframes browser ensure || hyperframes browser install || true",
        "hyperframes telemetry disable || true",
    )
    .pip_install("faster-whisper==1.1.1", "requests", "opencv-python-headless<5")
    # download the whisper model into the image so runs don't pay for it
    .run_commands("python -c \"from faster_whisper import WhisperModel; WhisperModel('small', device='cpu', compute_type='int8')\"")
    .add_local_dir(ROOT / "generator" / "tools", f"{REMOTE}/generator/tools")
    .add_local_dir(ROOT / "generator" / "references", f"{REMOTE}/generator/references")
    .add_local_dir(ROOT / "motion-library", f"{REMOTE}/motion-library", ignore=["node_modules", ".git"])
    .add_local_dir(ROOT / "data" / "scripts", f"{REMOTE}/data/scripts")
    .add_local_dir(ROOT / "data" / "profiles", f"{REMOTE}/data/profiles")
)

app = modal.App("flowstudio-edit", image=image)


def sh(cmd, cwd=REMOTE, log=None):
    t = time.time()
    p = subprocess.run(cmd, cwd=cwd, shell=True, capture_output=True, text=True,
                       env={"PYTHONIOENCODING": "utf-8", "PATH": "/usr/local/bin:/usr/bin:/bin", "HOME": "/root"})
    entry = {"cmd": cmd, "code": p.returncode, "seconds": round(time.time() - t, 1),
             "out": p.stdout[-4000:], "err": p.stderr[-4000:]}
    if log is not None:
        log.append(entry)
    return entry


def untar(data: bytes, dest: str):
    with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as t:
        t.extractall(dest)


def tar_dirs(base: Path, names) -> bytes:
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as t:
        for n in names:
            if (base / n).exists():
                t.add(base / n, arcname=n)
    return buf.getvalue()


@app.function(cpu=8, memory=8192, timeout=1800)
def run_stage(job_tar: bytes, job_name: str, stage: str, lang: str, crop_x: int | None = None, min_score: float = 0.7) -> dict:
    t0 = time.time()
    job = Path(REMOTE) / "data" / "edits" / job_name
    job.mkdir(parents=True, exist_ok=True)
    untar(job_tar, str(job))
    rel = f"data/edits/{job_name}"
    log = []
    idea = job_name
    script = f"data/scripts/{idea}.json"

    if stage == "prep":
        takes = sorted((job / "input" / "footage").iterdir())
        (job / "work").mkdir(exist_ok=True)
        parts = []
        for i, take in enumerate(takes):
            if crop_x is not None:  # fixed crop asked for
                vf = f"scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920:{crop_x}:0,fps=30,format=yuv420p"
            else:  # the 9:16 window follows the face (face_track.py), centre crop if no face is found
                cf = job / "work" / f"crop-{i}.txt"  # a long take makes a long expression: keep it out of the log
                fe = sh(f"python generator/tools/face_track.py {shlex.quote(str(take))} --crop-expr > {cf}", log=log)
                expr = cf.read_text().strip() if fe["code"] == 0 and cf.exists() and cf.read_text().strip() else \
                    "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"
                vf = f"{expr},fps=30,format=yuv420p"
            out = job / "work" / f"take-{i}.mp4"
            sh(f"ffmpeg -y -i {shlex.quote(str(take))} -vf \"{vf}\" -c:v libx264 -preset veryfast -crf 18 -g 30 "
               f"-keyint_min 30 -sc_threshold 0 -c:a aac -ar 48000 -ac 2 -b:a 192k -movflags +faststart {out}", log=log)
            parts.append(out)
            # the whole frame, uncropped: graphic beats show the founder from further away in their face card
            sh(f"ffmpeg -y -i {shlex.quote(str(take))} -vf \"scale=-2:1080,fps=30,format=yuv420p\" -c:v libx264 -preset veryfast -crf 20 -g 30 "
               f"-keyint_min 30 -sc_threshold 0 -c:a aac -ar 48000 -ac 2 -b:a 192k -movflags +faststart {job}/work/wide-{i}.mp4", log=log)
        wides = [job / "work" / f"wide-{i}.mp4" for i in range(len(parts))]
        if len(wides) == 1:
            wides[0].rename(job / "work" / "talking-head-wide.mp4")
        else:
            (job / "work" / "wides.txt").write_text("".join(f"file '{p}'\n" for p in wides))
            sh(f"ffmpeg -y -f concat -safe 0 -i {job}/work/wides.txt -c copy {job}/work/talking-head-wide.mp4", log=log)
        sh(f"python generator/tools/face_track.py {rel}/work/talking-head-wide.mp4 --out {rel}/work/face-wide.json", log=log)
        if len(parts) == 1:
            parts[0].rename(job / "work" / "talking-head.mp4")
        else:
            (job / "work" / "takes.txt").write_text("".join(f"file '{p}'\n" for p in parts))
            sh(f"ffmpeg -y -f concat -safe 0 -i {job}/work/takes.txt -c copy {job}/work/talking-head.mp4", log=log)
        sh(f"python generator/tools/face_track.py {rel}/work/talking-head.mp4 --out {rel}/work/face.json", log=log)
        sh(f"python generator/tools/transcribe.py {rel}/work/talking-head.mp4 --language {lang} "
           f"--prompt-file {script} --out {rel}/work/transcript.json", log=log)
        sh(f"python generator/tools/cutlist.py --script {script} --transcript {rel}/work/transcript.json "
           f"--audio {rel}/work/talking-head.mp4 --fps 30 --min-score {min_score} --out {rel}/work/cutlist.json --report", log=log)
        sh("node motion-library/catalog.mjs --props", log=log)
        sh(f"python generator/tools/verify_cut.py {rel}", log=log)
        back = ["work"]

    elif stage == "render":
        sh(f"node generator/tools/build_edit.mjs {rel}", log=log)
        b = f"{rel}/build"
        sh("hyperframes check --json", cwd=f"{REMOTE}/{b}", log=log)
        sh("hyperframes render --quality looks -o ../output/render.mp4", cwd=f"{REMOTE}/{b}", log=log)
        sh(f"python generator/tools/finish.py {rel} --language {lang}", log=log)
        sh(f"python generator/tools/verify_cut.py {rel}", log=log)
        back = ["work", "build", "output"]
    else:
        raise ValueError(stage)

    return {"tar": tar_dirs(job, back), "log": log, "seconds": round(time.time() - t0, 1)}


@app.local_entrypoint()
def main(job: str, stage: str, lang: str = "en", crop_x: int = -1, min_score: float = 0.7):
    job_dir = (ROOT / job).resolve()
    up = ["input"] if stage == "prep" else ["input", "work"]
    res = run_stage.remote(tar_dirs(job_dir, up), job_dir.name, stage, lang, None if crop_x < 0 else crop_x, min_score)
    untar(res["tar"], str(job_dir))
    for e in res["log"]:
        print(f"\n$ {e['cmd']}  [exit {e['code']}, {e['seconds']}s]")
        if e["out"].strip():
            print(e["out"][-2500:])
        if e["err"].strip():
            print("stderr:", e["err"][-2500:])
    print(f"\nstage {stage} ran {res['seconds']}s in the container")
    runs = job_dir / "work" / "modal-runs.json"
    hist = json.loads(runs.read_text()) if runs.exists() else []
    hist.append({"stage": stage, "seconds": res["seconds"], "cpu": 8, "memory_gib": 8,
                 "steps": [{"cmd": e["cmd"], "code": e["code"], "seconds": e["seconds"]} for e in res["log"]]})
    runs.write_text(json.dumps(hist, indent=2))
